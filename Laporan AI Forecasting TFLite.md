# Laporan Praktikum — Fitur AI Perkiraan Permintaan Topping (TFLite On-Device)

**Mata kuliah:** Pemrograman Mobile I · **Pertemuan:** 11 (AI On-Device)  
**Dosen pengampu:** Mohamad Firdaus, M.Kom  
**Kelas / Kelompok:** Kelas 5B / Kelompok 3 · **Proyek:** Manajemen Kedai Seblak Prasmanan (`KedaiSeblak`, Expo SDK 58 + React Navigation + Supabase)  
**Repositori:** https://github.com/Shinta-Agustina/Seblak-Project-Kelompok3 (folder `KedaiSeblak/`)  
**Modul acuan:** Modul Praktikum – Fitur AI Forecasting Permintaan dengan TFLite dan Slide Pertemuan 11 – AI On-Device

| Anggota | Peran (Integrasi Proyek & AI) |
|---|---|
| Shinta Agustina | Menu Kasir (`menu_topping`), Manajemen Kasir, sumber data deret penjualan 14 hari |
| Maya Trisnawati | Transaksi & Riwayat (`transaksi`, `detail_transaksi`),penyelarasan daftar topping model dengan database  |
| Dewi Ikrimah | Dashboard Owner (`TabDashboard.js`, `PrediksiScreen.js`, `Sidebar.js`), pengujian perangkat & field check |
| Faija Kulla Azmina | Pengeluaran, Laporan Keuangan, integrasi saran stok & dokumentasi laporan |

> **Status:** DRAFT (menunggu bukti tangkapan layar/GIF dari emulator atau development build). Bagian bertanda `[isi ...]` diisi setelah pengujian perangkat selesai dijalankan.
>
> **Jenis data: SINTETIS (digunakan untuk tahap pengembangan dan pengujian alur).** Transaksi historis nyata pada kedai belum mencukupi minimal 60–90 hari per topping, sehingga model TFLite dilatih menggunakan **data sintetis** pada `KedaiSeblak/k4_forecast/data.csv` (90 hari, 56 topping = 5.040 baris data) yang dibangkitkan oleh skrip `KedaiSeblak/k4_forecast/generate_dummy.py` berdasarkan perkiraan permintaan harian masing-masing topping (bagian 3.5). Hasil metrik pada bagian 6.1 **hanya membuktikan bahwa alur AI berjalan end-to-end** (latih → ekspor `.tflite` → baca `metrics.json` → inferensi di aplikasi → fallback), **bukan** bukti akurasi pada penjualan riil Kedai Seblak. Setelah transaksi nyata di Supabase terkumpul ≥ 60 hari, model harus dilatih ulang dengan data asli (bagian 3.5, butir 4).

---

## 1. Tujuan

1. Menambahkan fitur AI **on-device** pada aplikasi **Manajemen Kedai Seblak**: **perkiraan permintaan porsi topping besok** dan saran persiapan stok untuk Owner, dijalankan langsung oleh model TFLite di perangkat tanpa server ML terpisah.
2. Menyajikan hasil perkiraan di **Dashboard Owner** (`TabDashboard.js`) dan tab khusus **Prediksi AI** (`PrediksiScreen.js`) dengan tampilan yang mudah dipahami Owner (angka porsi besok, saran stok, pembanding rata-rata 7 hari), sementara informasi teknis (`sumber`, `MAE model`, `MAE MA7`, dan keterangan data sintetis) ditempatkan secara transparan pada tombol **[Cara hitung]** dan laporan ini.
3. Mengevaluasi model Conv1D terhadap baseline rata-rata bergerak 7 hari (**MA7**) dan melaporkan metriknya apa adanya dari `metrics.json` (bagian 6.1).
4. Menjaga kejujuran dan ketahanan aplikasi: label sumber di layar selalu sesuai metode yang benar-benar dipakai (`Model TFLite (on-device)` vs `Estimasi sementara — MA7`), aplikasi tidak pernah crash di Expo Go maupun Web karena memakai fallback JS murni, serta memiliki pengaman `modelLayak()` bila MAE model kalah dari baseline MA7.

---

## 2. Fitur dari Sudut Pandang Owner

### 2.1 Tampilan di Dashboard Owner & Tab Prediksi AI (`ForecastSection.js`)

Komponen `ForecastSection` tampil pada tab **Dashboard** (di bawah bagian `Topping Terlaris`) serta sebagai layar penuh pada menu **Prediksi AI** di sidebar Owner:

```text
┌─ Prediksi Permintaan Besok ──────────────────────────────────┐
│  [Bakso Ikan] [Bakso Sapi Polos] [Ceker Ayam] [Dumpling...]  │
│                                                              │
│  19 porsi                                                    │
│  Prediksi pemakaian besok (Dumpling Keju)                    │
│                                                              │
│  ┌──────────────────────┐  ┌──────────────────────────────┐  │
│  │ Baseline MA7         │  │ Selisih model (MAE)          │  │
│  │ 18.4 porsi           │  │ ±4.2 porsi, data uji         │  │
│  │ 7 hari terakhir      │  │ (MA7 ±4.5)                   │  │
│  └──────────────────────┘  └──────────────────────────────┘  │
│                                                              │
│  ⓘ Model TFLite (on-device)                  [Cara hitung]   │
│                                                              │
│  📦 Saran stok besok: siapkan 19 porsi Dumpling Keju.        │
│  [                     Hitung ulang                     ]    │
└──────────────────────────────────────────────────────────────┘
```

| Elemen | Pertanyaan yang dijawab | Sumber angka |
|---|---|---|
| Chips Topping | Topping mana yang ingin diprediksi? | Daftar topping aktif dari tabel `menu_topping` Supabase (fallback ke `metrics.json` bila tabel kosong) |
| Angka Prediksi & Saran Stok | Besok perlu menyiapkan berapa porsi? | Output model TFLite (jika ≥ 14 hari & runtime native tersedia) atau MA7 (fallback), dibulatkan ke atas (`Math.ceil`) untuk saran stok |
| Baseline MA7 & Selisih (MAE) | Bagaimana perbandingan dengan rata-rata minggu lalu dan seberapa besar rata-rata meleset model? | `ma7` dari 7 hari terakhir transaksi nyata di Supabase; `mae_ai` dan `mae_ma7` dibaca dari `assets/models/metrics.json` |
| Lembar **[Cara hitung]** | Bagaimana angka dihitung dan apa jenis data latihnya? | Modal ringkas berisi jumlah hari data (`nHari`), catatan *"Ini perkiraan bantu perencanaan stok, bukan jaminan penjualan pasti"*, metrik uji, dan pernyataan jujur bahwa model dilatih dari **data sintetis** |

### 2.2 Prediksi Omzet 7 Hari (Fitur Pendamping yang Sudah Ada)

Selain AI TFLite per topping di atas, `TabDashboard.js` juga menampilkan kartu **Prediksi Penjualan 7 Hari** (`src/services/forecastService.js`) berbasis regresi linear + faktor musiman mingguan (dengan fallback rata-rata 7 hari dan evaluasi *backtest* MAPE). Keduanya dipisahkan: fitur omzet memakai JS murni di `src/services/forecastService.js`, sedangkan fitur permintaan topping memakai **TFLite on-device** di `src/services/ai/`.

### 2.3 Label Sumber di Layar (Tangga Kejujuran)

| Kondisi teknis | Label yang tampil apa adanya di layar (`hasil.catatan`) |
|---|---|
| Data transaksi ≥ 14 hari, parameter normalisasi ada, `mae_ai < mae_ma7`, dan model TFLite termuat (development build / APK native) | `"Model TFLite (on-device)"` |
| Data transaksi ≥ 14 hari, tetapi dibuka di Expo Go / Web atau modul native gagal dimuat | `"Estimasi sementara — MA7 (model TFLite tidak termuat di perangkat ini)"` |
| Data transaksi 7–13 hari | `"Estimasi sementara — MA7 (model butuh 14 hari data)"` |
| Topping belum memiliki parameter normalisasi di `metrics.json` (data ≥ 14 hari) | `"Estimasi sementara — MA7 (topping \"...\" belum ada di parameter normalisasi model)"` |
| `mae_ai >= mae_ma7` pada `metrics.json` (pengaman model aktif) | `"Estimasi sementara — MA7 (MAE model lebih besar dari MA7 di metrics.json)"` |
| Data transaksi < 7 hari | `"Belum cukup data"` (dengan penjelasan perlu min. 7 hari untuk MA7 dan 14 hari untuk TFLite) |
| Query Supabase gagal / `metrics.json` hilang | Pesan error merah, aplikasi tetap berjalan tanpa crash |

Label **tidak pernah** dimanipulasi di UI: `ForecastSection.js` menampilkan `hasil.catatan` dari `forecastService.js` apa adanya sehingga demo di Expo Go tidak akan mengklaim memakai TFLite.

### 2.4 Aturan Konsistensi yang Ditetapkan

- **Saran stok:** `saranStok(prediksi) = Math.max(0, Math.ceil(prediksi))` (pembulatan ke atas agar stok persiapan tidak kurang).
- **Pengaman model (`modelLayak`):** model TFLite hanya diizinkan berjalan jika `metrics.mae_ai < metrics.mae_ma7`. Jika setelah pelatihan ulang MAE model kalah dari baseline MA7, aplikasi otomatis turun ke MA7.
- **Satuan data:** seluruh pipeline melatih dan memprediksi dalam satuan **porsi/unit terjual per topping per hari** (bukan rupiah), dan hari tanpa transaksi diisi `0`.

---

## 3. Arsitektur dan Alur Data

### 3.1 Alur Ujung ke Ujung

generate_dummy.py ──► data.csv (SINTETIS: 90 hari × 56 topping)
                          │
                          ▼
                      train.py (Conv1D, window 14, normalisasi per topping)
                          │
                          ├──► model.tflite ──┐
                          └──► metrics.json ──┼──► disalin ke KedaiSeblak/assets/models/
                                              │
[PERANGKAT — Tahap Inferensi]                 ▼
Supabase: transaksi (Lunas) + detail_transaksi (+ resep_menu opsional)
      │
      ├──► getJumlahHariTransaksi(14) ──► penentu tangga fallback (nHari)
      └──► getSeriHarian(topping, 14) ──► deret 14 hari menaik (WIB)
                                              │
                  ┌───────────────────────────┴───────────────────────────┐
                  ▼ (nHari >= 14 & dev build & modelLayak)                ▼ (Expo Go / Web / 7-13 hari)
         normalisasi (x - mu) / sigma                                 ma7(deret)
                  │                                                       │
                  ▼                                                       │
     react-native-fast-tflite ([1, 14, 1] float32)                        │
                  │                                                       │
                  ▼                                                       │
         denormalisasi y * sigma + mu                                     │
                  └───────────────────────────┬───────────────────────────┘
                                              ▼
                       ForecastSection.js (angka porsi, MA7, MAE, label jujur, saran stok)
```

### 3.2 Satuan Data dan Skala

- **Satu model gabungan untuk semua topping:** `train.py` menggabungkan seluruh window 14 hari dari 56 topping saat melatih satu model Conv1D, tetapi **normalisasi `mu` dan `sigma` dihitung terpisah per topping** pada data training (`[:70]` hari pertama) dan disimpan ke `metrics.json -> normalization[namaTopping]`.
- Di aplikasi, `forecastData.js` membentuk deret 14 hari terakhir berdasarkan zona waktu **WIB (`Asia/Jakarta`)** dari tabel `transaksi` (`status = 'Lunas'`) dan `detail_transaksi`, dengan pemetaan nama alias melalui `ALIAS_TOPPING` (mis. `Bakso Sapi` → `Bakso Sapi Polos`, `Ceker` → `Ceker Ayam Empuk`) dan dukungan opsional `resep_menu` bila tersedia.

### 3.3 Tangga Keputusan (Fallback)

| Syarat | Sumber (`sumber`) |
|---|---|
| `nHari >= 14` **dan** `mu/sigma` valid **dan** `modelLayak()` (`mae_ai < mae_ma7`) **dan** `muatModel()` berhasil | `'tflite'` |
| `7 <= nHari < 14`, **atau** berjalan di Expo Go / Web, **atau** `muatModel()` gagal, **atau** `modelLayak()` false | `'ma7'` |
| `nHari < 7` | `'kurang-data'` |

### 3.4 Peta File

| File (di `KedaiSeblak/` kecuali disebut lain) | Status | Keterangan |
|---|---|---|
| `k4_forecast/generate_dummy.py`, `k4_forecast/data.csv` | Ada (sintetis) | Generator dan dataset sintetis 90 hari × 56 topping (`5.041` baris termasuk header) |
| `k4_forecast/train.py`, `test_model.py`, `predict.py`, `hasil_prediksi.csv` | Ada | Skrip training Conv1D, verifikasi TFLite di Python, dan hasil batch test |
| `assets/models/model.tflite`, `assets/models/metrics.json` | Ada | Hasil ekspor dari `train.py` (`model.tflite` 32.600 byte, `metrics.json` 28.646 byte) |
| `package.json`, `app.json`, `metro.config.js`, `eas.json` | Diubah / Baru | Paket `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), `expo-dev-client`; `assetExts.push('tflite')`; profil build `development` |
| `src/services/ai/forecastPreprocess.js` | Baru | `WINDOW = 14`, `normalisasi`, `denormalisasi`, `ambilWindow`, `ma7`, `saranStok` |
| `src/services/ai/forecastData.js` | Baru | `getDaftarMenuForecast`, `getJumlahHariTransaksi`, `getSeriHarian`, `ALIAS_TOPPING` |
| `src/services/ai/forecastService.js` | Baru | `muatModel` (lazy load native-only), `modelLayak`, `isTfliteAktif`, `prediksiUntukMenu` |
| `src/components/owner/ForecastSection.js` | Baru | Kartu prediksi + chips topping + modal **[Cara hitung]** |
| `src/components/owner/tabs/TabDashboard.js` | Diubah | Memasang `<ForecastSection />` di Dashboard Owner |
| `src/screens/owner/PrediksiScreen.js` | Baru | Halaman khusus tab **Prediksi AI** |
| `src/components/Sidebar.js`, `src/screens/owner/DashboardOwner.js` | Diubah | Menambahkan rute/menu sidebar `Prediksi AI` (`id: 'prediksi'`) |

### 3.5 Dataset Sintetis (syarat dari dosen) & Prosedur Retrain dengan Data Asli

Karena pembukuan transaksi historis Kedai Seblak pada aplikasi baru berjalan dalam tahap pengembangan dan belum terkumpul minimal 60–90 hari penuh untuk seluruh 56 topping, pelatihan model pada praktikum ini menggunakan **dataset sintetis** dengan penerapan yang transparan:

| Aspek | Penerapan pada `KedaiSeblak/k4_forecast/` |
|---|---|
| 1. Mengacu pada daftar menu kedai | `generate_dummy.py` menggunakan 56 nama topping lengkap Kedai Seblak (kategori kerupuk/pasta, seafood/olahan, daging/ceker, mie/bihun, telur/tahu, dan sayur/jamur) beserta perkiraan rata-rata porsi harian per topping di `BASE_PENJUALAN` (mulai 8 porsi/hari seperti `Kepala Ayam` hingga 30 porsi/hari seperti `Kerupuk Bawang (Mawar)`, `Kol / Kubis Segar`, dan `Telur Ayam Negeri`). |
| 2. Pola sintetis yang dibangkitkan | Durasi **90 hari** mundur dari tanggal eksekusi (`seed = 42`): faktor akhir pekan Sabtu–Minggu `1.25×`, tren pertumbuhan linear hingga `+10%` selama 90 hari (`1 + (hari_ke / 90 * 0.10)`), variasi acak seragam `0.70–1.30`, dan peluang `4%` topping tidak terjual (`qty = 0`) pada hari tertentu. |
| 3. Transparansi dalam kode & laporan | `generate_dummy.py` memberi komentar eksplisit `# Angka ini SIMULASI, bukan penjualan asli`, tidak dimasukkan ke tabel `transaksi` Supabase, dicantumkan pada modal **[Cara hitung]** di aplikasi, serta dijelaskan terbuka di laporan ini (bagian atas, 6.1, 7, dan 8). |
| 4. Kesiapan menerima data asli | Aplikasi kasir **sudah menyimpan transaksi nyata** ke tabel `transaksi` + `detail_transaksi` di Supabase, dan `forecastData.js` membaca langsung dari tabel tersebut (bukan dari `data.csv`). |

**Prosedur retrain ketika transaksi nyata di Supabase sudah ≥ 60 hari (disarankan 90–180 hari):**
1. Ekspor rekap penjualan harian per topping dari tabel `transaksi` (`status = 'Lunas'`) + `detail_transaksi` menjadi CSV berkolom `date,menu,qty` (tanggal urut menaik, hari tanpa penjualan diisi `0`) dan simpan sebagai `k4_forecast/data.csv`.
2. Pastikan nama topping di `data.csv` sesuai dengan nama di `menu_topping` (atau selaraskan `ALIAS_TOPPING`).
3. Jalankan ulang pelatihan di laptop:
   ```bash
   cd KedaiSeblak/k4_forecast
   python train.py
   ```
4. Periksa `metrics.json`: pastikan `mae_ai < mae_ma7`.
5. Salin `model.tflite` dan `metrics.json` terbaru ke `KedaiSeblak/assets/models/`, lalu jalankan `npx expo start -c`.

---

## 4. Kontrak Modul Layanan AI (`src/services/ai/`)

```js
// forecastPreprocess.js
export const WINDOW = 14;
export function normalisasi(qty, mu, sigma);      // (qty - mu) / sigma
export function denormalisasi(nilai, mu, sigma);  // nilai * sigma + mu
export function ambilWindow(deret);               // 14 elemen terakhir atau null
export function ma7(deret);                       // rata-rata 7 hari terakhir atau null
export function saranStok(prediksiQty);           // Math.max(0, Math.ceil(prediksiQty))

// forecastData.js
export function resolveModelMenuName(namaMenu);
export async function getDaftarMenuForecast();                  // string[]
export async function getJumlahHariTransaksi(windowDays = 14);  // number
export async function getSeriHarian(namaMenu, windowDays = 14); // Array<{ tanggal, qty }>

// forecastService.js
export function isTfliteAktif();
export function modelLayak(modelMae, baselineMae);
export async function muatModel();                  // TfliteModel | null (aman di Expo Go / Web)
export async function prediksiUntukMenu(namaMenu);
// Mengembalikan: { menu, namaModel, prediksi, ma7, sumber, catatan, nHari, modelMae, baselineMae, seri14Hari }
```

---

## 5. Ringkasan Implementasi Teknis

### 5.1 Pelatihan & Ekspor Model (`k4_forecast/`)
1. `generate_dummy.py` menghasilkan `data.csv` (90 hari × 56 topping = 5.040 baris data sintetis) dengan seed `42`.
2. `train.py` membagi **70 hari pertama** sebagai data training dan **20 hari terakhir** sebagai data testing (`WINDOW_SIZE = 14`, `EPOCHS = 50`, `BATCH_SIZE = 32`, `EarlyStopping(patience=7)`).
3. Arsitektur Conv1D: `Input(14, 1) → Conv1D(32, k=3, relu) → Conv1D(16, k=3, relu) → Flatten() → Dense(32, relu) → Dense(1)` dengan loss `mse` dan metrik `mae`.
4. Hasil diekspor ke `model.tflite` (32.600 byte) dan `metrics.json` (28.646 byte), lalu disalin ke `KedaiSeblak/assets/models/`.
5. `test_model.py` dan `predict.py` dipakai di Python untuk memverifikasi tensor input `[1, 14, 1]` dan mengecek kewajaran output batch (`hasil_prediksi.csv`).

### 5.2 Runtime TFLite, Build & Konfigurasi (`KedaiSeblak/`)
1. Paket terpasang pada `package.json`: `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), dan `expo-dev-client`.
2. `metro.config.js` menambahkan `'tflite'` melalui `config.resolver.assetExts.push('tflite')`.
3. `eas.json` dikonfigurasi dengan profil `development` (`developmentClient: true`, `distribution: "internal"`), `preview`, dan `production`.
4. **Catatan penting modul native & kompatibilitas:** `react-native-fast-tflite` v3.0.1 menggunakan wildcard peerDependency pada React Native, sedangkan proyek memakai Expo SDK 58 / React Native `0.88.1`. Selain itu, pada `src/services/Authservice.js`, penentu redirect Google OAuth saat ini memakai `hostUri ? exp://... : Linking.createURL(...)` yang perlu diuji ulang di development build agar tidak salah memilih skema `exp://` saat Metro dev client aktif.

### 5.3 Service Inferensi & UI Owner
1. `forecastService.js` melakukan lazy `require('react-native-fast-tflite')` hanya pada native non-Expo-Go (`!isExpoGo && Platform.OS !== 'web'`), memverifikasi shape input `[1, 14, 1]` `float32`, dan membungkus seluruh inferensi dalam fallback bertingkat agar aplikasi tetap berjalan mulus di Expo Go maupun Web.
2. `ForecastSection.js` menampilkan chips topping, angka prediksi, Baseline MA7, MAE model uji, kotak label sumber jujur, tombol **[Cara hitung]**, kotak saran stok, dan tombol **Hitung ulang**.
3. `TabDashboard.js` menampung `<ForecastSection />` di halaman utama Owner, sedangkan `PrediksiScreen.js` menyediakan tampilan layar penuh melalui menu **Prediksi AI** di `Sidebar.js` / `DashboardOwner.js`.

---

## 6. Dokumentasi Bukti & Hasil Evaluasi

> **Bukti tangkapan layar / GIF perangkat:** `[isi setelah pengujian langsung di emulator/development build dan Expo Go]`

| Pengujian | Status Saat Ini | Bukti |
|---|---|---|
| Trace dependensi `src/` (63 file reachable, 0 unused) | Selesai | Lolos (0 file mati) |
| Typecheck (`npx tsc --noEmit`) | Selesai | Exit code `0` |
| Bundling Android (`npx expo export --platform android`) | Selesai | Sukses bundel `1.139` modul + `assets/models/model.tflite` |
| Uji development build (`Model TFLite (on-device)`) | Belum diuji di perangkat | `[isi screenshot / log Metro]` |
| Uji fallback di Expo Go (`Estimasi sementara — MA7`) | Belum diuji di perangkat | `[isi screenshot]` |
| Field check 1 hari (prediksi vs penjualan aktual) | Belum | `[isi catatan perbandingan 1 hari]` |

### 6.1 Metrik Model Akhir (dari `KedaiSeblak/assets/models/metrics.json`)

- **Arsitektur:** Conv1D (`Conv1D(32) → Conv1D(16) → Flatten → Dense(32) → Dense(1)`), `window_size = 14`.
- **Dataset:** **SINTETIS** (`k4_forecast/data.csv` dari `generate_dummy.py`), `total_days = 90` hari, `train_days = 70` hari pertama, `20` hari uji terakhir (`2026-11-10` s.d. `2026-11-29`), `total_menus = 56` topping (`n_test` efektif = `20 × 56 = 1.120` window uji).

| Metrik (satuan: porsi) | Model TFLite (`Conv1D`) | Baseline `MA7` |
|---|---|---|
| **MAE** | **4,186** (`4.1859`) | 4,481 (`4.4811`) |
| **Jumlah topping (`total_menus`)** | 56 | 56 |
| **Window latih / uji** | 70 hari / 20 hari (`1.120` window uji) | 20 hari (`1.120` window uji) |
| **Jenis data** | **SINTETIS** | **SINTETIS** |

**Kesimpulan metrik (apa adanya):** pada data uji sintetis, MAE model Conv1D (`4,186` porsi) lebih kecil sekitar **6,6%** dibandingkan baseline MA7 (`4,481` porsi), sehingga memenuhi syarat pengaman `mae_ai < mae_ma7`. Namun, angka ini dihasilkan dari data sintetis yang mengikuti pola acak seragam (`generate_dummy.py`) dan belum menyertakan evaluasi RMSE maupun metrik per-menu secara terpisah di `metrics.json`. Oleh karena itu, metrik ini **hanya membuktikan bahwa model belajar pola sintetis dan alur inferensinya benar**, bukan bahwa model sudah terbukti akurat untuk kondisi nyata Kedai Seblak.

### 6.2 Contoh Output Batch Offline (`k4_forecast/hasil_prediksi.csv`)

Hasil eksekusi `predict.py` terhadap 14 hari terakhir pada `data.csv` menghasilkan keluaran wajar di kisaran `BASE_PENJUALAN` masing-masing topping, misalnya:
- `Kerupuk Bawang (Mawar)` (baseline ~30/hari) → prediksi `31` porsi
- `Telur Ayam Negeri` (baseline ~30/hari) → prediksi `32` porsi
- `Kol / Kubis Segar` (baseline ~30/hari) → prediksi `33` porsi
- `Dumpling Keju` (baseline ~18/hari) → prediksi `18` porsi
- `Kepala Ayam` (baseline ~8/hari) → prediksi `8` porsi

*(Belum diverifikasi konsistensinya 1-on-1 antara output `predict.py` di Python dengan output `forecastService.js` di development build pada window input yang sama — bagian ini masuk ke checklist pengujian perangkat.)*

---

## 7. Catatan dan Batasan (Ditulis Apa Adanya)

1. **Data sintetis (batasan utama).** Model `.tflite` saat ini dilatih dari `k4_forecast/data.csv` yang dihasilkan `generate_dummy.py`, bukan dari transaksi historis riil kedai. Konsekuensinya: (a) angka MAE tidak mencerminkan akurasi di lapangan; (b) prediksi untuk kondisi nyata Kedai Seblak belum teruji sampai data transaksi riil terkumpul ≥ 60 hari dan model dilatih ulang (bagian 3.5).
2. **Data transaksi di aplikasi saat ini.** Selama masa pengembangan, jumlah hari transaksi berstatus `Lunas` di Supabase bisa kurang dari 7 atau 14 hari. Pada kondisi tersebut aplikasi akan jujur menampilkan `Belum cukup data` atau `Estimasi sementara — MA7`.
3. **Expo Go & Web tidak menjalankan `.tflite`.** `react-native-fast-tflite` adalah modul native (Nitro/C++). Di Expo Go dan Web, aplikasi otomatis memakai fallback `MA7` dan menampilkan label MA7 — hal ini disengaja agar aplikasi tetap berjalan tanpa crash.
4. **Dukungan paket di RN 0.88 / SDK 58.** `react-native-fast-tflite` `3.0.1` belum menyatakan dukungan eksplisit untuk RN `0.88.1`, dan `expo-dev-client` baru ditambahkan pada `package.json`. Build biner development (`npx expo run:android` / EAS Build) wajib diuji di perangkat/emulator untuk memastikan tidak ada kendala native/NitroModules maupun bentrok `hostUri` pada Google OAuth (`Authservice.js`).
5. **Pengujian perangkat & field check belum dijalankan.** Verifikasi yang sudah lolos sejauh ini adalah pemeriksaan statis (`tsc --noEmit`), trace dependensi, dan bundling JS/aset (`npx expo export --platform android`). Pengujian runtime di emulator/HP serta perbandingan prediksi vs penjualan aktual 1 hari masih harus dilakukan dan dilengkapi pada tabel bagian 6.
6. **Privasi.** Inferensi TFLite berjalan lokal di perangkat (*on-device*), dan skrip training hanya membaca kolom agregat `date,menu,qty` tanpa data pribadi pelanggan maupun kasir.

---

## 8. Kesimpulan

`[isi ringkasan hasil setelah pengujian langsung di development build / emulator dan Expo Go selesai dijalankan]`

Praktikum ini berhasil menerapkan **arsitektur fitur AI Forecasting on-device** ke dalam aplikasi **Manajemen Kedai Seblak** (`KedaiSeblak`): pelatihan model Conv1D (`train.py`) dengan normalisasi per topping, ekspor `model.tflite` & `metrics.json`, runtime `react-native-fast-tflite`, modul preprocessing & inference service dengan pengaman `modelLayak()` serta tangga fallback jujur (`tflite` → `ma7` → `kurang-data`), dan tampilan Owner di **Dashboard** maupun tab khusus **Prediksi AI** lengkap dengan tombol **[Cara hitung]**.

Karena data transaksi riil kedai ≥ 60 hari belum tersedia, pelatihan model pada tahap ini **menggunakan data sintetis** (`generate_dummy.py`, 90 hari × 56 topping) dengan hasil `MAE model = 4,186` vs `MAE MA7 = 4,481` pada data uji sintetis. Hasil tersebut membuktikan bahwa pipeline latih, ekspor, bundling, dan logika inferensi berjalan dengan benar sesuai modul; langkah selanjutnya adalah menjalankan spike development build di emulator/HP, melengkapi bukti pengujian pada bagian 6, serta melatih ulang model saat histori transaksi riil kedai sudah mencukupi.
