# Laporan Praktikum — Build and Deploy dengan EAS Build

**Mata kuliah:** Pemrograman Mobile I · **Pertemuan:** 12 (Build and Deploy)  
**Dosen pengampu:** Mohamad Firdaus, M.Kom  
**Kelas / Kelompok:** Kelas 5B / Kelompok 3 · **Proyek:** Manajemen Kedai Seblak Prasmanan (`KedaiSeblak`, Expo SDK 58 + React Native 0.88.1 + React Navigation + Supabase)  
**Repositori:** https://github.com/Shinta-Agustina/Seblak-Project-Kelompok3 (folder `KedaiSeblak/`)  
**Modul acuan:** Modul Praktikum Pertemuan 12 – Build and Deploy dengan EAS Build

| Anggota | Peran |
|---|---|
| Shinta Agustina | Konfigurasi identitas aplikasi (`app.json`, `package.json`), pengajuan `eas build`, dokumentasi rilis |
| Maya Trisnawati | Pengujian alur kasir & transaksi pada APK preview (tanpa Metro) dan uji offline |
| Dewi Ikrimah | Pengujian Dashboard Owner & fitur AI TFLite pada development build & APK preview, pengumpulan log |
| Faija Kulla Azmina | Pengujian Laporan Keuangan & ekspor PDF (`expo-print`/`expo-sharing`) di APK, persiapan aset & laporan |

> *(Catatan: pembagian peran dapat disesuaikan dengan kesepakatan anggota kelompok.)*

> **Status:** DRAFT (siap untuk dijalankan `eas login`, `eas build`, dan pengujian perangkat). Seluruh tangkapan layar, tanggal build, ID build EAS, ukuran `.apk`/`.aab`, dan log pengujian perangkat ditandai `[isi ...]` untuk dilengkapi setelah proses build cloud dan pengujian di emulator/HP selesai.
>
> **Prasyarat Modul AI Pertemuan 11:** Seluruh file modul AI sudah tersedia dan terintegrasi di folder proyek lokal (`KedaiSeblak/src/services/ai/`, `ForecastSection.js`, `PrediksiScreen.js`, `assets/models/model.tflite`, `assets/models/metrics.json`, `metro.config.js`). Catatan: model `.tflite` saat ini masih dilatih dari **data sintetis** (`k4_forecast/generate_dummy.py`), sehingga pada pengujian APK tetap memakai label jujur sesuai runtime (`Model TFLite (on-device)` di native build, atau `Estimasi sementara — MA7` di Expo Go/Web).

---

## 1. Tujuan dan Capaian

1. Menyiapkan dan menjalankan tiga profil build pada **EAS Build** (`development`, `preview`, dan `production`) melalui `KedaiSeblak/eas.json` serta memahami fungsi masing-masing profil.
2. Membedakan proses **EAS Build (cloud)** dan **build lokal** (`npx expo run:android`), termasuk kebutuhan JDK 17, `ANDROID_HOME`, serta batas kuota akun Expo Free (**15 build Android/bulan**).
3. Menguji aplikasi di perangkat nyata/emulator (APK `development` dengan Metro dev-client dan APK `preview` standalone tanpa Metro) menggunakan checklist yang terstruktur — termasuk memverifikasi login OAuth dan label jujur fitur AI.
4. Menyiapkan **production build (`.aab`)** dan daftar persiapan **Google Play Console** (dilakukan **setelah UAS**, tanpa mem-publish sekarang).
5. Membaca dan mendiagnosis log build/pengujian (EAS dashboard, Metro, dan `adb logcat`) berdasarkan bukti nyata.

---

## 2. Alur Build dan Peta File

### 2.1 Alur Build Ujung ke Ujung

```text
Kode JS + Aset (termasuk assets/models/model.tflite & metrics.json)
        │
        ▼ (dibundel Metro; assetExts.push('tflite'))
Kompilasi Native (react-native-fast-tflite, nitro-modules, expo-print, dll.)
        │
        ├──► Profil development ──► APK Dev Client (+ Metro: npx expo start --dev-client)
        ├──► Profil preview     ──► APK Standalone (tanpa Metro, untuk pengujian rilis internal)
        └──► Profil production  ──► AAB Play Store (version 1.1.0 + autoIncrement versionCode)
```

### 2.2 Peta File di `KedaiSeblak/`

| File | Status | Keterangan |
|---|---|---|
| `KedaiSeblak/app.json` | Diperiksa / Siap | Identitas unik: `name: "Manajemen Kedai Seblak"`, `slug: "kedai-seblak"`, `scheme: "kedaiseblak"`, `android.package: "com.kedaiseblak.app"`, `version: "1.0.0"` (naik ke `"1.1.0"` pada Langkah 4). `extra.eas.projectId` ditambahkan saat menghubungkan akun EAS (`eas project:init`). |
| `KedaiSeblak/metro.config.js` | Ada | Sudah menyertakan `config.resolver.assetExts.push('tflite')` agar file `.tflite` ikut ter-bundle. |
| `KedaiSeblak/eas.json` | Diperbarui | Memuat `cli.appVersionSource: "remote"`, profil `development`, profil `preview` dengan `android.buildType: "apk"`, profil `production` dengan `autoIncrement: true`, dan `submit.production`. |
| `KedaiSeblak/package.json` | Siap | `name: "kedai-seblak"`, sudah terpasang `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), `expo-dev-client` (`~58.0.22`), `expo-print`, dan `expo-sharing`. |
| `KedaiSeblak/src/services/Authservice.js` | Diperbarui | Penentu redirect Google OAuth membedakan Expo Go (`exp://...`) vs Development Build / Preview APK (`kedaiseblak://auth/callback`) agar tidak salah mengarahkan callback di dev client. |
| Modul AI (`src/services/ai/*`, `ForecastSection.js`, `PrediksiScreen.js`, `assets/models/*`) | Prasyarat (Ada) | Sudah terpasang dan terintegrasi di Dashboard Owner & tab **Prediksi AI**. |

---

## 3. Langkah 0 & Langkah 1 — Konfigurasi Identitas, Metro, EAS CLI, dan `eas.json`

### 3.1 Pemeriksaan `app.json`, `package.json`, dan `metro.config.js`

1. **Identitas unik (`KedaiSeblak/app.json`):**
   - `name`: `"Manajemen Kedai Seblak"`
   - `slug`: `"kedai-seblak"` (tanpa spasi)
   - `scheme`: `"kedaiseblak"` (tanpa spasi)
   - `android.package`: `"com.kedaiseblak.app"` (unik, bukan `com.anonymous.*`)
   - `version`: `"1.0.0"` (dipakai untuk `development` dan `preview`; dinaikkan ke `"1.1.0"` sebelum `production` build).
2. **Paket native (`KedaiSeblak/package.json`):**
   - `name`: `"kedai-seblak"`
   - Paket native yang sudah terpasang: `expo-dev-client` (`~58.0.22`), `react-native-fast-tflite` (`^3.0.1`), `react-native-nitro-modules` (`^0.37.2`), `expo-print` (`~58.0.9`), `expo-sharing` (`~58.0.24`).
3. **Metro config (`KedaiSeblak/metro.config.js`):**
   ```js
   const { getDefaultConfig } = require('expo/metro-config');

   const config = getDefaultConfig(__dirname);

   config.resolver.assetExts.push('tflite');

   module.exports = config;
   ```
4. **Perbaikan redirect Google OAuth untuk Development Build & APK (`src/services/Authservice.js`):**
   - Sebelumnya `signInWithGoogle()` memakai `hostUri ? exp://... : Linking.createURL(...)`, yang berisiko memakai skema `exp://` di *development build* ketika Metro dev server aktif.
   - Diperbarui menggunakan `Constants.executionEnvironment === ExecutionEnvironment.StoreClient` (`isExpoGo`): skema `exp://` hanya dipakai saat berjalan di **Expo Go**, sedangkan pada **Development Build** dan **Preview APK** otomatis memakai `Linking.createURL('auth/callback')` (`kedaiseblak://auth/callback`).
   - **Prasyarat Supabase:** pastikan `kedaiseblak://auth/callback` (atau `kedaiseblak://**`) sudah terdaftar di **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.

### 3.2 Konfigurasi `KedaiSeblak/eas.json` dan Setup EAS CLI

Isi lengkap `KedaiSeblak/eas.json`:

```json
{
  "cli": {
    "version": ">= 27.7.2",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

**Penjelasan tiap profil:**
- `development`: menghasilkan APK *development client* yang terhubung ke Metro di laptop (`npx expo start --dev-client`) untuk menguji kode dan modul native `.tflite` selama pengembangan.
- `preview`: menghasilkan **APK standalone** (`android.buildType: "apk"`) yang sudah membundel seluruh JS dan aset di dalamnya untuk pengujian tanpa Metro.
- `production`: menghasilkan **AAB** untuk Play Store dengan `autoIncrement: true` yang menaikkan `versionCode` secara otomatis dari server EAS (`appVersionSource: "remote"`).

**Perintah setup akun EAS (dijalankan oleh pemilik akun Expo kelompok dari folder `KedaiSeblak/`):**

```powershell
cd D:\Seblak-Project-Kelompok3\KedaiSeblak
npm i -g eas-cli
eas login
eas whoami
eas project:init
eas project:info
```

> **Catatan:** Jangan menimpa `eas.json` dengan `eas build:configure` secara sembarangan setelah `eas.json` jadi; gunakan `eas project:init` (atau izinkan hanya menambahkan `extra.eas.projectId` ke `app.json`) lalu pastikan ketiga profil di `eas.json` tetap utuh.

---

## 4. Langkah 2 — Development Build & Pengujian Dev Client

1. Jalankan build development di cloud EAS:
   ```powershell
   cd D:\Seblak-Project-Kelompok3\KedaiSeblak
   eas build -p android --profile development
   ```
   - Pantau progres di link dashboard EAS yang muncul di terminal. (Kuota akun Free adalah **15 build Android/bulan** dan build gagal tetap menghitung kuota, jadi jangan memicu build berulang tanpa perbaikan.)
2. Setelah selesai, unduh file `.apk` development client dan instal ke emulator Android (`Medium_Phone_API_37.0`) / BlueStacks / HP fisik:
   ```powershell
   adb install nama-file-dev-client.apk
   ```
3. Jalankan Metro dev-client dari laptop dan buka aplikasi di emulator/HP:
   ```powershell
   cd D:\Seblak-Project-Kelompok3\KedaiSeblak
   npx expo start --dev-client
   ```
   Bila emulator tidak dapat menghubungi Metro di `localhost:8081`, jalankan:
   ```powershell
   adb reverse tcp:8081 tcp:8081
   ```
4. **Checklist Langkah 2 (diisi setelah dijalankan):**
   - [ ] `eas whoami` dan `eas project:info` aktif (`[isi akun Expo & projectId]`).
   - [ ] APK *development build* berhasil dibangun (tanggal: `[isi tanggal]`, link/ID build: `[isi ID]`).
   - [ ] APK terinstal di emulator/HP dan tersambung ke Metro (`npx expo start --dev-client`).
   - [ ] Login (email/password & Google OAuth `kedaiseblak://auth/callback`) berhasil.
   - [ ] Tab **Prediksi AI** / Dashboard Owner menampilkan angka prediksi dengan label sumber jujur (`Model TFLite (on-device)` bila `>= 14` hari data & model termuat, atau `Estimasi sementara — MA7` bila data `< 14` hari).

---

## 5. Langkah 3 — Preview Build (APK Standalone) & Checklist Testing

1. Pastikan seluruh perbaikan kode (termasuk ekspor laporan `expo-print`/`expo-sharing`, simulasi struk jujur, modul AI, dan perbaikan OAuth `Authservice.js`) sudah tersimpan sebelum build — karena `preview` membekukan bundle JS & aset di dalam APK.
2. Jalankan preview build:
   ```powershell
   cd D:\Seblak-Project-Kelompok3\KedaiSeblak
   eas build -p android --profile preview
   ```
3. Hapus instalasi APK lama di emulator/HP agar cache lama tidak menutupi bug, matikan server Metro di laptop, lalu instal APK `preview` terbaru.
4. **Checklist Pengujian APK Standalone (Tanpa Metro):**
   - [ ] Instal bersih berhasil pada perangkat/emulator (`[isi nama perangkat/emulator, tanggal build]`).
   - [ ] Aplikasi terbuka tanpa *red screen*, login Owner & Kasir berfungsi.
   - [ ] Fitur Kasir (checkout, keranjang, modal pembayaran QRIS/E-Wallet dengan keterangan simulasi, serta modal struk dengan label **Cetak (Simulasi)**) berjalan normal.
   - [ ] Fitur Owner (Dashboard, Penjualan, Stok, Pengeluaran dengan foto, Manajemen Kasir, serta Laporan Keuangan → **Cetak / Bagikan PDF** menggunakan `expo-print` & `expo-sharing`) berjalan normal di native Android.
   - [ ] **Uji offline:** matikan internet di perangkat/emulator — fitur inferensi on-device tetap aman dan tidak crash; fitur yang memerlukan koneksi Supabase menampilkan pesan error yang jelas.
   - [ ] **Label AI jujur:** tab **Prediksi AI** dan kartu prediksi di Dashboard menampilkan label sesuai sumber nyata (`Model TFLite (on-device)` atau `Estimasi sementara — MA7`) serta modal **[Cara hitung]** yang menyatakan penggunaan data sintetis.
   - [ ] Tangkapan layar & video demo di emulator/HP tersimpan (dan diunggah ke Google Drive kelompok).

---

## 6. Langkah 4 & Langkah 5 — Production Build (AAB) & Persiapan Play Store

### 6.1 Production Build (`.aab`)

1. Sebelum menjalankan production build, naikkan `version` di `KedaiSeblak/app.json` dari `"1.0.0"` menjadi `"1.1.0"` (sementara `versionCode` dinaikkan otomatis oleh EAS karena `appVersionSource: "remote"` dan `autoIncrement: true` di `eas.json`).
2. Jalankan perintah build produksi:
   ```powershell
   cd D:\Seblak-Project-Kelompok3\KedaiSeblak
   eas build -p android --profile production
   ```
3. Unduh file `.aab` dari dashboard EAS dan simpan sebagai bukti komponen **Testing & Deploy (20%)** tanpa mengunggahnya ke Play Store sebelum UAS selesai.
   - **Status:** `[isi tanggal build, nama file .aab, dan ukuran file setelah dijalankan]`

### 6.2 Persiapan Play Store (Dilakukan Setelah UAS)

> **Aturan penting:** Langkah ini hanya persiapan daftar kelengkapan; **tidak boleh mem-publish atau mengunggah `.aab` ke Play Store sebelum UAS selesai**.

1. **Akun Play Console:** menyiapkan akun Google khusus publikasi (akun personal, biaya registrasi $25 satu kali, verifikasi identitas KTP, melengkapi profil developer — satu akun dapat digunakan bersama kelas sesuai arahan).
2. **Aset listing aplikasi (`Manajemen Kedai Seblak` / `com.kedaiseblak.app`):**
   - Ikon aplikasi `512×512` px dan *feature graphic* `1024×500` px.
   - Minimal 2 tangkapan layar tampilan HP (Dashboard Kasir & Dashboard/Prediksi Owner).
   - Deskripsi singkat, deskripsi lengkap, kategori bisnis/produktivitas, serta email kontak dukungan.
   - **Privacy Policy (URL)** dan formulir **Data Safety**: menyatakan secara jujur data akun (`profiles`, email login/OAuth), transaksi POS, foto bukti pengeluaran, serta bahwa pemrosesan AI forecasting berjalan lokal (*on-device*).
3. **Rencana Closed Testing (syarat akun personal baru):**
   - Menyiapkan daftar **15–20 calon tester** (teman sekelas / dosen / pengelola kedai) agar minimal **12 tester** tetap *opt-in* terus-menerus selama **14 hari** sebelum pengajuan rilis produksi.
4. **Izin penggunaan nama/merek:** memastikan izin tertulis apabila aplikasi memakai nama usaha/mitra nyata saat dipublikasikan ke toko aplikasi publik.

---

## 7. Alternatif Build Lokal (`npx expo run:android`) & Pemeriksaan Lingkungan

Sebagai alternatif jika kuota EAS Free penuh, proyek mendukung build lokal (`npx expo run:android`). Dari pemeriksaan lingkungan pada laptop saat laporan ini disusun:
- Emulator AVD **`Medium_Phone_API_37.0`** dan **`adb`** tersedia di Android SDK lokal.
- Folder `KedaiSeblak/android/` dan hasil build debug sebelumnya (`android/app/build/outputs/apk/debug/app-debug.apk`) pernah dibuat pada `29 Nov 2026`.
- Namun pada sesi shell saat ini, **`java` (`JDK 17`) belum terdaftar di `PATH`** dan variabel **`ANDROID_HOME` belum disetel**, sehingga untuk konsistensi tim dan keamanan versi toolchain, **jalur utama yang direkomendasikan adalah EAS Build (cloud)**. Bila ingin memakai build lokal kembali, pastikan JDK 17 (`java -version` → `17.x`) dan `ANDROID_HOME` terkonfigurasi lalu jalankan `npx expo run:android` setelah menghapus cache prebuild bila perlu.

---

## 8. Hasil Verifikasi Teknis & Checklist Bukti UAS

### 8.1 Verifikasi yang Sudah Dilakukan pada Kode & Konfigurasi

| Pemeriksaan | Hasil | Keterangan |
|---|---|---|
| `npx tsc --noEmit` | **Lolos (exit code `0`)** | Tidak ada error konfigurasi/tipe |
| `npx expo export --platform android` | **Lolos (exit code `0`)** | `1.139` modul JS + aset `assets/models/model.tflite` ter-bundle bersih |
| `npx expo-doctor` | **19/20 check lolos** | `npx expo install --fix` sudah menyelaraskan versi paket SDK 58; sisa 1 catatan metadata React Native Directory (`Untested on New Architecture: react-native-fast-tflite` & `No metadata available: react-native-vector-icons`) |
| Pemeriksaan `app.json`, `eas.json`, `metro.config.js` | **Sesuai modul** | Package unik `com.kedaiseblak.app`, `assetExts.push('tflite')`, 3 profil EAS + `buildType: "apk"` di `preview` |

### 8.2 Bukti yang Masih Harus Dilengkapi Saat Eksekusi & Demo

- [ ] Output `eas project:info` (terhubung ke `extra.eas.projectId` di `app.json`).
- [ ] APK `development` & APK `preview` terunduh beserta tanggal build-nya.
- [ ] File `.aab` `production` (dengan `version: "1.1.0"`) terunduh sebagai bukti deploy.
- [ ] Screenshot & video demo langsung di **emulator/HP** (bukan Expo Go saja): login (termasuk OAuth di dev/preview build), transaksi kasir + simulasi struk, ekspor PDF laporan owner, dan tab **Prediksi AI** dengan label sumber jujur.
- [ ] Catatan log (`adb logcat` / EAS dashboard / Metro) bila ditemukan kendala selama build atau uji coba.

---

## 9. Catatan dan Batasan

1. **`extra.eas.projectId` belum terisi** karena perintah `eas login` dan `eas project:init` membutuhkan login akun Expo interaktif pemilik proyek.
2. **Bukti build cloud (`development`, `preview`, `production`) belum dijalankan** pada sesi penyusunan dokumen ini — seluruh build cloud, instalasi APK di emulator/HP, dan verifikasi runtime `.tflite` wajib dijalankan sebelum demo UAS (Senin, 14 Des 2026).
3. **Keterbatasan `react-native-fast-tflite` di Expo Go & Web:** modul native `.tflite` hanya aktif di development build dan APK standalone; pada Expo Go dan Web, fitur AI otomatis turun ke fallback **MA7** dengan label yang jujur.
4. **Data latih AI bersifat sintetis:** model yang ikut ter-bundle ke APK dilatih dari data sintetis `k4_forecast/data.csv` (`generate_dummy.py`) dan diberi keterangan transparan di modal **[Cara hitung]** hingga data transaksi riil ≥ 60 hari terkumpul.
