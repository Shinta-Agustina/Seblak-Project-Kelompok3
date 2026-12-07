
import { supabase } from '../../lib/supabase';

const pad = (n) => String(n).padStart(2, '0');

const formatTanggal = (date) => {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
};

const rupiah = (value) => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
};

// Mengubah tanggal YYYY-MM-DD menjadi awal hari lokal.
const awalHariISO = (tanggal) => {
  const [tahun, bulan, hari] = tanggal.split('-').map(Number);

  return new Date(
    tahun,
    bulan - 1,
    hari,
    0, 0, 0, 0
  ).toISOString();
};

// Mengubah tanggal YYYY-MM-DD menjadi awal hari berikutnya.
const awalHariBerikutnyaISO = (tanggal) => {
  const [tahun, bulan, hari] = tanggal.split('-').map(Number);

  return new Date(
    tahun,
    bulan - 1,
    hari + 1,
    0, 0, 0, 0
  ).toISOString();
};

const bacaSatuan = (catatan) => {
  const teks = String(catatan || '');

  const cocok = /Satuan:\s*([^;.]+)/i.exec(teks);

  if (cocok) return cocok[1].trim();

  const pembelian = /Pembelian\s+[\d.,]+\s+([A-Za-z]+)/i.exec(teks);

  return pembelian ? pembelian[1] : 'unit';
};

export async function getFinancialReport(options = {}) {
  const now = new Date();

  const startDate =
    options.startDate ||
    formatTanggal(new Date(now.getFullYear(), now.getMonth(), 1));

  const endDate =
    options.endDate ||
    formatTanggal(now);

  if (startDate > endDate) {
    throw new Error(
      'Tanggal awal tidak boleh melebihi tanggal akhir.'
    );
  }

  const startTimestamp = awalHariISO(startDate);
  const endTimestamp = awalHariBerikutnyaISO(endDate);

  const [
    { data: transactions, error: transactionError },
    { data: expenses, error: expenseError },
  ] = await Promise.all([
    supabase
      .from('transaksi')
      .select(`
                id,
                nomor_transaksi,
                nama_kasir,
                total,
                status,
                created_at,
                metode_pembayaran
            `)
      .eq('status', 'Lunas')
      .gte('created_at', startTimestamp)
      .lt('created_at', endTimestamp)
      .order('created_at', { ascending: true }),

    supabase
      .from('pengeluaran')
      .select(`
    id,
    tanggal,
    created_at,
    nama_pengeluaran,
    jumlah,
    harga_satuan,
    total,
    catatan,
    waktu,
    supplier
  `)
      .gte('tanggal', startDate)
      .lte('tanggal', endDate)
      .order('tanggal', { ascending: true })
      .order('created_at', { ascending: true }),
  ]);

  if (transactionError) throw transactionError;
  if (expenseError) throw expenseError;

  const sales = (transactions || []).map((item) => ({
    ...item,
    total: rupiah(item.total),
  }));

  const expenseRows = (expenses || []).map((item) => {
    const jumlah = rupiah(item.jumlah);
    const hargaSatuan = rupiah(item.harga_satuan);

    const total = item.total !== null && item.total !== undefined
      ? rupiah(item.total)
      : jumlah * hargaSatuan;

    return {
      ...item,
      nama: item.nama_pengeluaran || 'Tanpa nama',
      nama_pengeluaran: item.nama_pengeluaran || 'Tanpa nama',
      jumlah,
      harga_satuan: hargaSatuan,
      total,
      nominal: total,
      satuan: bacaSatuan(item.catatan),
      waktu: item.waktu
        ? String(item.waktu).slice(0, 5)
        : '--:--',
      supplier: item.supplier || '-',
    };
  });

  const totalPemasukan = sales.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalPengeluaran = expenseRows.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const keuntunganBersih =
    totalPemasukan - totalPengeluaran;

  // Rekap pemasukan dan pengeluaran per tanggal.
  const rekapTanggal = {};

  const getDaily = (tanggal) => {
    if (!rekapTanggal[tanggal]) {
      rekapTanggal[tanggal] = {
        tanggal,
        pemasukan: 0,
        pengeluaran: 0,
        keuntungan: 0,
        jumlah_transaksi: 0,
      };
    }

    return rekapTanggal[tanggal];
  };

  sales.forEach((item) => {
    if (!item.created_at) return;

    const tanggal = formatTanggal(
      new Date(item.created_at)
    );

    const daily = getDaily(tanggal);

    daily.pemasukan += item.total;
    daily.jumlah_transaksi += 1;
  });

  expenseRows.forEach((item) => {
    if (!item.tanggal) return;

    const daily = getDaily(
      String(item.tanggal).slice(0, 10)
    );

    daily.pengeluaran += item.total;
  });

  const dailyReport = Object.values(rekapTanggal)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .map((item) => ({
      ...item,
      keuntungan:
        item.pemasukan - item.pengeluaran,
    }));

  // Rekap berdasarkan metode pembayaran.
  const metodePembayaran = {};

  sales.forEach((item) => {
    const method =
      item.metode_pembayaran || 'Lainnya';

    metodePembayaran[method] =
      (metodePembayaran[method] || 0) + item.total;
  });

  return {
    startDate,
    endDate,

    totalPemasukan,
    totalOmzet: totalPemasukan,

    totalPengeluaran,

    keuntunganBersih,
    labaBersih: keuntunganBersih,

    jumlahTransaksi: sales.length,

    transaksi: sales,
    pengeluaran: expenseRows,

    dailyReport,
    metodePembayaran,
  };
}
