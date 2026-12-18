# Manajemen Kedai Seblak

Aplikasi Android untuk kedai seblak prasmanan: kasir, pengelolaan stok dan keuangan, serta perkiraan kebutuhan topping. Proyek Ujian Akhir Semester mata kuliah Pemrograman Mobile I, Kelompok 3, Kelas Informatika 5B.

**Versi aplikasi:** 1.0.0 · **Platform:** Android · **Backend:** Supabase

## Latar belakang

Kedai seblak prasmanan membiarkan pelanggan memilih sendiri topping, kuah, dan tingkat kepedasan, lalu kasir menghitung semua item yang dipilih. Penghitungan manual membuat antrean di kasir sering memanjang karena satu porsi dapat berisi banyak item. Pemilik kedai juga membutuhkan laporan penjualan, pemantauan stok bahan, dan pencatatan pengeluaran yang rapi. Aplikasi ini dibuat untuk menjawab kebutuhan tersebut.

## Fitur

### Umum
- Login dengan Email atau Username + Password, atau dengan akun Google (OAuth).
- Tidak ada pendaftaran mandiri. Akun Kasir dibuat oleh Owner, dan login Google hanya berlaku untuk email yang sudah terdaftar.
- Menu ditampilkan sesuai peran (Owner atau Kasir). Akun tanpa profil atau berstatus nonaktif ditolak.

### Owner
- **Dashboard:** total omzet, jumlah transaksi, porsi terjual, pengeluaran hari itu, grafik penjualan 7 hari, topping terlaris, dan prediksi penjualan 7 hari.
- **Penjualan:** laporan harian, mingguan, dan bulanan.
- **Stok Bahan:** daftar stok dan riwayat, dengan ringkasan Total Bahan, Menipis, dan Habis, serta pencarian dan filter status.
- **Pengeluaran:** periode harian, mingguan, bulanan, dan tahunan, dengan foto item dan foto struk. Pembelian bahan yang terkait stok menambah stok melalui mutasi stok.
- **Laporan Keuangan:** omzet, pengeluaran, laba bersih, tiga pengeluaran terbesar, dan cetak laporan atau simpan sebagai PDF.
- **Manajemen Kasir:** menambah, mengubah, menonaktifkan, dan menghapus akun Kasir.
- **Prediksi AI:** perkiraan porsi topping yang terpakai besok beserta saran stok.

### Kasir
- **Pesanan:** memilih topping, level kepedasan (0 sampai 5), dan kuah (Original, Tom Yum, Mentai, Suki, atau Kari), lalu memilih Dine in atau Takeaway dan menekan Hitung Total.
- **Pembayaran dan struk:** tunai, QRIS, atau e-wallet, lalu struk ditampilkan.
- **Pesanan Aktif:** memantau pesanan berjalan dan mengubah statusnya (Menunggu, Diproses, Selesai).
- **Riwayat Transaksi:** daftar transaksi bernomor TRX, rincian tunai dan nontunai, serta filter.
- **Laporan Penjualan Harian:** omzet, rata-rata per transaksi, total pelanggan, metode pembayaran, dan topping terlaris.

### Perkiraan kebutuhan topping (AI)
- Model Conv1D (Conv1D 32, Conv1D 16, Flatten, Dense 32, Dense 1) dengan jendela masukan 14 hari, satu model untuk 56 topping dengan normalisasi per topping. Model diekspor ke TensorFlow Lite dan dibundel ke dalam aplikasi.
- Model hanya dipakai bila MAE model lebih kecil dari MAE baseline MA7 (rata-rata penjualan 7 hari). Bila tidak, aplikasi memakai MA7 dan menuliskan alasannya di layar.
- Bila data kurang dari 7 hari, layar menampilkan "Belum cukup data".

## Teknologi

| Komponen | Teknologi |
|---|---|
| Kerangka aplikasi | Expo SDK ~58.1.3, React Native 0.88.2, React 19.3.0, JavaScript |
| Navigasi | React Navigation |
| Basis data dan backend | Supabase (PostgreSQL, Auth, Storage, Edge Function), supabase-js ^2.120.0 |
| Autentikasi | Supabase Auth, expo-web-browser, expo-auth-session (Google OAuth dengan PKCE) |
| Penyimpanan sesi | AsyncStorage 2.2.0 |
| Foto | expo-image-picker, Supabase Storage |
| AI di perangkat | react-native-fast-tflite ^3.0.1 (inferensi di ponsel), TensorFlow Python (pelatihan di laptop) |
| Cetak dan bagikan | expo-print, expo-sharing |
| Build | EAS Build (profil development, preview, production) |

## Struktur folder utama

| Folder / berkas | Isi |
|---|---|
| `App.js`, `index.js` | Titik masuk aplikasi dan penyedia konteks |
| `src/navigation/AppNavigator.js` | Pemilihan layar menurut sesi dan peran |
| `src/screens/auth`, `kasir`, `owner` | Layar login, Kasir, dan Owner |
| `src/components` | Komponen bersama (topping, pembayaran, struk, modal) |
| `src/services` | Akses Supabase: autentikasi, transaksi, stok, pengeluaran, kasir, menu, laporan |
| `src/services/ai` | Data deret harian, praproses, dan inferensi TFLite |
| `supabase/functions/manage-cashier` | Edge Function pengelolaan akun Kasir |
| `k4_forecast`, `assets/models` | Skrip pelatihan, `data.csv`, `model.tflite`, `metrics.json` |

Klien Supabase dibuat di `lib/supabase.js`.

## Basis data

Aplikasi memakai sepuluh tabel PostgreSQL, satu fungsi basis data, satu Edge Function, dan satu bucket Storage.

| Tabel / objek | Fungsi |
|---|---|
| `profiles` | Nama, peran, status aktif/nonaktif; terhubung ke akun Auth. Dilindungi empat kebijakan Row Level Security (RLS) |
| `kasir` | Kode, nama, username, nomor telepon, status, penanda kasir utama |
| `menu_topping` | Daftar topping, harga, dan stok etalase |
| `transaksi`, `detail_transaksi` | Data transaksi (tipe pesanan, metode bayar, status) dan rincian item |
| `stok_bahan`, `mutasi_stok` | Persediaan bahan dan riwayat perubahannya |
| `pengeluaran` | Pembelian dan biaya operasional, termasuk foto item dan struk |
| `resep_menu`, `permintaan_stok` | Hubungan menu dengan bahan dan permintaan stok |
| RPC `simpan_transaksi` | Menyimpan transaksi, detail, dan mutasi stok secara atomik |
| Edge Function `manage-cashier` | Tambah, ubah, nonaktifkan, dan hapus akun Kasir (khusus Owner aktif) |
| Bucket `pengeluaran` | Foto item dan struk, maksimal 5 MB (JPEG, PNG, WebP) |

## Instalasi

Ada dua cara, tergantung kebutuhan. **Pengguna** (Owner dan Kasir) cukup memasang APK. **Pengembang** menjalankan aplikasi dari kode sumber.

### A. Untuk pengguna: pasang APK

Aplikasi tidak tersedia di Google Play Store. Aplikasi dipasang dari berkas APK yang dibagikan Kelompok 3.

**Persiapan**
- HP Android dengan ruang penyimpanan yang cukup.
- Koneksi internet, karena login dan semua data dibaca dari Supabase.
- Tautan APK yang dibagikan Kelompok 3.
- Hapus versi lama aplikasi bila ada, supaya tidak muncul pesan "Aplikasi tidak terpasang".
- Akun: Owner memakai akun yang disiapkan pengelola sistem, sedangkan Kasir memakai email atau username dan password yang dibuat Owner.

**Langkah pemasangan di HP Android**
1. Unduh berkas APK ke HP dari tautan yang dibagikan.
2. Buka berkas APK lewat aplikasi pengelola file atau dari notifikasi unduhan.
3. Bila muncul peringatan "Instal dari sumber tidak dikenal", ketuk **Pengaturan**, lalu aktifkan **Izinkan dari sumber ini** untuk aplikasi yang dipakai membuka APK (misalnya Chrome atau pengelola file).
4. Kembali ke layar pemasangan, lalu ketuk **Instal**.
5. Bila Google Play Protect menampilkan peringatan, ketuk **Detail**, lalu **Tetap instal**. Peringatan ini muncul karena aplikasi tidak berasal dari Play Store.
6. Setelah selesai, ketuk **Buka** atau cari ikon **Manajemen Kedai Seblak** di layar utama.
7. Layar "Memuat sesi..." tampil sebentar, lalu layar login "Selamat Datang" muncul. Masuk dengan akun Anda.

Bila pemasangan gagal dengan pesan "Aplikasi tidak terpasang", hapus versi lama aplikasi, lalu instal ulang.

**Menjalankan di komputer dengan BlueStacks**
1. Unduh dan pasang BlueStacks dari situs resminya (bluestacks.com), lalu buka sampai layar utama Android tampil.
2. Pastikan komputer terhubung ke internet.
3. Unduh berkas APK ke komputer.
4. Pasang APK: seret berkas ke jendela BlueStacks, klik dua kali berkas APK, atau klik ikon **Instal APK** di bilah samping BlueStacks lalu pilih berkas APK.
5. Tunggu sampai ikon **Manajemen Kedai Seblak** muncul di layar utama BlueStacks, lalu klik untuk membukanya dan masuk seperti biasa.

### B. Untuk pengembang: jalankan dari kode sumber

**Prasyarat**
- Node.js dan Git.
- HP Android dengan aplikasi Expo Go, atau emulator/perangkat Android untuk development build.
- Proyek Supabase milik Anda sendiri (lihat langkah 4).

**Langkah**

1. Kloning repositori dan masuk ke folder aplikasi (folder yang berisi `package.json`):
   ```bash
   git clone https://github.com/Shinta-Agustina/Seblak-Project-Kelompok3.git
   cd Seblak-Project-Kelompok3/KedaiSeblak
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi URL dan kunci publik proyek Supabase Anda. Berkas `.env` tidak boleh ikut di-commit.
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://<ref-project>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<kunci publik: sb_publishable_... atau anon key>
   ```

4. Siapkan Supabase agar sesuai dengan bagian [Basis data](#basis-data):
   - Buat tabel yang dipakai aplikasi, fungsi RPC `simpan_transaksi`, dan bucket Storage `pengeluaran`. Skema SQL belum disertakan di repositori (berkas `backup-supabase.sql` di akar repositori kosong), jadi bagian ini harus dibuat sendiri mengikuti tabel di atas.
   - Deploy Edge Function dari `supabase/functions/manage-cashier`.
   - Buat akun Owner lewat dashboard Supabase dan tambahkan profilnya di tabel `profiles` dengan peran Owner. Akun Kasir selanjutnya dibuat dari menu Manajemen Kasir.
   - Untuk login Google: buat OAuth Client ID bertipe *Web application* di Google Cloud Console, daftarkan callback Supabase sebagai Authorized redirect URI, salin Client ID dan Client Secret ke provider Google di dashboard Supabase, lalu aktifkan provider tersebut. Daftarkan juga redirect URL proxy Expo `https://auth.expo.io/@anonymous/kedai-seblak` dan skema `kedaiseblak://`.

5. Jalankan server pengembangan:
   ```bash
   npx expo start --clear
   ```
   Pastikan HP dan laptop berada di jaringan Wi-Fi yang sama, lalu pindai kode QR dengan Expo Go. Bila jaringan lokal bermasalah, pakai `npx expo start --tunnel --clear`.

6. Untuk fitur yang memakai modul native, seperti inferensi TensorFlow Lite lewat `react-native-fast-tflite`, gunakan development build, bukan Expo Go:
   ```bash
   npm run android
   ```
   Perintah ini menjalankan `expo run:android` dan membutuhkan Android SDK atau perangkat yang terhubung.

### Membuat APK sendiri

Konfigurasi build ada di `eas.json`, dan versi aplikasi serta identitas proyek EAS ada di `app.json`. Profil `preview` menghasilkan APK yang dapat dipasang langsung. Build memerlukan akun Expo dan EAS CLI.

```bash
eas build --profile preview --platform android
```

| Item | Keterangan |
|---|---|
| Nama aplikasi pada APK | Manajemen Kedai Seblak |
| Package Android | `com.kedaiseblak.app` |
| Skema tautan | `kedaiseblak://` |
| Build APK terakhir tercatat | 07 Desember 2026, ukuran 140 MB |
| Commit yang diuji | `3cb91cb` |

## Akun dan peran

| | Owner | Kasir |
|---|---|---|
| Pembuatan akun | Disiapkan pengelola sistem lewat dashboard Supabase | Dibuat Owner lewat Manajemen Kasir |
| Cara masuk | Email atau Username + Password, atau Google | Email atau Username + Password yang dibuat Owner, atau Google dengan email yang didaftarkan Owner |
| Navigasi bawah | Dashboard, Kasir, Penjualan, Stok, Lainnya | Kasir, Pesanan, Riwayat, Laporan, Lainnya |

Profil Saya dan Logout tersedia untuk kedua peran lewat menu **Lainnya**.

## Pengujian

Pengujian dilakukan manual dan fungsional dari rekaman layar, tangkapan layar aplikasi dan Supabase, serta pembacaan kode. Dari 24 skenario pada laporan: 20 **LOLOS**, 1 **SEBAGIAN**, 2 **DILAPORKAN** (dicatat kelompok, berkas bukti belum dilampirkan), dan 1 **BELUM DIUJI**. Skenario yang lolos mencakup login email dan Google, penolakan akun nonaktif, alur Kasir sampai struk, riwayat, laporan, dan layar Prediksi AI. Data uji berasal dari kelompok (Oktober sampai Desember 2026), bukan penjualan kedai sebenarnya. Rincian ada di Bab 4 laporan.

## Keterbatasan yang diketahui

- Pembayaran QRIS, e-wallet, dan cetak struk masih **simulasi**. Yang tercatat nyata hanya metode bayar pada transaksi.
- Model AI dilatih dari **data sintetis** (90 hari x 56 topping), karena transaksi nyata belum mencapai 60 sampai 90 hari. MAE model 4,186 porsi dan MAE MA7 4,481 porsi pada data uji sintetis tidak menunjukkan akurasi pada penjualan nyata. RMSE dan metrik per topping belum dihitung.
- Pada tangkapan layar perangkat, layar Prediksi AI masih memakai MA7, antara lain karena sebagian topping (misalnya Narutomaki dan Otak-Otak Singapore) belum ada di parameter normalisasi model. Inferensi TFLite di perangkat belum terbukti.
- Tab Monitoring Shift pada Manajemen Kasir menampilkan data contoh, bukan data shift nyata.
- Kecocokan angka antar layar masih perlu diverifikasi: ringkasan Riwayat Transaksi tidak mengikuti filter tanggal, rincian E-Wallet pada Laporan Penjualan Kasir tampil Rp0 untuk transaksi yang tersimpan sebagai "E-Wallet (GoPay)", dan Laporan Keuangan harian belum terbukti konsisten dengan Dashboard dan Pengeluaran.
- Perkiraan membantu perencanaan stok dan bukan jaminan penjualan.

## Dokumentasi

| Dokumen | Lokasi |
|---|---|
| User guide (langkah pemakaian per fitur, troubleshooting, FAQ, changelog) | `KedaiSeblak/docs/User-Guide-Manajemen-Kedai-Seblak-Owner-dan-Kasir.docx` |
| Laporan UAS (arsitektur, fitur, pengujian, temuan, kesimpulan) | Laporan UAS Kedai Seblak |
| Naskah video demo | `KedaiSeblak/docs/Script-Video-Demo.md` |
| Aplikasi Seblak | [Google Drive](https://drive.google.com/drive/folders/1_qT31LFVW1lfDSuWeuu6sLMDf2GqoB6j?usp=sharing) | 
| Video demo | [Google Drive](https://drive.google.com/drive/folders/1zKYJvLe-XIpTlfPC3NquIWCJhreZwx9A?usp=drive_link) |
| Repositori | https://github.com/Shinta-Agustina/Seblak-Project-Kelompok3 (folder `KedaiSeblak/`) |

## Tim

Kelompok 3, Kelas Informatika 5B

| Nama | NIM | Modul yang dikerjakan |
|---|---|---|
| Shinta Agustina | 2488010020 | Menu Kasir (tampilan topping), pembayaran, struk, manajemen Kasir |
| Faija Kulla Azmina | 2488010034 | Pengeluaran dengan foto item dan struk, laporan keuangan, integrasi pengeluaran dengan stok |
| Dewi Ikrimah | 2488010049 | Dashboard Owner, penjualan, stok bahan, penambahan dan riwayat stok |
| Maya Trisnawati | 2488010050 | Penyimpanan transaksi, riwayat transaksi, status pesanan, laporan penjualan |

- **Dosen pengampu:** Mohamad Firdaus, M.Kom
- **Program Studi:** Informatika, Fakultas Ilmu Tarbiyah dan Keguruan
- **Universitas:** Universitas Islam Negeri Siber Syekh Nurjati Cirebon
