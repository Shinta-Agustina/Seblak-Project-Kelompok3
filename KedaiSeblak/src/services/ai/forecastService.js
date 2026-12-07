// Layanan inferensi forecasting Kedai Seblak.
//
// Jalur TFLite (on-device) hanya aktif di DEVELOPMENT BUILD / standalone native.
// react-native-fast-tflite adalah modul native (Nitro/C++) dan TIDAK tersedia
// di dalam Expo Go maupun web — di Expo Go / web, layanan ini otomatis memakai
// fallback MA7 (JS murni) dengan label jujur "MA7", bukan "Model TFLite".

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
  const mu = typeof norm?.mu === 'number' ? norm.mu : null;
  const sigma = typeof norm?.sigma === 'number' && norm.sigma > 0 ? norm.sigma : null;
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

/** true hanya bila model TFLite berhasil dimuat di proses ini. */
export function isTfliteAktif() {
  return model !== null;
}

/**
 * Pengaman model: model TFLite hanya dipakai jika MAE model < MAE baseline MA7
 * di metrics.json (bila metrik tersedia). Jika kalah, otomatis pakai MA7.
 */
export function modelLayak(modelMae, baselineMae) {
  if (typeof modelMae !== 'number' || typeof baselineMae !== 'number') {
    return true;
  }
  return modelMae < baselineMae;
}

/**
 * Muat model .tflite sekali (lazy). Di Expo Go / web langsung mengembalikan
 * null dengan pesan yang jelas — pemanggil memakai fallback MA7.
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
      'TFLite tidak didukung di Expo Go (gunakan development build / APK native)';
    return null;
  }

  try {
    const { loadTensorflowModel } = require('react-native-fast-tflite');
    const loadedModel = await loadTensorflowModel(
      require('../../../assets/models/model.tflite'),
      []
    );

    const inp = loadedModel?.inputs?.[0];
    if (
      !inp ||
      inp.shape[0] !== 1 ||
      inp.shape[1] !== WINDOW ||
      inp.shape[2] !== 1 ||
      inp.dataType !== 'float32'
    ) {
      throw new Error(
        `Bentuk input model tidak cocok: ${JSON.stringify(inp?.shape)} (diharapkan [1, ${WINDOW}, 1] float32)`
      );
    }

    model = loadedModel;
    return model;
  } catch (e) {
    modelGagal = e?.message ?? 'Gagal memuat model TFLite';
    console.warn('[forecast] model TFLite gagal dimuat:', modelGagal);
    return null;
  }
}

/**
 * Prediksi permintaan besok untuk satu menu/topping.
 * Tangga fallback (jujur, selalu diberi label di UI):
 *   1. >= 14 hari data + model termuat + parameter normalisasi ada -> TFLite
 *   2. >= 7 hari data (atau model gagal / belum 14 hari)           -> MA7
 *   3. < 7 hari data                                               -> kurang-data
 */
export async function prediksiUntukMenu(namaMenu) {
  if (!metricsJson) {
    throw new Error(
      'metrics.json belum ada di assets/models/ — selesaikan pelatihan model terlebih dahulu.'
    );
  }

  const namaModel = resolveModelMenuName(namaMenu);
  const { mu, sigma, modelMae, baselineMae } = bacaMetricsUntukMenu(namaModel);

  const nHari = await getJumlahHariTransaksi(WINDOW);
  const seri = await getSeriHarian(namaMenu, WINDOW);
  const deret = seri.map((s) => s.qty);
  const nilaiMa7 = ma7(deret);

  const dasar = {
    menu: namaMenu,
    namaModel,
    ma7: nilaiMa7 !== null ? Math.round(nilaiMa7 * 10) / 10 : null,
    nHari,
    modelMae,
    baselineMae,
    seri14Hari: seri,
  };

  if (nHari < 7) {
    return {
      ...dasar,
      prediksi: null,
      sumber: 'kurang-data',
      catatan: 'Belum cukup data',
    };
  }

  if (nHari >= WINDOW) {
    if (!modelLayak(modelMae, baselineMae)) {
      return {
        ...dasar,
        prediksi: nilaiMa7 !== null ? Math.max(0, Math.round(nilaiMa7)) : null,
        sumber: 'ma7',
        catatan:
          'Estimasi sementara — MA7 (MAE model lebih besar dari MA7 di metrics.json)',
      };
    }

    if (mu !== null && sigma !== null) {
      const m = await muatModel();
      if (m) {
        const win = ambilWindow(deret);
        if (win) {
          const ternormalisasi = win.map((q) => normalisasi(q, mu, sigma));
          const tensorInput = new Float32Array(ternormalisasi);
          const inputBuffer = tensorInput.buffer.slice(
            tensorInput.byteOffset,
            tensorInput.byteOffset + tensorInput.byteLength
          );
          const outputs = await m.run([inputBuffer]);
          if (outputs && outputs[0] && outputs[0].byteLength >= 4) {
            const y = new Float32Array(outputs[0])[0];
            const prediksi = Math.max(
              0,
              Math.round(denormalisasi(y, mu, sigma))
            );
            return {
              ...dasar,
              prediksi,
              sumber: 'tflite',
              catatan: 'Model TFLite (on-device)',
            };
          }
        }
      }

      return {
        ...dasar,
        prediksi: nilaiMa7 !== null ? Math.max(0, Math.round(nilaiMa7)) : null,
        sumber: 'ma7',
        catatan:
          'Estimasi sementara — MA7 (model TFLite tidak termuat di perangkat ini)',
      };
    }

    return {
      ...dasar,
      prediksi: nilaiMa7 !== null ? Math.max(0, Math.round(nilaiMa7)) : null,
      sumber: 'ma7',
      catatan: `Estimasi sementara — MA7 (topping "${namaMenu}" belum ada di parameter normalisasi model)`,
    };
  }

  // 7-13 hari data: butuh window penuh 14 hari untuk inferensi TFLite.
  return {
    ...dasar,
    prediksi: nilaiMa7 !== null ? Math.max(0, Math.round(nilaiMa7)) : null,
    sumber: 'ma7',
    catatan: 'Estimasi sementara — MA7 (model butuh 14 hari data)',
  };
}
