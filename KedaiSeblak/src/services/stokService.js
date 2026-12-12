
import { supabase } from '../../lib/supabase';

// =====================================================
// 1. DATA STOK BAHAN BAKU
// =====================================================

export async function getStocks() {
  const { data, error } = await supabase
    .from('stok_bahan')
    .select(`
      id,
      nama_bahan,
      kategori,
      stok,
      stok_minimum,
      satuan,
      harga_satuan,
      harga_jual,
      isi_per_pack,
      isi_per_kg,
      foto_url
    `)
    .order('nama_bahan', { ascending: true });

  if (error) throw error;

  const stok = data || [];

  const { data: topping, error: toppingError } = await supabase
    .from('menu_topping')
    .select('stok_id, stok')
    .not('stok_id', 'is', null);

  if (toppingError) throw toppingError;

  const petaStokKasir = {};

  (topping || []).forEach((item) => {
    petaStokKasir[item.stok_id] = Number(item.stok || 0);
  });

  return stok.map((row) => ({
    ...row,
    isiPerPack:
      row.isi_per_pack != null
        ? Number(row.isi_per_pack)
        : null,
    isiPerKg:
      row.isi_per_kg != null
        ? Number(row.isi_per_kg)
        : null,
    stokKasir: petaStokKasir[row.id] ?? 0,
  }));
}

// =====================================================
// 2. RIWAYAT MUTASI STOK
// =====================================================

export async function getStockMovements({ limit = 1000 } = {}) {
  const safeLimit = Math.max(
    1,
    Math.min(Number(limit) || 1000, 5000)
  );

  const { data: movements, error } = await supabase
    .from('mutasi_stok')
    .select(`
      id,
      stok_id,
      transaksi_id,
      pengeluaran_id,
      created_at,
      jumlah,
      tipe,
      keterangan
    `)
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error) throw error;

  const rows = movements || [];

  if (rows.length === 0) return [];

  const stockIds = [
    ...new Set(rows.map((item) => item.stok_id).filter(Boolean)),
  ];

  const transactionIds = [
    ...new Set(rows.map((item) => item.transaksi_id).filter(Boolean)),
  ];

  const expenseIds = [
    ...new Set(rows.map((item) => item.pengeluaran_id).filter(Boolean)),
  ];

  let stockMap = {};

  if (stockIds.length > 0) {
    const { data, error: stockError } = await supabase
      .from('stok_bahan')
      .select('id, nama_bahan, kategori, satuan')
      .in('id', stockIds);

    if (stockError) throw stockError;

    stockMap = Object.fromEntries(
      (data || []).map((item) => [item.id, item])
    );
  }

  let transactionMap = {};

  if (transactionIds.length > 0) {
    const { data, error: transactionError } = await supabase
      .from('transaksi')
      .select('id, nomor_transaksi')
      .in('id', transactionIds);

    if (transactionError) throw transactionError;

    transactionMap = Object.fromEntries(
      (data || []).map((item) => [item.id, item])
    );
  }

  let expenseMap = {};

  if (expenseIds.length > 0) {
    const { data, error: expenseError } = await supabase
      .from('pengeluaran')
      .select('id, nama_pengeluaran')
      .in('id', expenseIds);

    if (expenseError) throw expenseError;

    expenseMap = Object.fromEntries(
      (data || []).map((item) => [item.id, item])
    );
  }

  return rows.map((movement) => ({
    ...movement,
    nama_bahan:
      stockMap[movement.stok_id]?.nama_bahan ||
      'Bahan tidak ditemukan',
    kategori: stockMap[movement.stok_id]?.kategori || null,
    satuan: stockMap[movement.stok_id]?.satuan || '',
    nomor_transaksi:
      transactionMap[movement.transaksi_id]?.nomor_transaksi || null,
    nama_pengeluaran:
      expenseMap[movement.pengeluaran_id]?.nama_pengeluaran || null,
  }));
}

// =====================================================
// 3. UPDATE INFORMASI BAHAN BAKU
// =====================================================

export async function updateStock(id, values = {}) {
  if (!id) {
    throw new Error('ID stok tidak ditemukan.');
  }

  const patch = {};
  const allowedFields = [
    'nama_bahan',
    'kategori',
    'satuan',
    'stok_minimum',
    'harga_satuan',
    'harga_jual',
    'isi_per_pack',
  ];

  allowedFields.forEach((key) => {
    if (values[key] !== undefined) {
      patch[key] = values[key];
    }
  });

  // Simpan perubahan detail bahan, termasuk isi per pack.
  if (Object.keys(patch).length > 0) {
    const { error: updateError } = await supabase
      .from('stok_bahan')
      .update(patch)
      .eq('id', id);

    if (updateError) throw updateError;
  }

  // Ambil detail stok terbaru setelah penyimpanan.
  const { data: stock, error: stockError } = await supabase
    .from('stok_bahan')
    .select('id, nama_bahan, stok, satuan, isi_per_pack')
    .eq('id', id)
    .single();

  if (stockError) throw stockError;

  // Ambil riwayat pembelian bahan ini.
  const { data: expenses, error: expenseError } = await supabase
    .from('pengeluaran')
    .select('id, jumlah, catatan, nama_pengeluaran')
    .eq('stok_id', id);

  if (expenseError) throw expenseError;

  // Ambil seluruh mutasi yang terhubung dengan pembelian.
  const { data: mutations, error: mutationError } = await supabase
    .from('mutasi_stok')
    .select('pengeluaran_id, tipe, jumlah')
    .eq('stok_id', id)
    .not('pengeluaran_id', 'is', null);

  if (mutationError) throw mutationError;

  // Hitung mutasi bersih setiap pembelian.
  const totalMutasiPembelian = new Map();

  (mutations || []).forEach((mutation) => {
    const expenseId = mutation.pengeluaran_id;
    if (!expenseId) return;

    const jumlah = Number(mutation.jumlah || 0);

    const nilai =
      mutation.tipe === 'masuk' ||
        mutation.tipe === 'penyesuaian'
        ? jumlah
        : mutation.tipe === 'keluar'
          ? -jumlah
          : 0;

    totalMutasiPembelian.set(
      expenseId,
      (totalMutasiPembelian.get(expenseId) || 0) + nilai
    );
  });

  const norm = (value) =>
    String(value || '').trim().toLowerCase();

  const unitStock = norm(stock.satuan);
  const isi = Number(stock.isi_per_pack);

  // Konversi pembelian sesuai satuan stok.
  for (const expense of expenses || []) {
    const match = String(expense.catatan || '').match(
      /Satuan:\s*([^;]+)/i
    );

    const unitBuy = norm(match?.[1]);
    const qty = Number(expense.jumlah);

    if (!Number.isFinite(qty) || qty <= 0) {
      throw new Error(
        `Jumlah pembelian ${expense.nama_pengeluaran} tidak valid.`
      );
    }

    let converted = null;

    if (unitBuy === unitStock) {
      converted = qty;
    } else if (
      ['pack', 'pak', 'kg'].includes(unitBuy) &&
      unitStock === 'pcs' &&
      isi > 0
    ) {
      converted = qty * isi;
    } else if (
      ['gram', 'gr', 'g'].includes(unitBuy) &&
      unitStock === 'kg'
    ) {
      converted = qty / 1000;
    } else if (
      unitBuy === 'kg' &&
      ['gram', 'gr', 'g'].includes(unitStock)
    ) {
      converted = qty * 1000;
    } else if (
      ['ml', 'mililiter'].includes(unitBuy) &&
      unitStock === 'liter'
    ) {
      converted = qty / 1000;
    } else if (
      unitBuy === 'liter' &&
      ['ml', 'mililiter'].includes(unitStock)
    ) {
      converted = qty * 1000;
    }

    if (
      converted === null ||
      !Number.isFinite(converted) ||
      converted <= 0
    ) {
      throw new Error(
        `Konversi ${expense.nama_pengeluaran} dari ${unitBuy || 'satuan tidak diketahui'
        } ke ${unitStock} belum sesuai.`
      );
    }

    // Hitung selisih agar pembelian tidak ditambahkan berulang.
    const sudahTercatat =
      totalMutasiPembelian.get(expense.id) || 0;

    const selisih = converted - sudahTercatat;

    if (Math.abs(selisih) < 0.000001) {
      continue;
    }

    await recordStockMutation({
      stok_id: id,
      tipe: selisih > 0 ? 'penyesuaian' : 'keluar',
      jumlah: Math.abs(selisih),
      keterangan:
        selisih > 0
          ? `Koreksi konversi pembelian ${expense.nama_pengeluaran}`
          : `Penyesuaian konversi pembelian ${expense.nama_pengeluaran}`,
      pengeluaran_id: expense.id,
    });

    totalMutasiPembelian.set(expense.id, converted);
  }

  // Alokasikan stok ke Kasir melalui RPC.
  if (values.stokKasir !== undefined) {
    const allocation = Number(values.stokKasir);

    if (!Number.isInteger(allocation) || allocation < 0) {
      throw new Error('Jumlah alokasi Kasir tidak valid.');
    }

    const { error: allocationError } = await supabase.rpc(
      'alokasikan_stok_kasir',
      {
        p_stok_id: id,
        p_jumlah: allocation,
      }
    );

    if (allocationError) throw allocationError;
  }

  // Ambil stok terbaru setelah seluruh mutasi.
  const { data: updatedStock, error: finalError } = await supabase
    .from('stok_bahan')
    .select('*')
    .eq('id', id)
    .single();

  if (finalError) throw finalError;

  return {
    ...updatedStock,
    stokKasir:
      values.stokKasir !== undefined
        ? Number(values.stokKasir)
        : undefined,
    isiPerPack:
      updatedStock.isi_per_pack != null
        ? Number(updatedStock.isi_per_pack)
        : null,
  };
}

// =====================================================
// 4. PERMINTAAN STOK
// =====================================================

export async function getPermintaanStok(status = null) {
  let query = supabase
    .from('permintaan_stok')
    .select(`
      *,
      stok_bahan (
        id,
        nama_bahan,
        kategori,
        satuan,
        stok,
        stok_minimum
      ),
      pengeluaran (
        id,
        nama_pengeluaran,
        tanggal,
        kategori,
        jumlah,
        harga_satuan,
        total,
        catatan
      )
    `)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data || [];
}

export async function getPermintaanMenunggu() {
  return getPermintaanStok('menunggu');
}

export async function getPermintaanDisetujui() {
  return getPermintaanStok('disetujui');
}

export async function getPermintaanDitolak() {
  return getPermintaanStok('ditolak');
}

// =====================================================
// 5. OWNER MENYETUJUI PERMINTAAN STOK
// =====================================================

export async function setujuiPermintaanStok(
  permintaanId,
  catatan = null
) {
  if (!permintaanId) {
    throw new Error('ID permintaan stok tidak ditemukan.');
  }

  const { data, error } = await supabase.rpc(
    'setujui_permintaan_stok',
    {
      p_permintaan_id: permintaanId,
      p_catatan: catatan,
    }
  );

  if (error) throw error;

  return data;
}

// =====================================================
// 6. OWNER MENOLAK PERMINTAAN STOK
// =====================================================

export async function tolakPermintaanStok(
  permintaanId,
  alasan
) {
  if (!permintaanId) {
    throw new Error('ID permintaan stok tidak ditemukan.');
  }

  const alasanPenolakan = String(alasan || '').trim();

  if (!alasanPenolakan) {
    throw new Error('Alasan penolakan wajib diisi.');
  }

  const { data, error } = await supabase.rpc(
    'tolak_permintaan_stok',
    {
      p_permintaan_id: permintaanId,
      p_catatan: alasanPenolakan,
    }
  );

  if (error) throw error;

  return data;
}

// =====================================================
// 7. MUTASI STOK MANUAL
// Stok diperbarui oleh trigger database.
// =====================================================

export async function recordStockMutation({
  stok_id,
  tipe,
  jumlah,
  keterangan,
  dibuat_oleh,
  pengeluaran_id = null,
}) {
  if (!stok_id) {
    throw new Error('Bahan stok belum dipilih.');
  }

  if (!['masuk', 'keluar', 'penyesuaian'].includes(tipe)) {
    throw new Error('Tipe mutasi tidak valid.');
  }

  const qty = Number(jumlah);

  if (!Number.isFinite(qty) || qty < 0) {
    throw new Error('Jumlah tidak valid.');
  }

  if (qty === 0 && tipe !== 'penyesuaian') {
    throw new Error('Jumlah harus lebih dari 0.');
  }

  const { data: current, error: readError } = await supabase
    .from('stok_bahan')
    .select('id, stok')
    .eq('id', stok_id)
    .single();

  if (readError) throw readError;

  const sekarang = Number(current.stok);

  if (!Number.isFinite(sekarang) || sekarang < 0) {
    throw new Error('Data stok saat ini tidak valid.');
  }

  const baru =
    tipe === 'masuk' || tipe === 'penyesuaian'
      ? sekarang + qty
      : sekarang - qty;

  if (baru < 0) {
    throw new Error('Stok tidak boleh negatif.');
  }

  const { data: mutasi, error: mutationError } = await supabase
    .from('mutasi_stok')
    .insert({
      stok_id,
      tipe,
      jumlah: qty,
      keterangan: keterangan?.trim() || null,
      dibuat_oleh: dibuat_oleh || null,
      pengeluaran_id: pengeluaran_id || null,
    })
    .select('id')
    .single();

  if (mutationError) throw mutationError;

  const { data: updated, error: updatedError } = await supabase
    .from('stok_bahan')
    .select('stok')
    .eq('id', stok_id)
    .single();

  if (updatedError) {
    throw new Error(
      `Mutasi tersimpan, tetapi stok gagal dibaca: ${updatedError.message}`
    );
  }

  return {
    stok: Number(updated.stok),
    mutasi_id: mutasi.id,
  };
}
