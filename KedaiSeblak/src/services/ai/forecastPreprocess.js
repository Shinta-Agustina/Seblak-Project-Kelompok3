// Preprocessing forecasting Kedai Seblak — HARUS sama persis dengan train.py.
// train.py (k4_forecast): window 14 hari, normalisasi (x - mu) / sigma dengan
// mu/sigma per topping dari data training (tersimpan di assets/models/metrics.json).
// Bila satu angka saja berbeda (window, mu, sigma, urutan hari), prediksi
// model menjadi tidak akurat. File ini tidak boleh diubah tanpa mengubah train.py.

export const WINDOW = 14;

/** Normalisasi satu nilai qty -> skala latih: (x - mu) / sigma. */
export function normalisasi(qty, mu, sigma) {
  return (qty - mu) / sigma;
}

/** Kebalikan normalisasi: keluaran model (skala latih) -> qty asli. */
export function denormalisasi(nilai, mu, sigma) {
  return nilai * sigma + mu;
}

/**
 * Ambil 14 hari terakhir dari deret qty (urut tanggal menaik).
 * Mengembalikan null bila data kurang dari 14 hari.
 */
export function ambilWindow(deret) {
  if (!Array.isArray(deret) || deret.length < WINDOW) return null;
  return deret.slice(deret.length - WINDOW);
}

/**
 * Baseline MA7 — rata-rata 7 hari terakhir (sama dengan train.py).
 * Dipakai untuk pembanding model dan fallback saat data 7-13 hari
 * atau ketika runtime TFLite tidak tersedia (Expo Go / web).
 */
export function ma7(deret) {
  if (!Array.isArray(deret) || deret.length < 7) return null;
  const tujuh = deret.slice(deret.length - 7);
  return tujuh.reduce((acc, val) => acc + Number(val || 0), 0) / tujuh.length;
}

/** Saran stok: pembulatan ke atas agar stok tidak kurang. */
export function saranStok(prediksiQty) {
  return Math.max(0, Math.ceil(Number(prediksiQty || 0)));
}
