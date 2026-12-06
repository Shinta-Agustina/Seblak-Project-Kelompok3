# Laporan Pengembangan — Pemrograman Mobile I
## Fitur AI Forecasting Permintaan Topping dengan TensorFlow Lite (TFLite)
### Studi Kasus: Aplikasi POS dan Manajemen Kedai Seblak Prasmanan

---

### Identitas Proyek & Praktikum

- **Mata Kuliah:** Pemrograman Mobile I
- **Pertemuan:** 11 — AI On-Device (Forecasting Permintaan dengan TFLite)
- **Dosen Pengampu:** Mohamad Firdaus, M.Kom
- **Tanggal Praktikum:** Desember 2026
- **Kelas / Kelompok:** Kelas 5B / Kelompok 3
- **Repository:** https://github.com/Shinta-Agustina/Seblak-Project-Kelompok3

---

### 1. Tujuan dan Capaian

Praktikum ini mengimplementasikan fitur **AI On-Device Demand Forecasting** pada aplikasi **Kedai Seblak Prasmanan** untuk memperkirakan kebutuhan porsi topping keesokan hari guna membantu Owner menyiapkan stok bahan harian.

Capaian yang diterapkan pada proyek:
1. Menyiapkan pipeline pelatihan model **Conv1D** berbasis Python (`KedaiSeblak/k4_forecast/train.py`) dengan jendela histori **14 hari** (`WINDOW = 14`), normalisasi z-score per topping (`mu`, `sigma`), serta perbandingan metrik **MAE model** terhadap **baseline MA7**.
2. Mengekspor model ke format **TensorFlow Lite** (`model.tflite`) beserta metadata parameter normalisasi dan evaluasi (`metrics.json`) ke `KedaiSeblak/assets/models/`.
3. Memasang runtime native **`react-native-fast-tflite` (3.0.1)** beserta **`react-native-nitro-modules`** dan **`expo-dev-client`**, serta mengonfigurasi Metro (`assetExts.push('tflite')`) dan `eas.json` untuk development build.
4. Mengimplementasikan modul preprocessing (`forecastPreprocess.js`), pengambilan deret transaksi 14 hari dari Supabase (`forecastData.js`), dan inference service (`forecastService.js`) dengan tangga fallback yang jujur (**TFLite** → **MA7** → **Belum cukup data**).
5. Mengintegrasikan UI prediksi (`ForecastSection.js`) ke **Dashboard Owner** (`TabDashboard.js`) dan menyediakan tab khusus **Prediksi AI** (`PrediksiScreen.js`) pada navigasi Owner (`Sidebar.js` & `DashboardOwner.js`).

---

### 2. Arsitektur dan Peta File

Berbeda dari struktur TypeScript/Expo Router pada contoh modul, proyek `KedaiSeblak` menggunakan **JavaScript**, **React Navigation (Native Stack + Sidebar Owner)**, dan skema Supabase `menu_topping`, `transaksi`, serta `detail_transaksi`. Seluruh komponen modul disesuaikan ke arsitektur proyek tanpa mengubah alur POS Kasir maupun Dashboard Owner yang sudah berjalan.

| File | Status | Keterangan |
| --- | --- | --- |
| `KedaiSeblak/k4_forecast/train.py` | Ada | Skrip pelatihan model Conv1D (window 14, split 70 hari train / 20 hari test, export `model.tflite` & `metrics.json`) |
| `KedaiSeblak/k4_forecast/data.csv` | Ada | Dataset 90 hari × 56 topping (5.041 baris termasuk header) |
| `KedaiSeblak/assets/models/model.tflite` | Ada | Model TFLite hasil pelatihan (`32.600` byte, input `[1, 14, 1]` `float32`) |
| `KedaiSeblak/assets/models/metrics.json` | Ada | Parameter normalisasi `mu`/`sigma` per topping dan hasil evaluasi `mae_ai` vs `mae_ma7` |
| `KedaiSeblak/metro.config.js` | Ada | Menambahkan `'tflite'` ke `config.resolver.assetExts` |
| `KedaiSeblak/eas.json` | Baru | Konfigurasi profil build EAS (`development`, `preview`, `production`) |
| `KedaiSeblak/package.json` | Diubah | Memasang `react-native-fast-tflite`, `react-native-nitro-modules`, dan `expo-dev-client` |
| `KedaiSeblak/src/services/ai/forecastPreprocess.js` | Baru | `WINDOW = 14`, `normalisasi`, `denormalisasi`, `ambilWindow`, `ma7`, `saranStok` (identik dengan `train.py`) |
| `KedaiSeblak/src/services/ai/forecastData.js` | Baru | `getDaftarMenuForecast`, `getJumlahHariTransaksi`, dan `getSeriHarian` dari Supabase (`transaksi` status `Lunas` + `detail_transaksi`) |
| `KedaiSeblak/src/services/ai/forecastService.js` | Baru | `muatModel` (lazy load `react-native-fast-tflite` khusus development/native build) + `prediksiUntukMenu` dengan tangga fallback jujur |
| `KedaiSeblak/src/components/owner/ForecastSection.js` | Baru | Kartu prediksi: chips pilih topping, angka prediksi, Baseline MA7, MAE model, label sumber jujur, saran stok (`Math.ceil`), dan tombol **Hitung ulang** |
| `KedaiSeblak/src/components/owner/tabs/TabDashboard.js` | Diubah | Menampilkan `<ForecastSection />` di Dashboard Owner (menggantikan tombol uji coba sementara) |
| `KedaiSeblak/src/screens/owner/PrediksiScreen.js` | Baru | Layar penuh tab **Prediksi AI** yang merender `<ForecastSection />` |
| `KedaiSeblak/src/components/Sidebar.js` | Diubah | Menambahkan item menu **`Prediksi AI`** (`id: 'prediksi'`) di navigasi Owner |
| `KedaiSeblak/src/screens/owner/DashboardOwner.js` | Diubah | Menghubungkan tab `'prediksi'` ke `PrediksiScreen` |

---

### 3. Dataset dan Pelatihan Model (`k4_forecast`)

#### 3.1 Dataset (`data.csv`)
- Dataset tersimpan pada `KedaiSeblak/k4_forecast/data.csv` dengan format kolom `date,menu,qty`.
- Berisi **56 topping** kedai seblak selama **90 hari** (**5.040 baris data** + 1 baris header).
- **Catatan kejujuran dataset:** File `data.csv` yang digunakan saat ini dihasilkan melalui skrip simulasi `KedaiSeblak/k4_forecast/generate_dummy.py` berdasarkan estimasi permintaan harian (`BASE_PENJUALAN`) dan dicatat dengan `"source": "data.csv"` di `metrics.json`. Untuk pemenuhan penuh bukti transaksi lapangan pada evaluasi akhir/UAS, `data.csv` perlu diganti dengan rekap transaksi riil kedai (`>= 60` hari per topping) lalu dilatih ulang.

#### 3.2 Arsitektur & Hasil Pelatihan (`train.py` → `metrics.json`)
Model dibangun dengan TensorFlow/Keras Sequential Conv1D:
- `Input(shape=(14, 1))`
- `Conv1D(filters=32, kernel_size=3, activation="relu")`
- `Conv1D(filters=16, kernel_size=3, activation="relu")`
- `Flatten()` → `Dense(32, activation="relu")` → `Dense(1)`
- Optimizer: `Adam(learning_rate=0.001)`, Loss: `mse`, Callback: `EarlyStopping(patience=7, restore_best_weights=True)`
- Pembagian data kronologis pada skrip latih: **70 hari pertama** untuk training (`TRAIN_END = 70`), **20 hari terakhir** untuk testing (`total_days = 90`).

Hasil evaluasi yang tercatat di `KedaiSeblak/assets/models/metrics.json`:
- **Model:** `Conv1D` (`window_size = 14`, `total_menus = 56`, `train_days = 70`, `total_days = 90`)
- **MAE AI (Conv1D):** `4.1859` porsi (`4.185865879058838`)
- **MAE Baseline (MA7):** `4.4811` porsi (`4.4811224937438965`)
- **Kesimpulan metrik uji:** `MAE AI (4.19) < MAE MA7 (4.48)`, sehingga model Conv1D lebih akurat dibandingkan baseline rata-rata bergerak 7 hari pada dataset uji.

---

### 4. Preprocessing & Tangga Fallback Jujur

#### 4.1 Kesesuaian Preprocessing (`forecastPreprocess.js` ↔ `train.py`)
Agar hasil inferensi di perangkat konsisten dengan proses training:
1. Panjang window dikunci pada `WINDOW = 14` hari berurutan menaik (zona waktu `Asia/Jakarta` / WIB, hari tanpa transaksi diisi `0`).
2. Parameter normalisasi (`mu`, `sigma`) per topping dibaca langsung dari `assets/models/metrics.json` (tidak di-hardcode di kode aplikasi).
3. Rumus normalisasi input: `(qty - mu) / sigma`.
4. Rumus denormalisasi output: `y * sigma + mu`, dibulatkan non-negatif (`Math.max(0, Math.round(...))`), dengan saran stok `Math.max(0, Math.ceil(prediksiQty))`.

#### 4.2 Alasan TFLite Tidak Jalan di Expo Go / Web & Tangga Fallback
`react-native-fast-tflite` (v3.0.1) merupakan modul native berbasis **Nitro Modules (C++ / New Architecture)** dan **tidak dibundel di dalam aplikasi Expo Go maupun Web**. Jika dipanggil langsung lewat static import di Expo Go atau Web, aplikasi akan gagal dimuat.

Oleh karena itu `forecastService.js` memuat `react-native-fast-tflite` secara lazy (`require`) hanya ketika aplikasi berjalan di **development build / standalone native**, dan menerapkan tangga fallback jujur:

| Kondisi | Sumber (`sumber`) | Label yang Ditampilkan di UI (`catatan`) |
| --- | --- | --- |
| `nHari >= 14`, `mu/sigma` ada, dan model TFLite berhasil dimuat | `'tflite'` | `Model TFLite (on-device)` |
| `nHari >= 14`, tetapi berjalan di Expo Go / Web / model gagal dimuat | `'ma7'` | `Estimasi sementara — MA7 (model TFLite tidak termuat di perangkat ini)` |
| `nHari` antara `7` s.d. `13` hari | `'ma7'` | `Estimasi sementara — MA7 (model butuh 14 hari data)` |
| `nHari < 7` hari | `'kurang-data'` | `Belum cukup data` |

UI (`ForecastSection.js`) menampilkan string `catatan` apa adanya sehingga aplikasi tidak pernah mengklaim memakai model TFLite ketika sedang memakai fallback MA7.

---

### 5. Integrasi Runtime Native & UI

1. **Dependensi & Konfigurasi Build:**
   - `KedaiSeblak/package.json` menggunakan `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), dan `expo-dev-client` (dipasang via `npx expo install expo-dev-client`).
   - `KedaiSeblak/metro.config.js` menambahkan `'tflite'` ke `config.resolver.assetExts`.
   - `KedaiSeblak/eas.json` menyediakan profil `development` (`developmentClient: true`) untuk build APK melalui EAS maupun build lokal (`npx expo run:android`).
   - **Catatan kompatibilitas:** `react-native-fast-tflite` 3.0.1 menggunakan wildcard peerDependency terhadap versi React Native (aplikasi memakai RN `0.88.1` / Expo SDK `58`), sehingga verifikasi biner langsung di development build wajib dilakukan pada pengujian perangkat.
2. **Integrasi UI Owner:**
   - **Dashboard Owner (`TabDashboard.js`):** Menampilkan `<ForecastSection />` di halaman ringkasan kedai agar Owner dapat memilih topping lewat chips horizontal, melihat prediksi besok, membandingkan dengan Baseline MA7 dan MAE data uji, melihat saran stok, serta menekan tombol **Hitung ulang**.
   - **Tab Prediksi AI (`PrediksiScreen.js` + `Sidebar.js`):** Menambahkan menu **`Prediksi AI`** di sidebar Owner yang merender komponen `<ForecastSection />` secara penuh.

---

### 6. Hasil Verifikasi & Status Pengujian

#### 6.1 Verifikasi yang Sudah Dilakukan pada Sesi Ini
1. **Verifikasi dependensi & dead-code (`node` import trace):** seluruh file di `KedaiSeblak/src/` terhubung dari entry point (`index.js` → `App.js`), tanpa file yatim.
2. **Pengecekan TypeScript (`npx tsc --noEmit`):** lolos dengan exit code `0` (tanpa error sintaks/tipe konfigurasi).
3. **Verifikasi bundling Android (`npx expo export --platform android --output-dir .expo-verify`):** sukses membundel `index.js` (seluruh modul JS termasuk `metrics.json`, `model.tflite`, dan aset aplikasi) tanpa error resolusi modul.

#### 6.2 Checklist Pengujian Perangkat (Wajib Dijalankan Sebelum Pengumpulan UAS)
> **Catatan jujur:** Pengujian langsung pada perangkat/emulator Android (runtime TFLite di development build, fallback MA7 di Expo Go, serta field check 1 hari) belum dijalankan secara interaktif di perangkat pada tahap ini dan menjadi langkah verifikasi lapangan berikutnya:

- [ ] **Spike Development Build (`npx expo run:android` atau `eas build -p android --profile development`):** aplikasi terbuka normal dan `muatModel()` berhasil memuat `assets/models/model.tflite` dengan shape `[1, 14, 1]` `float32`.
- [ ] **Uji TFLite di Development Build:** pilih topping dengan histori transaksi `>= 14` hari pada tab **Prediksi AI**; pastikan label sumber tampil **`Model TFLite (on-device)`**.
- [ ] **Uji Fallback di Expo Go:** buka aplikasi yang sama di Expo Go; pastikan aplikasi tidak crash dan label sumber tampil **`Estimasi sementara — MA7 (model TFLite tidak termuat di perangkat ini)`**.
- [ ] **Uji State Kurang Data & Pergantian Topping:** pilih topping berbeda lewat chips dan uji kondisi transaksi `< 7` hari (`Belum cukup data`).
- [ ] **Field Check 1 Hari:** catat hasil prediksi hari ini untuk 1 topping, lalu bandingkan dengan total penjualan aktual keesokan harinya sebagai bukti evaluasi dunia nyata.

---

### 7. Batasan Sistem

1. Kualitas prediksi bergantung pada kelengkapan pencatatan transaksi `Lunas` pada tabel `transaksi` dan `detail_transaksi` di Supabase (hari tanpa transaksi dianggap `0`).
2. `model.tflite` dilatih dari `k4_forecast/data.csv` yang masih menggunakan pola simulasi (`generate_dummy.py`); akurasi di lapangan perlu divalidasi ulang setelah dilatih menggunakan histori transaksi riil kedai (`>= 60` hari).
3. Inferensi TFLite on-device hanya berjalan di **development build / APK standalone native** (`react-native-fast-tflite` + Nitro Modules); di **Expo Go** dan **Web**, prediksi otomatis menggunakan fallback **MA7** dengan label sumber yang jujur.
4. Prediksi permintaan merupakan estimasi bantu perencanaan stok, bukan jaminan penjualan pasti.
