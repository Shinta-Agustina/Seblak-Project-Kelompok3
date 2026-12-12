
import { supabase } from '../../../lib/supabase';
import { WINDOW } from './forecastPreprocess';

const TIME_ZONE = 'Asia/Jakarta';
const PAGE_SIZE = 500;

// Nama topping database -> nama topping model.
const ALIAS_TOPPING = {
  'Bakso Salmon': 'Salmon Ball',
  'Bakso Sapi': 'Bakso Sapi Polos',
  'Baso Ikan': 'Bakso Ikan',
  Bihun: 'Bihun Jagung Halus',
  Ceker: 'Ceker Ayam Empuk',
  Chikua: 'Chikuwa',
  'Jamur Enoki': 'Jamur Enoki Putih',
  'Jamur Kuping': 'Jamur Kuping Hitam',
  'Kerupuk Oren': 'Kerupuk Orange / Pelangi',
  'Kol Putih': 'Kol / Kubis Segar',
  Kwetiaw: 'Kwetiau Basah Putih',
  'Makaroni Spiral': 'Makaroni Kondang / Spiral',
  Pakcoy: 'Pakcoy / Bok Choy',
  'Sawi Hijau': 'Sawi Hijau (Caisim)',
  'Ekor Udang': 'Shrimp Tail / Udang Olahan',
};

export function resolveModelMenuName(namaMenu) {
  const clean = String(namaMenu || '').trim();
  return ALIAS_TOPPING[clean] || clean;
}

// Menghasilkan tanggal YYYY-MM-DD berdasarkan zona WIB.
function getTanggalWIB(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const values = {};

  for (const part of parts) {
    if (part.type !== 'literal') {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}

function tambahHari(tanggal, jumlah) {
  const [year, month, day] = tanggal.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + jumlah));

  return date.toISOString().slice(0, 10);
}

function tanggalWIBkeISO(tanggal) {
  return new Date(`${tanggal}T00:00:00+07:00`).toISOString();
}

function buatRentangHari(windowDays = WINDOW) {
  const hariIni = getTanggalWIB();
  const tanggalMulai = tambahHari(hariIni, -(windowDays - 1));
<<<<<<< Updated upstream
  const tanggal = [];

  for (let i = 0; i < windowDays; i++) {
    tanggal.push(tambahHari(tanggalMulai, i));
  }

  return tanggal;
}

/**
 * Mengambil daftar topping aktif langsung dari menu_topping.
 * Nama yang ditampilkan mengikuti nama asli di database.
 *
 * Tidak menggunakan fallback metrics.json agar nama dataset
 * sintetis seperti Fish Roll tidak muncul sebagai pilihan.
 */

export async function getDaftarMenuForecast() {
  const { data, error } = await supabase
    .from('menu_topping')
    .select('id, nama, status')
    .in('status', ['Aktif', 'aktif'])
    .order('nama', { ascending: true });

  if (error) {
    console.error('Gagal memuat daftar topping:', error);
    throw error;
  }

  return (data || [])
    .map((row) => String(row.nama || '').trim())
    .filter(Boolean);
}

/**
 * Menghitung jumlah tanggal berbeda yang memiliki transaksi Lunas
 * dalam windowDays hari terakhir (zona waktu WIB).
 */
export async function getJumlahHariTransaksi(windowDays = WINDOW) {
  const tanggal = buatRentangHari(windowDays);
=======

  return Array.from({ length: windowDays }, (_, index) =>
    tambahHari(tanggalMulai, index)
  );
}

/**
 * Mengambil semua data dengan pagination.
 */
async function ambilSemuaHalaman(queryBuilder) {
  const hasil = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await queryBuilder.range(
      offset,
      offset + PAGE_SIZE - 1
    );

    if (error) throw error;

    const halaman = data || [];
    hasil.push(...halaman);

    if (halaman.length < PAGE_SIZE) break;
  }

  return hasil;
}

/**
 * Mengambil daftar topping aktif.
 */
export async function getDaftarMenuForecast() {
  try {
    const data = await ambilSemuaHalaman(
      supabase
        .from('menu_topping')
        .select('id, nama, status')
        .eq('status', 'Aktif')
        .order('nama', { ascending: true })
        .order('id', { ascending: true })
    );

    if (data.length > 0) {
      return data.map((item) => item.nama);
    }
  } catch (error) {
    console.warn(
      '[forecast] Gagal mengambil daftar topping:',
      error?.message
    );
  }

  // Fallback jika tabel tidak tersedia.
  try {
    const metrics = require('../../../assets/models/metrics.json');
    return Array.isArray(metrics?.menus) ? metrics.menus : [];
  } catch {
    return [];
  }
}

/**
 * Mengambil transaksi Lunas dalam rentang kalender WIB.
 */
async function ambilTransaksiRentang(tanggal) {
>>>>>>> Stashed changes
  const startISO = tanggalWIBkeISO(tanggal[0]);
  const endISO = tanggalWIBkeISO(
    tambahHari(tanggal[tanggal.length - 1], 1)
  );

<<<<<<< Updated upstream
  const { data, error } = await supabase
    .from('transaksi')
    .select('created_at')
    .eq('status', 'Lunas')
    .gte('created_at', startISO)
    .lt('created_at', endISO);

  if (error) throw error;

  const hariUnik = new Set();

  for (const row of data || []) {
    if (!row.created_at) continue;

    hariUnik.add(
      getTanggalWIB(new Date(row.created_at))
    );
  }

  return hariUnik.size;
}

/**
 * Mengambil deret konsumsi harian sepanjang windowDays hari terakhir.
 * Hari tanpa transaksi diisi 0.
 *
 * Sumber:
 * - transaksi
 * - detail_transaksi
 * - resep_menu jika tersedia
 */

export async function getSeriHarian(namaMenu, windowDays = WINDOW) {
  const namaModelTarget = resolveModelMenuName(namaMenu);
  const tanggal = buatRentangHari(windowDays);

  const startISO = tanggalWIBkeISO(tanggal[0]);
  const endISO = tanggalWIBkeISO(
    tambahHari(tanggal[tanggal.length - 1], 1)
  );

  const konsumsiHarian = Object.fromEntries(
    tanggal.map((hari) => [hari, 0])
  );

  // Cari ID topping yang dipilih.
  const { data: topping, error: toppingError } = await supabase
    .from('menu_topping')
    .select('id, nama')
    .eq('nama', namaMenu)
    .maybeSingle();

  if (toppingError) throw toppingError;

  if (!topping?.id) {
    throw new Error(`Topping "${namaMenu}" tidak ditemukan.`);
  }

  // Ambil transaksi lunas dalam rentang tanggal.
  const { data: transaksi, error: transaksiError } = await supabase
    .from('transaksi')
    .select('id, created_at')
    .eq('status', 'Lunas')
    .gte('created_at', startISO)
    .lt('created_at', endISO);

  if (transaksiError) throw transaksiError;

  if (!transaksi?.length) {
    return tanggal.map((tgl) => ({
      tanggal: tgl,
      qty: 0,
    }));
  }

  const transaksiIds = transaksi.map((item) => item.id);
  const tanggalTransaksi = {};

  for (const item of transaksi) {
    tanggalTransaksi[item.id] = getTanggalWIB(
      new Date(item.created_at)
    );
  }

  // Ambil detail penjualan.
  const { data: detail, error: detailError } = await supabase
    .from('detail_transaksi')
    .select('transaksi_id, menu_id, nama_menu, jumlah')
    .in('transaksi_id', transaksiIds);

  if (detailError) throw detailError;

  const idTopping = String(topping.id);
  const namaTarget = namaModelTarget.toLowerCase();
  const namaAsli = String(namaMenu).trim().toLowerCase();

  for (const item of detail || []) {
    const hari = tanggalTransaksi[item.transaksi_id];

    if (!hari || konsumsiHarian[hari] === undefined) continue;

    const cocokId =
      item.menu_id != null &&
      String(item.menu_id) === idTopping;

    const namaDetail = String(item.nama_menu || '')
      .trim()
      .toLowerCase();

    const cocokNama =
      namaDetail === namaAsli ||
      resolveModelMenuName(namaDetail).toLowerCase() === namaTarget;

    if (cocokId || cocokNama) {
      konsumsiHarian[hari] += Math.max(
        0,
        Number(item.jumlah) || 0
      );
=======
  return ambilSemuaHalaman(
    supabase
      .from('transaksi')
      .select('id, created_at')
      .eq('status', 'Lunas')
      .gte('created_at', startISO)
      .lt('created_at', endISO)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
  );
}

/**
 * Mengambil detail transaksi berdasarkan ID secara bertahap.
 * Menghindari batas jumlah parameter IN.
 */
async function ambilDetailTransaksi(transaksiIds) {
  const semuaDetail = [];

  for (let i = 0; i < transaksiIds.length; i += PAGE_SIZE) {
    const kelompokId = transaksiIds.slice(i, i + PAGE_SIZE);

    const data = await ambilSemuaHalaman(
      supabase
        .from('detail_transaksi')
        .select('transaksi_id, menu_id, nama_menu, jumlah')
        .in('transaksi_id', kelompokId)
        .order('transaksi_id', { ascending: true })
    );

    semuaDetail.push(...data);
  }

  return semuaDetail;
}

/**
 * Mengambil resep topping.
 */
async function ambilPetaResep(namaModelTarget) {
  const peta = {};

  const data = await ambilSemuaHalaman(
    supabase
      .from('resep_menu')
      .select('menu_id, jumlah_per_porsi, menu_topping(nama)')
      .order('menu_id', { ascending: true })
  );

  for (const item of data) {
    const namaDatabase = item.menu_topping?.nama;

    if (!namaDatabase) continue;

    if (resolveModelMenuName(namaDatabase) !== namaModelTarget) {
      continue;
    }

    const jumlah = Number(item.jumlah_per_porsi);

    if (!Number.isFinite(jumlah) || jumlah <= 0) continue;

    peta[item.menu_id] = jumlah;
  }

  return peta;
}

/**
 * Menghitung pemakaian topping per hari.
 *
 * Pemakaian = jumlah porsi terjual x jumlah topping per porsi.
 */
async function hitungKonsumsiHarian(namaMenu, tanggal) {
  const namaModelTarget = resolveModelMenuName(namaMenu);

  const transaksi = await ambilTransaksiRentang(tanggal);

  const konsumsi = Object.fromEntries(
    tanggal.map((hari) => [hari, 0])
  );

  if (transaksi.length === 0) return konsumsi;

  const transaksiIds = transaksi.map((item) => item.id);

  const tanggalTransaksi = {};

  for (const item of transaksi) {
    tanggalTransaksi[item.id] = getTanggalWIB(
      new Date(item.created_at)
    );
  }

  const detail = await ambilDetailTransaksi(transaksiIds);

  let petaResep = {};

  try {
    petaResep = await ambilPetaResep(namaModelTarget);
  } catch (error) {
    console.warn(
      '[forecast] Gagal mengambil resep topping:',
      error?.message
    );
  }

  const rawLower = String(namaMenu || '').trim().toLowerCase();
  const targetLower = namaModelTarget.toLowerCase();

  for (const item of detail) {
    const hari = tanggalTransaksi[item.transaksi_id];

    if (!hari || konsumsi[hari] === undefined) continue;

    const jumlahPorsi = Number(item.jumlah || 0);

    if (!Number.isFinite(jumlahPorsi) || jumlahPorsi <= 0) continue;

    // Prioritas pertama: hitung berdasarkan resep.
    if (
      item.menu_id &&
      petaResep[item.menu_id] !== undefined
    ) {
      konsumsi[hari] +=
        jumlahPorsi * petaResep[item.menu_id];

      continue;
    }

    // Fallback jika resep tidak tersedia: cocokkan nama topping langsung.
    const detailName = String(item.nama_menu || '').trim();
    const detailModelName =
      resolveModelMenuName(detailName).toLowerCase();

    if (
      detailName.toLowerCase() === rawLower ||
      detailModelName === targetLower
    ) {
      konsumsi[hari] += jumlahPorsi;
>>>>>>> Stashed changes
    }
  }

  return konsumsi;
}

/**
 * Menghitung jumlah hari kalender yang memiliki pemakaian topping.
 * Hari tanpa pemakaian tetap menjadi 0 pada seri harian.
 */
export async function getJumlahHariTransaksi(windowDays = WINDOW) {
  const tanggal = buatRentangHari(windowDays);

  // Gunakan semua detail untuk menentukan tanggal yang memiliki
  // transaksi Lunas. Fungsi ini dipertahankan untuk kompatibilitas.
  const transaksi = await ambilTransaksiRentang(tanggal);

  if (transaksi.length === 0) return 0;

  const ids = transaksi.map((item) => item.id);
  const detail = await ambilDetailTransaksi(ids);

  const tanggalAktif = new Set();

  const tanggalTransaksi = {};

  for (const item of transaksi) {
    tanggalTransaksi[item.id] = getTanggalWIB(
      new Date(item.created_at)
    );
  }

  for (const item of detail) {
    const hari = tanggalTransaksi[item.transaksi_id];

    if (hari) tanggalAktif.add(hari);
  }

  return tanggalAktif.size;
}

/**
 * Deret pemakaian topping selama 14 hari kalender WIB.
 * Hari tanpa transaksi diisi 0.
 */
export async function getSeriHarian(namaMenu, windowDays = WINDOW) {
  const tanggal = buatRentangHari(windowDays);

  const konsumsi = await hitungKonsumsiHarian(
    namaMenu,
    tanggal
  );

  return tanggal.map((hari) => ({
    tanggal: hari,
    qty: konsumsi[hari] || 0,
  }));
}
