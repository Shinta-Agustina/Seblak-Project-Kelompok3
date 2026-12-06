import { supabase } from '../../../lib/supabase';
import { WINDOW } from './forecastPreprocess';

const TIME_ZONE = 'Asia/Jakarta';

// Nama topping di database -> nama yang dikenali model TFLite (metrics.json)
const ALIAS_TOPPING = {
  'Bakso Salmon': 'Salmon Ball',
  'Bakso Sapi': 'Bakso Sapi Polos',
  'Baso Ikan': 'Bakso Ikan',
  'Bihun': 'Bihun Jagung Halus',
  'Ceker': 'Ceker Ayam Empuk',
  'Chikua': 'Chikuwa',
  'Jamur Enoki': 'Jamur Enoki Putih',
  'Jamur Kuping': 'Jamur Kuping Hitam',
  'Kerupuk Oren': 'Kerupuk Orange / Pelangi',
  'Kol Putih': 'Kol / Kubis Segar',
  'Kwetiaw': 'Kwetiau Basah Putih',
  'Makaroni Spiral': 'Makaroni Kondang / Spiral',
  'Pakcoy': 'Pakcoy / Bok Choy',
  'Sawi Hijau': 'Sawi Hijau (Caisim)',
  'Ekor Udang': 'Shrimp Tail / Udang Olahan',
};

let metricsAsset = null;
try {
  metricsAsset = require('../../../assets/models/metrics.json');
} catch {
  metricsAsset = null;
}

export function resolveModelMenuName(namaMenu) {
  const clean = String(namaMenu || '').trim();
  return ALIAS_TOPPING[clean] || clean;
}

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
  const tanggal = [];
  for (let i = 0; i < windowDays; i++) {
    tanggal.push(tambahHari(tanggalMulai, i));
  }
  return tanggal;
}

/**
 * Mengambil daftar topping aktif dari tabel menu_topping Supabase.
 * Jika tabel kosong/tidak dapat diakses, fallback ke daftar menu di metrics.json.
 */
export async function getDaftarMenuForecast() {
  try {
    const { data, error } = await supabase
      .from('menu_topping')
      .select('id, nama, status')
      .eq('status', 'Aktif')
      .order('nama', { ascending: true });

    if (error) throw error;
    if (data && data.length > 0) {
      return data.map((row) => row.nama);
    }
  } catch (err) {
    console.warn('[forecast] gagal memuat menu_topping:', err?.message);
  }

  return Array.isArray(metricsAsset?.menus) ? metricsAsset.menus : [];
}

/**
 * Menghitung jumlah tanggal berbeda yang memiliki transaksi Lunas
 * dalam windowDays hari terakhir (zona waktu WIB).
 */
export async function getJumlahHariTransaksi(windowDays = WINDOW) {
  const tanggal = buatRentangHari(windowDays);
  const startISO = tanggalWIBkeISO(tanggal[0]);
  const endISO = tanggalWIBkeISO(tambahHari(tanggal[tanggal.length - 1], 1));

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
    hariUnik.add(getTanggalWIB(new Date(row.created_at)));
  }
  return hariUnik.size;
}

/**
 * Mengambil deret konsumsi harian sepanjang windowDays hari terakhir (urut tanggal menaik,
 * hari tanpa transaksi diisi 0) dari tabel transaksi + detail_transaksi (+ resep_menu bila tersedia).
 */
export async function getSeriHarian(namaMenu, windowDays = WINDOW) {
  const namaModelTarget = resolveModelMenuName(namaMenu);
  const tanggal = buatRentangHari(windowDays);
  const startISO = tanggalWIBkeISO(tanggal[0]);
  const endISO = tanggalWIBkeISO(tambahHari(tanggal[tanggal.length - 1], 1));

  const konsumsiHarian = {};
  for (const hari of tanggal) {
    konsumsiHarian[hari] = 0;
  }

  const { data: transaksi, error: transaksiError } = await supabase
    .from('transaksi')
    .select('id, created_at')
    .eq('status', 'Lunas')
    .gte('created_at', startISO)
    .lt('created_at', endISO);

  if (transaksiError) throw transaksiError;

  if (!transaksi || transaksi.length === 0) {
    return tanggal.map((tgl) => ({ tanggal: tgl, qty: 0 }));
  }

  const transaksiIds = transaksi.map((item) => item.id);
  const tanggalTransaksi = {};
  for (const item of transaksi) {
    tanggalTransaksi[item.id] = getTanggalWIB(new Date(item.created_at));
  }

  const { data: detail, error: detailError } = await supabase
    .from('detail_transaksi')
    .select('transaksi_id, menu_id, nama_menu, jumlah')
    .in('transaksi_id', transaksiIds);

  if (detailError) throw detailError;

  // Opsional: bila tabel resep_menu tersedia di Supabase, gunakan mapping resep per porsi.
  const menuIdMap = {};
  try {
    const { data: resep, error: resepError } = await supabase
      .from('resep_menu')
      .select('menu_id, jumlah_per_porsi, menu_topping(nama)');

    if (!resepError && Array.isArray(resep)) {
      for (const item of resep) {
        const namaDatabase = item.menu_topping?.nama;
        if (!namaDatabase) continue;
        if (resolveModelMenuName(namaDatabase) !== namaModelTarget) continue;
        menuIdMap[item.menu_id] = Number(item.jumlah_per_porsi || 1);
      }
    }
  } catch {
    // Jika resep_menu belum dibuat di skema, pencocokan langsung memakai detail_transaksi.nama_menu.
  }

  const targetLower = namaModelTarget.toLowerCase();
  const rawLower = String(namaMenu || '').trim().toLowerCase();

  for (const item of detail || []) {
    const hari = tanggalTransaksi[item.transaksi_id];
    if (!hari || konsumsiHarian[hari] === undefined) continue;

    if (item.menu_id && menuIdMap[item.menu_id] !== undefined) {
      konsumsiHarian[hari] += Number(item.jumlah || 0) * menuIdMap[item.menu_id];
      continue;
    }

    const detailName = String(item.nama_menu || '').trim();
    const detailModelName = resolveModelMenuName(detailName).toLowerCase();
    if (
      detailName.toLowerCase() === rawLower ||
      detailModelName === targetLower
    ) {
      konsumsiHarian[hari] += Number(item.jumlah || 0);
    }
  }

  return tanggal.map((tgl) => ({
    tanggal: tgl,
    qty: konsumsiHarian[tgl] || 0,
  }));
}
