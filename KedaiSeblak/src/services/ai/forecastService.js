
// Layanan inferensi forecasting Kedai Seblak.
//
// TFLite berjalan pada development build / standalone native.
// Expo Go dan web menggunakan fallback MA7.

import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

import {
  getJumlahHariTransaksi,
  getSeriHarian,
  resolveModelMenuName,
} from './forecastData';

import {
  ambilWindow,
  denormalisasi,
  ma7,
  normalisasi,
  WINDOW,
} from './forecastPreprocess';

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Constants.appOwnership === 'expo';

let metricsJson = null;

try {
  metricsJson = require('../../../assets/models/metrics.json');
} catch {
  metricsJson = null;
}

let model = null;
let modelGagal = null;

function bacaMetricsUntukMenu(namaModel) {
  const norm = metricsJson?.normalization?.[namaModel] || null;

  const mu =
    typeof norm?.mu === 'number' ? norm.mu : null;

  const sigma =
    typeof norm?.sigma === 'number' && norm.sigma > 0
      ? norm.sigma
      : null;

  const modelMae =
    typeof metricsJson?.mae_ai === 'number'
      ? metricsJson.mae_ai
      : typeof metricsJson?.model?.MAE === 'number'
        ? metricsJson.model.MAE
        : null;

  const baselineMae =
    typeof metricsJson?.mae_ma7 === 'number'
      ? metricsJson.mae_ma7
      : typeof metricsJson?.baseline_ma7?.MAE === 'number'
        ? metricsJson.baseline_ma7.MAE
        : null;

  return { mu, sigma, modelMae, baselineMae };
}

/** Memeriksa apakah model TFLite berhasil dimuat. */
export function isTfliteAktif() {
  return model !== null;
}

/**
 * Model digunakan jika MAE lebih baik daripada baseline MA7.
 * Metrik yang tersedia saat ini merupakan metrik gabungan.
 */
export function modelLayak(modelMae, baselineMae) {
  if (
    typeof modelMae !== 'number' ||
    typeof baselineMae !== 'number'
  ) {
    return true;
  }

  return modelMae < baselineMae;
}

/**
 * Memuat model TFLite satu kali.
 */
export async function muatModel() {
  if (model) return model;
  if (modelGagal) return null;

  if (Platform.OS === 'web') {
    modelGagal = 'TFLite tidak didukung di web';
    return null;
  }

  if (isExpoGo) {
    modelGagal =
      'TFLite tidak didukung di Expo Go. Gunakan development build atau APK native.';
    return null;
  }

  try {
    const { loadTensorflowModel } = require('react-native-fast-tflite');

    const loadedModel = await loadTensorflowModel(
      require('../../../assets/models/model.tflite'),
      []
    );

    const input = loadedModel?.inputs?.[0];

    if (
      !input ||
      input.shape?.[0] !== 1 ||
      input.shape?.[1] !== WINDOW ||
      input.shape?.[2] !== 1 ||
      input.dataType !== 'float32'
    ) {
      throw new Error(
        `Bentuk input model tidak cocok: ${JSON.stringify(
          input?.shape
        )}. Diharapkan [1, ${WINDOW}, 1] float32.`
      );
    }

    model = loadedModel;

    console.log('[forecast] Model TFLite berhasil dimuat.');

    return model;
  } catch (error) {
    modelGagal =
      error?.message || 'Gagal memuat model TFLite';

    console.warn(
      '[forecast] Model TFLite gagal dimuat:',
      modelGagal
    );

    return null;
  }
}

/**
 * Menghasilkan prediksi dengan fallback MA7.
 */
function hasilFallback(dasar, nilaiMa7, catatan) {
  return {
    ...dasar,
    prediksi:
      nilaiMa7 !== null
        ? Math.max(0, Math.round(nilaiMa7))
        : null,
    sumber: nilaiMa7 !== null ? 'ma7' : 'kurang-data',
    catatan,
  };
}

/**
 * Prediksi permintaan besok untuk satu topping.
 *
 * Urutan:
 * 1. TFLite jika data cukup dan model tersedia.
 * 2. MA7 jika TFLite gagal atau tidak memenuhi syarat.
 * 3. Kurang data jika belum tersedia 7 hari transaksi.
 */
export async function prediksiUntukMenu(namaMenu) {
  if (!metricsJson) {
    throw new Error(
      'metrics.json tidak ditemukan di assets/models/.'
    );
  }

  const namaModel = resolveModelMenuName(namaMenu);

  const {
    mu,
    sigma,
    modelMae,
    baselineMae,
  } = bacaMetricsUntukMenu(namaModel);

  const nHari = await getJumlahHariTransaksi(WINDOW);
  const seri = await getSeriHarian(namaMenu, WINDOW);

  const deret = seri.map((item) => Number(item.qty) || 0);
  const nilaiMa7 = ma7(deret);

  const dasar = {
    menu: namaMenu,
    namaModel,
    ma7:
      nilaiMa7 !== null
        ? Math.round(nilaiMa7 * 10) / 10
        : null,
    nHari,
    modelMae,
    baselineMae,
    seri14Hari: seri,
  };

  // Belum cukup data.
  if (nHari < 7) {
    return {
      ...dasar,
      prediksi: null,
      sumber: 'kurang-data',
      catatan: 'Belum cukup data transaksi untuk membuat prediksi.',
    };
  }

  // Belum memiliki 14 hari data.
  if (nHari < WINDOW) {
    return hasilFallback(
      dasar,
      nilaiMa7,
      'Estimasi sementara — MA7 (model membutuhkan 14 hari data).'
    );
  }

  // Model kalah dibandingkan baseline.
  if (!modelLayak(modelMae, baselineMae)) {
    return hasilFallback(
      dasar,
      nilaiMa7,
      'Estimasi sementara — MA7 (MAE model lebih besar dari MA7).'
    );
  }

  // Parameter normalisasi belum tersedia.
  if (mu === null || sigma === null) {
    return hasilFallback(
      dasar,
      nilaiMa7,
      `Estimasi sementara — MA7 (parameter normalisasi ${namaMenu} tidak ditemukan).`
    );
  }

  // Muat model.
  const loadedModel = await muatModel();

  if (!loadedModel) {
    return hasilFallback(
      dasar,
      nilaiMa7,
      `Estimasi sementara — MA7 (${modelGagal || 'model TFLite tidak tersedia'}).`
    );
  }

  // Siapkan input.
  const windowData = ambilWindow(deret);

  if (!windowData || windowData.length !== WINDOW) {
    return hasilFallback(
      dasar,
      nilaiMa7,
      'Estimasi sementara — MA7 (data input model tidak lengkap).'
    );
  }

  try {
    const ternormalisasi = windowData.map((qty) =>
      normalisasi(qty, mu, sigma)
    );

    const tensorInput = new Float32Array(ternormalisasi);

    const inputBuffer = tensorInput.buffer.slice(
      tensorInput.byteOffset,
      tensorInput.byteOffset + tensorInput.byteLength
    );

    // Jalankan inferensi TFLite.
    const outputs = await loadedModel.run([inputBuffer]);

    if (!outputs || !outputs[0] || outputs[0].byteLength < 4) {
      throw new Error('Output model TFLite kosong atau tidak valid.');
    }

    const output = new Float32Array(outputs[0]);
    const nilaiNormalisasi = output[0];

    if (!Number.isFinite(nilaiNormalisasi)) {
      throw new Error('Hasil prediksi TFLite bukan angka yang valid.');
    }

    const hasilDenormalisasi = denormalisasi(
      nilaiNormalisasi,
      mu,
      sigma
    );

    if (!Number.isFinite(hasilDenormalisasi)) {
      throw new Error('Hasil denormalisasi tidak valid.');
    }

    const prediksi = Math.max(
      0,
      Math.round(hasilDenormalisasi)
    );

    return {
      ...dasar,
      prediksi,
      sumber: 'tflite',
      catatan: 'Model TFLite (inferensi on-device).',
    };
  } catch (error) {
    console.warn(
      `[forecast] Inferensi TFLite gagal untuk ${namaMenu}:`,
      error?.message || error
    );

    return hasilFallback(
      dasar,
      nilaiMa7,
      `Estimasi sementara — MA7 (inferensi TFLite gagal: ${
        error?.message || 'kesalahan tidak diketahui'
      }).`
    );
  }
}
