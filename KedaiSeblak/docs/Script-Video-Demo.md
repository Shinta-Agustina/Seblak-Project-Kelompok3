# SCRIPT VIDEO DEMO
# APLIKASI MANAJEMEN KEDAI SEBLAK

**Versi aplikasi:** 1.0.0 (Android)  
**Acuan:** User Guide Manajemen Kedai Seblak v1.1  
**Kelompok:** 3  
**Kelas:** Informatika 5B  
**Mata kuliah:** Pemrograman Mobile I  
**Universitas:** UIN Siber Syekh Nurjati Cirebon  
**Peran yang didemonstrasikan:** Owner dan Kasir  
**Estimasi durasi:** 20–25 menit (bagian bertanda *singkat* dapat dipercepat atau dilewati bila waktu terbatas)

---

# CATATAN PERSIAPAN SEBELUM REKAMAN

Siapkan hal-hal berikut agar demonstrasi berjalan tanpa kendala (disesuaikan dengan bagian Troubleshooting pada User Guide).

1. **Internet stabil.** Login, transaksi, stok, laporan, dan foto disimpan di server (Supabase), sehingga semua fitur membutuhkan internet.
2. **Akun Owner.** Siapkan satu akun Owner. Email Google Owner harus sudah terdaftar di sistem agar Masuk dengan Google berhasil.
3. **Akun Kasir untuk demonstrasi.** Siapkan satu akun Kasir yang sudah dibuat Owner. Email Google Kasir harus sama dengan email yang didaftarkan Owner, kalau tidak, Masuk dengan Google akan ditolak (pesan "Profil pengguna tidak ditemukan").
4. **Gunakan email lengkap saat login** (misalnya `nama@gmail.com`), bukan username saja, karena login dengan username saja dapat gagal.
5. **Siapkan satu akun Kasir khusus demonstrasi** yang boleh ditambah, diubah, dinonaktifkan, dan dihapus tanpa memengaruhi data asli.
6. **Siapkan data transaksi.** Dashboard, Penjualan, Laporan Keuangan, dan Prediksi AI baru berisi angka bila ada transaksi berstatus Lunas. Pastikan ada beberapa transaksi hari ini dan ada topping yang terjual dalam 7 hari terakhir.
7. **Siapkan bahan untuk Catat Pengeluaran.** Nama bahan harus sama persis dengan nama di Stok Bahan (contoh pada panduan: Dumpling Keju). Gunakan satuan yang sama dengan stok atau pasangan yang dapat dikonversi (gram ↔ kg, ml ↔ liter).
8. **Siapkan dua foto** (foto item dan foto nota) dengan ukuran maksimal 5 MB per foto, lalu izinkan akses galeri bila diminta.
9. **Siapkan catatan pengeluaran khusus demonstrasi** untuk diedit dan dihapus. Mengedit atau menghapus catatan tidak mengoreksi stok secara otomatis.
10. **Selesaikan atau jangan tinggalkan pesanan yang belum dihitung** sebelum logout Kasir, karena pesanan yang belum dihitung tidak tersimpan.

---

# BAGIAN A — DEMONSTRASI OWNER

## 1. Pembukaan

**Tampilan:** Ikon aplikasi Manajemen Kedai Seblak, kemudian layar "Memuat sesi..." dan halaman login "Selamat Datang".

**Narasi:**

Assalamu’alaikum warahmatullahi wabarakatuh.

Pada video ini, kami dari Kelompok 3, Informatika 5B, akan mendemonstrasikan aplikasi Manajemen Kedai Seblak versi 1.0.0, aplikasi Android untuk kedai seblak prasmanan.

Di kedai prasmanan, pelanggan memilih sendiri topping, kuah, dan level pedas. Kasir kemudian memasukkan pilihan tersebut ke aplikasi, harga dihitung otomatis, pembayaran dicatat, dan struk ditampilkan.

Aplikasi ini membantu pengelolaan operasional kedai, mulai dari pengelolaan akun Kasir, pencatatan penjualan, pemantauan stok bahan, pencatatan pengeluaran beserta foto nota, laporan keuangan, hingga prediksi kebutuhan topping.

Demonstrasi akan dilakukan dari dua sisi pengguna, yaitu Owner dan Kasir. Pertama, kita gunakan akun Owner untuk memperlihatkan fitur pengelolaan kedai. Setelah selesai, kita logout dan melanjutkan dengan akun Kasir.

## 2. Halaman Login

**Tampilan:** Halaman "Selamat Datang".

**Aksi:**
1. Tampilkan halaman login "Selamat Datang" beserta foto seblak dan slogannya.
2. Perlihatkan kolom **Email atau Username**.
3. Perlihatkan kolom **Password** dan ikon mata untuk menampilkan atau menyembunyikan password.
4. Perlihatkan tombol **Masuk** dan tombol **Masuk dengan Google**.
5. Perlihatkan tulisan "Sistem mendeteksi hak akses secara otomatis" dan catatan "Akun Kasir didaftarkan oleh Owner."

**Narasi:**

Saat aplikasi dibuka tanpa sesi aktif, pengguna akan melihat halaman Selamat Datang.

Aplikasi menyediakan dua cara masuk. Cara pertama menggunakan Email atau Username dan Password. Cara kedua menggunakan tombol Masuk dengan Google.

Layar login ini dipakai bersama oleh Owner dan Kasir. Tidak ada pilihan peran di layar, karena sistem mengenali hak akses secara otomatis dari akun yang digunakan.

Aplikasi tidak menyediakan pendaftaran mandiri. Akun Owner disiapkan oleh pengelola sistem, sedangkan akun Kasir dibuat oleh Owner melalui menu Manajemen Kasir. Login dengan Google pun hanya berhasil bila email Google tersebut sudah terdaftar.

## 3. Login Owner Menggunakan Email/Username dan Password

**Tampilan:** Halaman login.

**Aksi:**
1. Ketuk kolom Email atau Username, lalu isi email lengkap akun Owner.
2. Ketuk kolom Password, lalu isi password (minimal 6 karakter). Ketuk ikon mata sebentar untuk menunjukkan fungsinya.
3. Ketuk tombol **Masuk**.
4. Tunjukkan tombol berubah menjadi "Memproses..." dan layar "Memuat sesi...".
5. Tunggu sampai Dashboard Owner tampil.

**Narasi:**

Pertama, kita coba login menggunakan Email atau Username dan Password.

Saya mengisi email lengkap akun Owner, lalu password. Ikon mata dapat digunakan untuk melihat password yang diketik.

Setelah itu saya mengetuk Masuk. Tombol berubah menjadi "Memproses..." selagi aplikasi memeriksa akun.

Jika berhasil, aplikasi membaca peran dari akun dan langsung mengarahkan saya ke Owner Portal, yaitu Dashboard Owner. Navigasi bawah Owner berisi lima menu: Dashboard, Kasir, Penjualan, Stok, dan Lainnya.

## 4. Logout Owner Sebelum Login Google

**Tampilan:** Menu Lainnya → Logout (Owner).

**Aksi:**
1. Ketuk **Lainnya** pada navigasi bawah (menu paling kanan). Lembar Menu Lainnya dengan keterangan "Menu pengelolaan Owner" terbuka.
2. Tunjukkan daftar menu: Pengeluaran, Laporan Keuangan, Prediksi AI, dan Profil Saya.
3. Ketuk **Logout (Owner)**, tepat di bawah Profil Saya.
4. Pastikan aplikasi langsung kembali ke halaman "Selamat Datang".

**Narasi:**

Setelah berhasil masuk dengan Email dan Password, saya akan keluar terlebih dahulu untuk mencoba cara login yang kedua.

Saya mengetuk menu Lainnya di ujung kanan navigasi bawah. Pada lembar Menu Lainnya terdapat Pengeluaran, Laporan Keuangan, Prediksi AI, dan Profil Saya. Tombol Logout (Owner) berada tepat di bawah Profil Saya.

Saat saya mengetuk Logout (Owner), aplikasi langsung mengakhiri sesi tanpa meminta konfirmasi tambahan, lalu kembali ke halaman Selamat Datang.

## 5. Login Owner Menggunakan Google

**Tampilan:** Halaman login → Masuk dengan Google.

**Aksi:**
1. Ketuk tombol **Masuk dengan Google**.
2. Tunggu jendela browser "Login dengan Google" dengan tulisan "Pilih akun" terbuka.
3. Ketuk akun Google Owner yang sudah terdaftar.
4. Ikuti permintaan Google bila ada.
5. Tunggu jendela browser menutup sendiri dan layar "Memuat sesi..." tampil.
6. Tunggu sampai Dashboard Owner tampil.

**Narasi:**

Sekarang cara login yang kedua, yaitu menggunakan akun Google.

Saya mengetuk Masuk dengan Google. Jendela browser terbuka dengan judul "Login dengan Google" dan tulisan "Pilih akun". Saya memilih akun Google Owner yang email-nya sudah terdaftar di aplikasi.

Setelah autentikasi selesai, jendela browser menutup sendiri dan aplikasi kembali ke layar "Memuat sesi...". Aplikasi lalu memeriksa profil akun di database. Karena akunnya aktif, saya diarahkan ke Dashboard Owner.

Perlu diketahui, akun Google yang email-nya belum terdaftar tidak dapat masuk. Dengan demikian, kedua cara login Owner sudah diperlihatkan.

## 6. Dashboard Owner

**Tampilan:** Owner Portal · Ringkasan Kesehatan Kedai.

**Aksi:**
1. Tampilkan kartu **Total Omzet**, **Jumlah Transaksi**, **Porsi Terjual**, dan **Pengeluaran**.
2. Gulir ke **Grafik Penjualan** (7 hari terakhir) dan tunjukkan tautan "Lihat laporan".
3. Gulir ke **Topping Terlaris** (peringkat 1 sampai 5).
4. Pada kartu **Prediksi Permintaan Besok**, ketuk satu tombol topping, lalu tunjukkan hasilnya.
5. Gulir ke **Prediksi Penjualan 7 Hari** dan tunjukkan lencana keyakinan pada kartu.
6. Gulir ke **Stok Menipis** dan tunjukkan label Habis atau Menipis serta tautan "Lihat semua".

**Narasi:**

Ini adalah Dashboard Owner. Halaman ini memberi gambaran cepat kondisi kedai dalam satu layar.

Di bagian atas terdapat empat kartu ringkasan, yaitu Total Omzet hari ini, Jumlah Transaksi, Porsi Terjual, dan Pengeluaran. Kartu-kartu ini dapat diketuk untuk membuka rinciannya. Tiga kartu pertama membuka menu Penjualan, sedangkan kartu Pengeluaran membuka menu Pengeluaran.

Di bawahnya ada Grafik Penjualan yang menunjukkan perubahan omzet selama tujuh hari terakhir, lalu Topping Terlaris yang menampilkan lima topping dengan jumlah terjual.

Pada kartu Prediksi Permintaan Besok, Owner dapat memilih satu topping untuk melihat perkiraan kebutuhannya.

Lebih ke bawah ada Prediksi Penjualan 7 Hari. Setiap kartu menampilkan hari dan perkiraan omzetnya, disertai lencana tingkat keyakinan. Semakin rendah keyakinan, semakin besar kemungkinan perkiraan meleset.

Terakhir, ada daftar Stok Menipis yang menampilkan nama bahan, sisa stok, batas minimum, dan label Habis atau Menipis.

Angka pada Dashboard dihitung dari transaksi berstatus Lunas dan catatan pengeluaran.

## 7. Manajemen Kasir

**Tampilan:** Menu Kasir pada navigasi bawah Owner.

### 7.1 Melihat Daftar Akun Kasir

**Aksi:**
1. Ketuk **Kasir** pada navigasi bawah.
2. Pastikan tab **Daftar Akun** aktif (berlatar merah).
3. Tunjukkan kartu ringkasan **Total Kasir**, **Kasir Aktif**, dan **Nonaktif**.
4. Tunjukkan kartu Kasir (nama, email, telepon, kode, dan status).
5. Ketik sesuatu pada kolom "Cari nama, email, atau kode..." untuk menunjukkan pencarian.

**Narasi:**

Pada menu Kasir, Owner mengelola akun Kasir. Satu-satunya cara Kasir mendapatkan akun adalah melalui menu ini.

Halaman Daftar Akun menampilkan jumlah Total Kasir, Kasir Aktif, dan Nonaktif. Setiap kartu Kasir memuat nama, email, nomor telepon, kode, dan status akun.

Untuk mempermudah, Owner dapat mencari akun berdasarkan nama, email, atau kode.

### 7.2 Menambahkan Akun Kasir

**Aksi:**
1. Ketuk tombol merah **+ Tambah**. Jendela "Tambah Kasir Baru" terbuka.
2. Isi **Nama Lengkap**.
3. Isi **Email / Username Login**.
4. Isi **Nomor Telepon**.
5. Isi **Password** (minimal 6 karakter).
6. Isi **Konfirmasi Password** dengan password yang sama.
7. Periksa seluruh isian, lalu ketuk **Simpan Kasir**.
8. Tunjukkan kotak "Berhasil, Akun kasir berhasil ditambahkan", ketuk **OK**.
9. Tunjukkan akun baru pada daftar dan jumlah Total Kasir yang bertambah.

**Narasi:**

Untuk menambah akun Kasir, saya mengetuk tombol Tambah. Jendela Tambah Kasir Baru terbuka.

Saya mengisi nama lengkap, email atau username login yang akan dipakai Kasir untuk masuk, nomor telepon, password minimal enam karakter, dan konfirmasi password.

Setelah semua isian saya periksa, saya mengetuk Simpan Kasir. Aplikasi menampilkan pemberitahuan bahwa akun Kasir berhasil ditambahkan. Akun baru muncul pada daftar, dan jumlah Total Kasir serta Kasir Aktif ikut bertambah.

Email dan password awal kemudian disampaikan kepada Kasir secara langsung.

### 7.3 Mengedit Data Kasir

**Aksi:**
1. Cari akun Kasir yang akan diubah.
2. Ketuk ikon **pensil biru** pada kartu Kasir. Jendela "Edit Data Kasir" terbuka.
3. Ubah **Nama Lengkap** atau **Nomor Telepon**.
4. Tunjukkan bahwa **Email / Username Login** hanya tampil dan tidak dapat diubah.
5. Ketuk **Simpan Perubahan**.
6. Tunjukkan pesan "Data kasir berhasil diperbarui" dan kartu Kasir yang sudah terbarui.

**Narasi:**

Owner juga dapat mengubah informasi Kasir. Saya mengetuk ikon pensil biru pada kartu Kasir.

Pada jendela Edit Data Kasir, yang dapat diubah adalah Nama Lengkap dan Nomor Telepon. Email atau Username Login hanya ditampilkan sebagai informasi dan tidak dapat diubah dari halaman ini.

Setelah perubahan selesai, saya mengetuk Simpan Perubahan. Aplikasi menampilkan pesan bahwa data Kasir berhasil diperbarui.

### 7.4 Mengganti Password Kasir *(singkat)*

**Aksi:**
1. Buka kembali jendela **Edit Data Kasir** dengan mengetuk ikon pensil.
2. Ketuk tombol **Ganti password**.
3. Isi **Password Baru** (minimal 6 karakter) dan **Konfirmasi Password**.
4. Ketuk **Simpan Perubahan** (atau **Batal ganti password** bila tidak jadi).
5. Tunjukkan pesan "Data dan password kasir berhasil diperbarui".

**Narasi:**

Karena aplikasi tidak memiliki tombol Lupa Password, penggantian password Kasir dilakukan oleh Owner.

Pada jendela Edit Data Kasir, saya mengetuk Ganti password, mengisi password baru dan konfirmasinya, lalu menyimpan perubahan. Password baru kemudian disampaikan kepada Kasir.

### 7.5 Menonaktifkan dan Mengaktifkan Kembali Akun *(singkat)*

**Aksi:**
1. Pada kartu Kasir, ketuk ikon **lingkaran dicoret** (kuning).
2. Tunjukkan badge status berubah menjadi **Nonaktif** dan jumlah Nonaktif bertambah.
3. Ketuk ikon yang sama (kini berbentuk **centang**) untuk mengaktifkan kembali.
4. Tunjukkan badge kembali menjadi **Aktif**.

**Narasi:**

Owner dapat menonaktifkan akun Kasir tanpa menghapus datanya. Saya mengetuk ikon lingkaran dicoret berwarna kuning, dan badge status berubah menjadi Nonaktif.

Kasir yang akunnya nonaktif akan ditolak saat login dengan pesan "Akun ini nonaktif. Hubungi owner". Ini berlaku juga untuk login dengan Google.

Untuk mengaktifkan kembali, saya mengetuk ikon yang sama, yang kini berbentuk centang. Status kembali menjadi Aktif.

### 7.6 Menghapus Akun Kasir

**Aksi:**
1. Cari akun khusus demonstrasi.
2. Ketuk ikon **tempat sampah** (merah).
3. Tunjukkan jendela konfirmasi "Hapus akun [nama]?" dan baca keterangannya.
4. Ketuk **Hapus** untuk melanjutkan (akun khusus demonstrasi), atau **Batal** bila tidak jadi.

**Narasi:**

Owner juga dapat menghapus akun Kasir dengan mengetuk ikon tempat sampah merah. Sebelum penghapusan, aplikasi menampilkan jendela konfirmasi yang bertuliskan "Hapus akun" disertai nama Kasir.

Perlu diperhatikan, jika akun sudah memiliki riwayat transaksi atau shift yang perlu dipertahankan, aplikasi tidak menghapus datanya, tetapi menonaktifkan akun tersebut agar tidak bisa login dan riwayat tetap utuh. Jika ragu, lebih aman memilih Nonaktifkan daripada Hapus.

Karena itu saya pastikan dulu akun yang dipilih sudah benar. Pada demonstrasi ini, saya hanya menghapus akun yang memang disiapkan khusus untuk demonstrasi.

### 7.7 Monitoring Shift

**Aksi:**
1. Ketuk tab **Monitoring Shift**.
2. Tunjukkan bagian "Monitoring Shift Laci Kasir": nama Kasir, Status Shift, Modal Awal, Omzet Sementara, dan Total Transaksi.
3. Ketuk tab **Daftar Akun** untuk kembali.

**Narasi:**

Selain Daftar Akun, terdapat tab Monitoring Shift yang menampilkan ringkasan shift laci Kasir, yaitu Status Shift, Modal Awal, Omzet Sementara, dan Total Transaksi.

Pada versi 1.0.0, data di tab ini masih berupa data contoh yang tertulis tetap di kode, bukan data shift yang nyata. Karena itu tab ini hanya berfungsi sebagai gambaran tampilan, bukan sebagai laporan. Untuk data nyata, Owner menggunakan menu Penjualan dan Laporan Keuangan.

Saya kembali ke tab Daftar Akun.

## 8. Penjualan

**Tampilan:** Menu Penjualan → halaman "Laporan Penjualan".

**Aksi:**
1. Ketuk **Penjualan** pada navigasi bawah.
2. Tunjukkan pilihan periode **Harian**, **Mingguan**, dan **Bulanan**, lalu pilih salah satu.
3. Ketuk tombol tanggal di bawah pilihan periode untuk menunjukkan pemilihan hari, minggu, atau bulan.
4. Tunjukkan kartu **Total Penjualan**, **Jumlah Transaksi**, **Porsi Terjual**, dan **Topping Terjual**.
5. Gulir ke **Grafik Penjualan** dan tunjukkan nilai **Total periode**.
6. Gulir ke **Topping Terlaris**.
7. Gulir ke **Detail Transaksi** dan tunjukkan kode transaksi, tanggal dan jam, nama Kasir, serta nominal.

**Narasi:**

Berikutnya, menu Penjualan. Halaman ini digunakan untuk melihat hasil penjualan berdasarkan periode Harian, Mingguan, atau Bulanan. Tampilan halamannya sama untuk ketiga periode, yang berbeda hanya data yang ditampilkan. Owner dapat memilih hari, rentang minggu, atau bulan melalui tombol tanggal.

Kartu ringkasan menampilkan Total Penjualan, Jumlah Transaksi, Porsi Terjual, dan Topping Terjual. Satu transaksi checkout yang lunas dihitung sebagai satu porsi, sehingga Porsi Terjual bisa lebih kecil daripada Topping Terjual.

Grafik Penjualan menyesuaikan periode. Pada periode Harian, grafik menampilkan omzet per rentang jam. Pada periode Mingguan, omzet per hari. Pada periode Bulanan, omzet per minggu.

Di bawahnya ada Topping Terlaris dan Detail Transaksi yang menampilkan kode transaksi, waktu, nama Kasir, dan nominalnya.

Data yang dihitung pada laporan ini adalah transaksi dengan status Lunas.

## 9. Stok Bahan

**Tampilan:** Menu Stok → halaman "Stok Bahan".

### 9.1 Daftar Stok

**Aksi:**
1. Ketuk **Stok** pada navigasi bawah.
2. Pastikan tab **Daftar Stok** aktif.
3. Ketuk kartu **Topping**, lalu kartu **Bumbu**.
4. Tunjukkan kartu ringkasan **Total Bahan**, **Menipis**, dan **Habis**.
5. Gulir daftar bahan: nama, jumlah stok, batas minimum (Min), dan status.
6. Ketik nama bahan pada kolom pencarian.
7. Ketuk **Filter Status**, lalu tunjukkan chip **Semua**, **Aman**, **Menipis**, dan **Habis**.

**Narasi:**

Selanjutnya menu Stok, yang digunakan untuk memantau persediaan bahan.

Bahan dikelompokkan menjadi dua jenis, yaitu Topping dan Bumbu. Owner dapat melihat total bahan, jumlah bahan yang menipis, dan yang habis, serta jumlah stok dan batas minimum setiap bahan.

Daftar dapat dicari berdasarkan nama bahan atau supplier, dan disaring dengan Filter Status: Semua, Aman, Menipis, atau Habis. Angka pada setiap chip menunjukkan jumlah bahan pada status tersebut.

### 9.2 Mengedit Detail Stok Bahan

**Aksi:**
1. Ketuk salah satu baris bahan. Jendela **Edit Detail Stok Bahan** terbuka.
2. Tunjukkan foto, **Nama Bahan**, dan **Stok Tersedia**.
3. Tunjukkan isian **Harga Jual per pcs**, **Stok Minimum**, **Isi per Pack / Kg**, dan **Stok yang Dialokasikan ke Kasir**.
4. Tunjukkan kotak ringkasan **Stok total**, **Stok kasir**, dan **Stok cadangan**.
5. Ketuk **Batal** (atau **Simpan Perubahan** bila ingin menyimpan).

**Narasi:**

Dengan mengetuk salah satu bahan, Owner membuka jendela Edit Detail Stok Bahan.

Di sini Owner dapat mengubah harga jual per pcs, stok minimum yang menentukan kapan bahan ditandai Menipis, isi per pack atau kilogram, serta jumlah stok yang dialokasikan ke Kasir. Kotak ringkasan di bawah menampilkan stok total, stok kasir, dan stok cadangan.

Saya menutup jendela ini dengan Batal karena tidak ada perubahan yang perlu disimpan.

### 9.3 Riwayat Stok

**Aksi:**
1. Ketuk tab **Riwayat**.
2. Pilih **Topping** atau **Bumbu**.
3. Tunjukkan judul **Riwayat Perubahan Stok** dan jumlah riwayat.
4. Tunjukkan catatan dengan jenis aktivitas **Stok Masuk**, **Penjualan**, **Stok Keluar**, dan **Penyesuaian Stok**.

**Narasi:**

Pada tab Riwayat, Owner dapat melihat setiap perubahan persediaan. Setiap catatan menampilkan nama bahan, tanggal dan jam, jenis aktivitas, jumlah perubahan, dan catatan.

Jenis aktivitasnya adalah Stok Masuk saat pembelian bahan dicatat, Penjualan saat stok berkurang karena transaksi, Stok Keluar, dan Penyesuaian Stok. Tanda plus berarti stok bertambah, dan tanda minus berarti stok berkurang.

Bila jumlah stok terlihat tidak sesuai, Riwayat inilah yang pertama kali diperiksa.

## 10. Pengeluaran

**Tampilan:** Menu Lainnya → Pengeluaran ("Modal Belanja Bahan Baku").

### 10.1 Melihat Ringkasan Pengeluaran

**Aksi:**
1. Ketuk **Lainnya**, lalu pilih **Pengeluaran**.
2. Tunjukkan tab **Harian**, **Mingguan**, **Bulanan**, dan **Tahunan**.
3. Pastikan tab **Harian** aktif.
4. Tunjukkan kartu **Total Pengeluaran**, **Pengeluaran Terbesar**, tombol **+ Catat Pengeluaran**, dan daftar catatan.

**Narasi:**

Menu Pengeluaran digunakan untuk mencatat pembelian bahan dari supplier dan memantau belanja kedai.

Terdapat empat tab, yaitu Harian, Mingguan, Bulanan, dan Tahunan. Tab Harian dipakai untuk mencatat dan mengelola catatan pada tanggal yang dipilih, sedangkan tiga tab lainnya dipakai untuk melihat rekap.

Saya menggunakan tab Harian untuk memperlihatkan pencatatan pembelian bahan.

### 10.2 Mencatat Pembelian Bahan

**Aksi:**
1. Ketuk **+ Catat Pengeluaran**. Formulir "Catat Pengeluaran" terbuka.
2. Isi **Tanggal Pembelian**.
3. Isi **Jam (WIB)** dengan format HH:MM, misalnya 21:24.
4. Isi **Nama Bahan** (sama persis dengan nama di Stok Bahan).
5. Pilih **Kategori**: Bumbu atau Topping. Bila Topping, pilih subkategori (misalnya Kerupuk & Makaroni, Seafood & Olahan, Daging & Jeroan, Mie & Bihun, Telur & Tahu, atau Sayur & Jamur).
6. Isi **Jumlah**.
7. Isi **Satuan**, misalnya kg atau pack.
8. Isi **Supplier**.
9. Isi **Total Pembelian**.
10. Pada **Dokumentasi Pembelian**, ketuk **Upload Foto** di kotak **Foto Item**, lalu pilih foto bahan dari galeri.
11. Ketuk **Upload Foto** di kotak **Foto Nota**, lalu pilih foto nota.
12. Periksa seluruh data, lalu ketuk **Catat Pengeluaran**.
13. Tunjukkan catatan baru pada daftar, serta Total Pengeluaran yang ikut bertambah.

**Narasi:**

Untuk mencatat pembelian bahan, saya mengetuk tombol Catat Pengeluaran.

Saya mengisi tanggal pembelian, jam dalam format jam dan menit, nama bahan, kategori beserta subkategorinya bila bahan termasuk Topping, jumlah, satuan, supplier, dan total pembelian.

Ada dua hal penting. Pertama, nama bahan harus sama persis dengan nama di daftar Stok Bahan, kalau tidak pencatatan ditolak. Kedua, satuan harus sama dengan satuan stok atau pasangan yang dapat dikonversi, yaitu gram dan kilogram, serta ml dan liter.

Selanjutnya saya mengunggah Foto Item dan Foto Nota sebagai dokumentasi pembelian. Ukuran setiap foto maksimal 5 MB, dan aplikasi akan meminta izin akses galeri pada pemakaian pertama.

Setelah seluruh data saya periksa, saya mengetuk Catat Pengeluaran. Formulir menutup, catatan muncul pada daftar, Total Pengeluaran ikut diperbarui, dan stok bahan bertambah sesuai jumlah yang dibeli.

### 10.3 Melihat Detail Catatan

**Aksi:**
1. Pada kartu catatan, ketuk tombol **Lihat**. Jendela "Detail Pengeluaran" terbuka.
2. Tunjukkan tanggal, jam, keterangan, kategori, jumlah, supplier, dan total pembelian.
3. Tunjukkan **Foto Item** dan **Foto Struk / Nota**.
4. Ketuk **Tutup**.

**Narasi:**

Owner dapat membuka detail setiap catatan dengan tombol Lihat. Jendela Detail Pengeluaran menampilkan keterangan pembelian beserta Foto Item dan Foto Struk atau Nota yang sudah diunggah.

Setelah selesai, saya mengetuk Tutup.

### 10.4 Mengedit Catatan Pengeluaran

**Aksi:**
1. Cari catatan khusus demonstrasi. Bila bukan catatan hari ini, pilih tanggalnya lewat tombol tanggal.
2. Ketuk tombol **Edit** (biru). Jendela "Edit Pengeluaran" terbuka.
3. Ubah salah satu isian.
4. Bila perlu, ketuk **Ganti Foto** pada Foto Item atau Foto Nota.
5. Ketuk **Simpan Perubahan**.
6. Tunjukkan catatan yang sudah diperbarui.

**Narasi:**

Jika ada kesalahan pencatatan, Owner dapat mengubahnya. Saya memilih catatan, lalu mengetuk tombol Edit berwarna biru.

Saya memperbaiki isian yang diperlukan, dan bila dibutuhkan mengganti foto dengan tombol Ganti Foto. Setelah itu saya mengetuk Simpan Perubahan.

### 10.5 Menghapus Catatan Pengeluaran

**Aksi:**
1. Cari catatan khusus demonstrasi.
2. Ketuk tombol **Hapus** (merah). Jendela "Hapus Pengeluaran?" terbuka.
3. Tunjukkan ringkasan catatan dan keterangan "Data yang dihapus akan otomatis memperbarui total pengeluaran."
4. Ketuk **Hapus** untuk melanjutkan, atau **Batal** bila tidak jadi.

**Narasi:**

Owner juga dapat menghapus catatan pengeluaran. Saya mengetuk tombol Hapus berwarna merah, lalu aplikasi menampilkan jendela konfirmasi berisi ringkasan catatan. Data yang dihapus akan otomatis memperbarui total pengeluaran.

Perlu diperhatikan, mengedit atau menghapus catatan pengeluaran hanya memperbarui catatan pengeluaran dan tidak mengoreksi stok secara otomatis. Karena itu nama bahan, jumlah, dan satuan sebaiknya diperiksa dengan teliti sebelum dicatat.

### 10.6 Rekap Mingguan, Bulanan, dan Tahunan *(singkat)*

**Aksi:**
1. Ketuk tab **Mingguan**, pilih minggu melalui tombol tanggal, lalu ketuk salah satu baris tanggal untuk membuka **Rincian Pengeluaran**.
2. Geser tabel ke samping untuk menunjukkan kolom **Jumlah** dan **Total**, lalu tunjukkan baris **TOTAL PENGELUARAN**.
3. Ketuk **Tutup Rincian**.
4. Tunjukkan sekilas tab **Bulanan** dan tab **Tahunan** (gunakan panah kiri atau kanan untuk berpindah tahun).

**Narasi:**

Untuk melihat rekap, Owner dapat berpindah ke tab Mingguan, Bulanan, atau Tahunan. Setiap tab menampilkan Total Pengeluaran dan Pengeluaran Terbesar pada periode terpilih, serta daftar rekap per tanggal.

Dengan mengetuk salah satu tanggal, Owner membuka Rincian Pengeluaran yang berisi daftar bahan, jumlah, dan total setiap item, ditutup dengan baris total pengeluaran. Tabel ini hanya untuk dibaca.

## 11. Laporan Keuangan

**Tampilan:** Menu Lainnya → Laporan Keuangan.

**Aksi:**
1. Ketuk **Lainnya**, lalu pilih **Laporan Keuangan**.
2. Tunjukkan periode **Harian**, **Bulanan**, dan **Tahunan**, lalu pilih pemilih tanggal, bulan, atau tahun.
3. Tunjukkan bagian **Ringkasan Keuangan**: **Total Omzet** (hijau), **Total Pengeluaran** (merah), dan **Laba Bersih** (kartu gelap).
4. Gulir ke **Top 3 Pengeluaran Terbesar**.
5. Ketuk **Detail Pemasukan**, tunjukkan tabel Detail Transaksi Kasir (nomor, waktu, nama Kasir, total, metode pembayaran) dan Total Jumlah Transaksi, lalu ketuk **Kembali**.
6. Ketuk **Detail Pengeluaran**, tunjukkan tabel (nomor, waktu, keterangan, supplier, jumlah, nominal) dan Total Pengeluaran, lalu ketuk **Kembali**.
7. Ketuk **Cetak Laporan**. Layar "Pratinjau Laporan" tampil.
8. Tunjukkan tombol **Cetak** dan **Bagikan PDF**, lalu ketuk **Kembali**.

**Narasi:**

Berikutnya, menu Laporan Keuangan. Menu ini membandingkan omzet dan pengeluaran pada periode Harian, Bulanan, atau Tahunan. Tampilannya sama untuk ketiga periode, hanya datanya yang berbeda.

Ringkasan Keuangan menampilkan Total Omzet, Total Pengeluaran, dan Laba Bersih. Laba Bersih dihitung dari omzet dikurangi pengeluaran pada periode terpilih. Jika pengeluaran lebih besar daripada omzet, Laba Bersih tampil negatif dengan tanda minus. Itu kondisi normal, bukan kesalahan.

Di bawahnya ada Top 3 Pengeluaran Terbesar, yaitu tiga pembelian dengan nominal tertinggi pada periode itu.

Tombol Detail Pemasukan membuka tabel transaksi Kasir beserta metode pembayarannya. Tombol Detail Pengeluaran membuka tabel pembelian atau restok beserta supplier dan nominalnya. Data pada kedua rincian ini otomatis mengikuti periode yang dipilih.

Terakhir, tombol Cetak Laporan membuka Pratinjau Laporan. Dari sini Owner dapat mencetak laporan atau mengetuk Bagikan PDF untuk menyimpan atau membagikan laporan dalam bentuk file PDF.

## 12. Prediksi AI

**Tampilan:** Menu Lainnya → Prediksi AI → halaman "Prediksi Permintaan Topping".

**Aksi:**
1. Ketuk **Lainnya**, lalu pilih **Prediksi AI**.
2. Pada kartu **Prediksi Permintaan Besok**, geser deretan tombol topping.
3. Ketuk satu topping yang memiliki penjualan dalam tujuh hari terakhir (misalnya Bakso Ikan).
4. Tunggu tulisan "Menghitung prediksi..." selesai.
5. Tunjukkan angka "N porsi", kotak **Baseline MA7**, kotak **Selisih model (MAE)**, dan **Saran stok besok**.
6. Tunjukkan label "Estimasi sementara, MA7" bila tampil.
7. Ketuk **Cara hitung** bila tersedia, lalu tutup.
8. Ketuk **Hitung ulang**.

**Narasi:**

Selanjutnya, fitur Prediksi AI. Fitur ini membantu Owner memperkirakan berapa porsi sebuah topping yang akan terpakai besok, sehingga stok dapat disiapkan.

Saya memilih salah satu topping, lalu aplikasi menghitung prediksinya langsung di HP berdasarkan transaksi lunas selama empat belas hari terakhir. Hasilnya berupa angka porsi, Baseline MA7 yang merupakan rata-rata penjualan tujuh hari, Selisih model atau MAE, serta Saran stok besok sebagai acuan belanja. Tombol Cara hitung menjelaskan perhitungannya.

Jika data transaksi belum mencapai empat belas hari, aplikasi menampilkan Estimasi sementara berbasis MA7. Jika topping tidak terjual dalam tujuh hari terakhir, aplikasi menampilkan keterangan bahwa belum ada penjualan topping tersebut. Itu bukan error.

Model prediksi dilatih menggunakan data sintetis, sehingga nilai selisih modelnya berlaku pada data buatan. Oleh karena itu, hasil prediksi dipakai sebagai bantuan perencanaan, bukan jaminan jumlah penjualan.

## 13. Profil Saya dan Logout Owner

**Tampilan:** Menu Lainnya → Profil Saya.

**Aksi:**
1. Ketuk **Lainnya**, lalu pilih **Profil Saya**.
2. Tunjukkan kartu "Informasi Akun": nama pengguna, email, dan hak akses **Owner**.
3. Kembali ke menu **Lainnya**.
4. Ketuk **Logout (Owner)**.
5. Tunjukkan halaman "Selamat Datang".

**Narasi:**

Sebelum beralih ke Kasir, saya memeriksa akun yang sedang digunakan melalui Profil Saya. Pada kartu Informasi Akun terlihat nama pengguna, email, dan hak akses, yang dalam hal ini adalah Owner.

Setelah itu saya kembali ke menu Lainnya dan mengetuk Logout (Owner). Aplikasi langsung keluar dan kembali ke halaman Selamat Datang.

Dengan demikian, demonstrasi fitur Owner selesai. Selanjutnya kita lanjutkan dengan akun Kasir.

---

# BAGIAN B — DEMONSTRASI KASIR

Navigasi bawah Kasir berisi lima menu: **Kasir, Pesanan, Riwayat, Laporan, dan Lainnya**.

## 14. Login Kasir Menggunakan Email/Username dan Password

**Tampilan:** Halaman "Selamat Datang".

**Aksi:**
1. Isi email lengkap akun Kasir yang dibuat Owner.
2. Isi Password.
3. Ketuk **Masuk**.
4. Tunggu layar "Memuat sesi..." selesai dan layar Kasir (Point of Sale) tampil.

**Narasi:**

Sekarang kita masuk menggunakan akun Kasir.

Seperti Owner, Kasir juga memiliki dua cara login, yaitu Email atau Username dan Password, serta akun Google. Kita coba yang pertama.

Saya memasukkan email lengkap akun Kasir yang dibuat oleh Owner beserta passwordnya, lalu mengetuk Masuk. Aplikasi membaca peran akun secara otomatis dan mengarahkan saya ke tampilan Kasir, bukan Dashboard Owner.

## 15. Logout Kasir Sebelum Login Google

**Tampilan:** Menu Lainnya → Logout (Kasir).

**Aksi:**
1. Ketuk **Lainnya** pada navigasi bawah. Lembar Menu Lainnya dengan keterangan "Menu akun Kasir" terbuka.
2. Tunjukkan **Profil Saya** dan **Logout (Kasir)** tepat di bawahnya (dipisahkan garis tipis).
3. Ketuk **Logout (Kasir)**.
4. Pastikan aplikasi langsung kembali ke halaman "Selamat Datang".

**Narasi:**

Sebelum mencoba login dengan Google, saya keluar terlebih dahulu.

Saya mengetuk menu Lainnya. Lembar Menu Lainnya untuk Kasir menampilkan Profil Saya dan tombol Logout (Kasir) tepat di bawahnya. Setelah saya mengetuk Logout (Kasir), aplikasi langsung keluar tanpa konfirmasi tambahan dan kembali ke halaman Selamat Datang.

Perlu diingat, pesanan yang belum dihitung di layar Kasir tidak tersimpan. Jadi, pesanan yang sedang berjalan sebaiknya diselesaikan lebih dulu sebelum logout.

## 16. Login Kasir Menggunakan Google

**Tampilan:** Halaman login → Masuk dengan Google.

**Aksi:**
1. Ketuk **Masuk dengan Google**.
2. Tunggu jendela browser "Login dengan Google" terbuka.
3. Ketuk akun Google yang email-nya sudah didaftarkan Owner sebagai akun Kasir.
4. Selesaikan autentikasi.
5. Tunggu jendela browser menutup dan layar Kasir tampil.

**Narasi:**

Sekarang login Kasir menggunakan akun Google.

Saya mengetuk Masuk dengan Google, lalu memilih akun Google yang email-nya sudah didaftarkan Owner sebagai akun Kasir. Setelah autentikasi selesai, aplikasi memeriksa profil akun, lalu mengarahkan saya ke tampilan Kasir.

Jika email Google belum didaftarkan Owner, atau akunnya dinonaktifkan, login akan ditolak. Dengan begitu, kedua cara login Kasir sudah diperlihatkan.

## 17. Logout Setelah Login Google dan Login Kembali

**Tampilan:** Menu Lainnya → Logout (Kasir).

**Aksi:**
1. Ketuk **Lainnya**, lalu **Logout (Kasir)**.
2. Setelah kembali ke halaman "Selamat Datang", login kembali dengan Email dan Password Kasir.
3. Tunggu layar Kasir tampil.

**Narasi:**

Setelah kedua cara login Kasir dicoba, saya logout kembali melalui menu Lainnya, lalu login lagi menggunakan Email dan Password untuk melanjutkan demonstrasi fitur Kasir.

## 18. Membuat Pesanan di Layar Kasir

**Tampilan:** Layar Kasir (menu **Kasir**, paling kiri pada navigasi bawah).

**Narasi:**

Sekarang kita masuk ke fitur utama Kasir, yaitu mencatat pesanan pelanggan.

Saat layar dibuka, tulisan "Memuat menu dari database..." tampil sebentar karena daftar topping beserta harganya diambil dari server. Layar Kasir disusun dari atas ke bawah dengan urutan: Level Kepedasan, Pilihan Kuah, lalu Pilih Topping. Kita ikuti urutan tersebut.

### 18.1 Memilih Level Kepedasan

**Aksi:**
1. Tunjukkan kartu **Level Kepedasan**.
2. Geser kartu ke samping untuk melihat level berikutnya.
3. Ketuk salah satu level.

**Narasi:**

Pertama, saya menanyakan tingkat pedas yang diinginkan pelanggan. Level 0 berarti Tidak Pedas, level 1 Sedikit Pedas, level 2 Pedas, dan seterusnya. Kartu dapat digeser ke samping untuk melihat level berikutnya.

Level yang terpilih ditandai dengan bingkai dan warna merah.

### 18.2 Memilih Kuah

**Aksi:** Ketuk salah satu kuah pada kartu **Pilihan Kuah**.

**Narasi:**

Kedua, saya memilih kuah sesuai permintaan pelanggan. Pilihannya adalah Original, Tom Yam, Mentai, Suki, dan Kari. Kuah yang terpilih berlatar merah.

Level pedas dan kuah berlaku untuk seluruh pesanan satu pelanggan, bukan per topping.

### 18.3 Memilih Topping

**Aksi:**
1. Ketuk kategori topping: **Semua**, **Seafood**, **Sayuran**, **Mie**, **Kerupuk**, **Olahan Protein**, dan seterusnya (geser ke samping untuk kategori lain).
2. Ketuk kartu topping atau tombol **+** pada kartu untuk menambah satu porsi.
3. Ketuk **+** lagi untuk menambah jumlah, atau **−** untuk mengurangi.
4. Ganti kategori, lalu pilih topping lain.
5. Tunjukkan bilah di bagian bawah layar: jumlah item, tipe pesanan, dan total harga sementara.

**Narasi:**

Ketiga, saya memilih topping. Topping dikelompokkan dalam kategori seperti Semua, Seafood, Sayuran, Mie, Kerupuk, dan Olahan Protein untuk mempermudah pencarian. Setiap kartu menampilkan foto, nama, satuan, dan harga topping.

Satu ketukan menambah satu porsi. Jika pelanggan meminta lebih dari satu porsi, saya mengetuk tombol plus lagi, dan tombol minus untuk mengurangi. Kartu yang dipilih berbingkai merah dan menampilkan lencana jumlah.

Bilah di bagian bawah layar menampilkan jumlah item dan total harga sementara, yang berubah setiap kali topping ditambah.

### 18.4 Memeriksa Pesanan dan Menghitung Total

**Aksi:**
1. Ketuk tombol merah **Lihat Pesanan (N)**. Panel **Pesanan Saat Ini** terbuka.
2. Pilih **Tipe Pesanan**: **Dine In** atau **Bungkus (Takeaway)**.
3. Periksa tabel pesanan (No, Item, Jumlah, Harga).
4. Ubah jumlah dengan **−** atau **+**, dan tunjukkan tombol **Hapus** untuk membuang item.
5. Tunjukkan kotak ringkas **Kuah** dan **Level Pedas**.
6. Isi **Catatan (opsional)**, misalnya "tambah bawang".
7. Tunjukkan tombol **Reset** di kanan atas panel (tanpa mengetuknya).
8. Ketuk **Hitung Total Rp [jumlah]**.

**Narasi:**

Setelah semua pilihan masuk, saya mengetuk Lihat Pesanan. Panel Pesanan Saat Ini terbuka.

Pada Tipe Pesanan, saya memilih Dine In bila pelanggan makan di tempat, atau Bungkus atau Takeaway bila dibawa pulang. Tipe yang dipilih akan tercatat di struk.

Saya memeriksa tabel pesanan yang berisi nomor, item, jumlah, dan harga. Jika jumlah perlu diubah, saya memakai tombol minus atau plus, dan item yang tidak jadi dipesan dapat dibuang dengan tombol Hapus. Di bawah tabel terdapat ringkasan kuah dan level pedas untuk memastikan semuanya sesuai.

Kolom Catatan bersifat opsional dan dipakai bila pelanggan punya permintaan khusus. Bila ingin mengosongkan seluruh pesanan, tersedia tombol Reset di kanan atas panel.

Pemeriksaan ini penting, sebab setelah pembayaran dikonfirmasi, pesanan tidak dapat diubah dari akun Kasir.

Setelah semuanya benar, saya mengetuk Hitung Total. Angkanya sama dengan jumlah harga setiap item dikali jumlah porsinya.

## 19. Pembayaran dan Struk

**Tampilan:** Layar "Pembayaran Pesanan".

**Narasi:**

Setelah Hitung Total, layar Pembayaran Pesanan terbuka. Layar ini menampilkan Total Tagihan dan Rincian Topping Terpilih. Aplikasi menyediakan tiga metode pembayaran, yaitu Tunai, QRIS, dan E-Wallet.

Saat pembayaran dikonfirmasi, penyimpanan transaksi dan pengurangan stok bahan berjalan sekaligus di server.

Saya akan memperlihatkan ketiga metode menggunakan pesanan yang berbeda.

### 19.1 Pembayaran Menggunakan Tunai

**Aksi:**
1. Periksa **TOTAL TAGIHAN** dan **Rincian Topping Terpilih**.
2. Ketuk metode **Tunai**.
3. Masukkan uang yang diterima memakai tombol angka (tunjukkan tombol **00** dan **DEL**).
4. Tunjukkan tombol cepat **Uang Pas**, **20k**, **50k**, dan **100k**.
5. Tunjukkan kotak merah **Kekurangan Uang** saat nominal belum cukup.
6. Tambah nominal sampai kotak hijau **Uang Kembalian** tampil.
7. Ketuk **Konfirmasi Bayar Rp [jumlah]**.
8. Tunjukkan jendela **Struk Transaksi Pembayaran** dengan stempel **LUNAS**.
9. Tunjukkan No. Transaksi, Tanggal & Jam, item, TOTAL TAGIHAN, metode bayar, jumlah bayar, dan uang kembalian.
10. Tunjukkan tombol **Cetak** dan **Pesanan Baru**.

**Narasi:**

Pertama, pembayaran Tunai. Saya menyebutkan total tagihan kepada pelanggan, lalu memilih metode Tunai.

Uang yang diterima dimasukkan lewat tombol angka. Tombol 00 mempercepat angka ribuan dan DEL menghapus angka terakhir. Tersedia juga tombol cepat Uang Pas, 20k, 50k, dan 100k.

Selama uang belum cukup, aplikasi menampilkan kotak merah Kekurangan Uang. Begitu nominal mencukupi, kotaknya berubah hijau dan menampilkan Uang Kembalian yang harus dikembalikan kepada pelanggan.

Setelah memastikan nominalnya benar, saya mengetuk Konfirmasi Bayar. Aplikasi memproses transaksi, lalu menampilkan Struk Transaksi Pembayaran dengan stempel LUNAS.

Struk memuat nomor transaksi, tanggal dan jam, rincian item, total tagihan, metode bayar, jumlah bayar, dan uang kembalian. Struk dapat dicetak dengan tombol Cetak. Tombol Pesanan Baru mengembalikan saya ke daftar topping dengan keranjang kosong untuk melayani pelanggan berikutnya.

Transaksi yang baru dibayar berstatus Menunggu, dan akan muncul di Pesanan Aktif serta Riwayat Transaksi.

### 19.2 Pembayaran Menggunakan QRIS

**Aksi:**
1. Ketuk **Pesanan Baru**.
2. Pilih level kepedasan, kuah, dan topping.
3. Periksa pesanan, lalu ketuk **Hitung Total**.
4. Ketuk metode **QRIS**.
5. Tunjukkan layar "Simulasi Pembayaran QRIS" dengan kode contoh.
6. Tunjukkan kotak kuning "Konfirmasi Pembayaran Digital (Demo)".
7. Ketuk tombol konfirmasi bayar di bagian bawah.
8. Tunjukkan struk LUNAS dan tulisan mode simulasi.

**Narasi:**

Selanjutnya, metode QRIS. Saya membuat pesanan baru, memeriksanya, menekan Hitung Total, lalu memilih QRIS.

Aplikasi menampilkan layar Simulasi Pembayaran QRIS dengan kode contoh dan kotak kuning Konfirmasi Pembayaran Digital berlabel Demo. Kotak ini mengingatkan bahwa alur ini masih simulasi.

Saya mengetuk tombol konfirmasi bayar. Alurnya sama dengan Tunai, tetapi tanpa input uang. Struk LUNAS tampil dan layar menuliskan bahwa ini mode simulasi.

Pada versi 1.0.0, pembayaran QRIS belum terhubung dengan penyedia layanan pembayaran. Yang tercatat nyata hanyalah metode bayar pada transaksi.

### 19.3 Pembayaran Menggunakan E-Wallet

**Aksi:**
1. Ketuk **Pesanan Baru**.
2. Pilih level kepedasan, kuah, dan topping.
3. Periksa pesanan, lalu ketuk **Hitung Total**.
4. Ketuk metode **E-Wallet**.
5. Ketuk salah satu layanan: **GoPay**, **OVO**, **DANA**, atau **ShopeePay**.
6. Tunjukkan kotak "Konfirmasi Pembayaran Digital (Demo)".
7. Ketuk tombol konfirmasi bayar.
8. Tunjukkan struk LUNAS.

**Narasi:**

Terakhir, metode E-Wallet. Dengan cara yang sama, saya membuat pesanan baru, menekan Hitung Total, lalu memilih E-Wallet.

Aplikasi menyediakan empat pilihan layanan, yaitu GoPay, OVO, DANA, dan ShopeePay. Saya memilih salah satunya, lalu mengonfirmasi pembayaran. Struk LUNAS pun tampil.

Seperti QRIS, pembayaran E-Wallet pada versi 1.0.0 masih berupa simulasi dan belum terhubung dengan penyedia pembayaran.

Setelah itu saya mengetuk Pesanan Baru.

## 20. Pesanan Aktif

**Tampilan:** Menu **Pesanan** → halaman "Pesanan Aktif".

**Aksi:**
1. Ketuk **Pesanan** pada navigasi bawah.
2. Tunjukkan tab **Semua**, **Diproses**, dan **Selesai**.
3. Tunjukkan satu kartu pesanan: nomor transaksi, waktu, tipe pesanan, daftar item, total, dan badge status di kanan atas.

**Narasi:**

Menu Pesanan atau Pesanan Aktif dipakai untuk memantau pesanan yang sudah dibayar dan memajukan statusnya sesuai kemajuan di dapur atau meja saji.

Tersedia tab Semua, Diproses, dan Selesai untuk menyaring daftar. Setiap kartu pesanan menampilkan nomor transaksi, waktu, tipe pesanan, daftar item, dan total.

### 20.1 Mengubah Status Pesanan

**Aksi:**
1. Pilih tab **Semua**, lalu cari pesanan berstatus **Menunggu**.
2. Ketuk **badge status** satu kali, lalu tunjukkan perubahan menjadi **Diproses** dan perubahan warna badge.
3. Tunjukkan pesanan berpindah ke tab **Diproses**.
4. Bila sesuai kondisi, ketuk badge sekali lagi untuk menjadi **Selesai**, lalu tunjukkan di tab **Selesai**.

**Narasi:**

Untuk memajukan status, saya mengetuk badge status di kanan atas kartu pesanan. Status bergerak satu langkah setiap ketukan, yaitu dari Menunggu ke Diproses, lalu ke Selesai. Warna badge berubah dan pesanan berpindah ke tab yang sesuai.

Perlu diperhatikan, status hanya bergerak maju. Versi 1.0.0 tidak menyediakan tombol mundur, dan status Selesai tidak bisa dimajukan lagi. Karena itu, badge diketuk satu kali saja, lalu hasilnya dilihat sebelum mengetuk lagi. Jika status terlanjur maju, Kasir perlu mencatat nomor transaksinya dan memberi tahu Owner.

### 20.2 Melihat Ringkasan Pesanan

**Aksi:**
1. Ketuk ikon struk pada bagian bawah daftar.
2. Tunjukkan **Total Pesanan**, **Menunggu**, **Sedang Diproses**, **Selesai**, dan **Total Nilai Pesanan**.
3. Ketuk **Tutup Ringkasan**.

**Narasi:**

Pada bagian bawah halaman, ikon struk membuka Ringkasan Pesanan. Ringkasan ini menampilkan Total Pesanan, jumlah pesanan yang Menunggu, Sedang Diproses, dan Selesai, serta Total Nilai Pesanan.

Setelah selesai, saya mengetuk Tutup Ringkasan.

## 21. Riwayat Transaksi

**Tampilan:** Menu **Riwayat** → halaman "Riwayat Transaksi".

**Aksi:**
1. Ketuk **Riwayat** pada navigasi bawah.
2. Tunjukkan tiga kartu ringkasan: **Total Transaksi**, **Tunai**, dan **Non Tunai**.

**Narasi:**

Menu Riwayat Transaksi menampilkan seluruh transaksi yang sudah tercatat.

Di bagian atas ada tiga kartu ringkasan. Total Transaksi menunjukkan seluruh transaksi. Tunai menunjukkan transaksi yang dibayar tunai. Non Tunai menunjukkan transaksi yang dibayar dengan QRIS atau E-Wallet.

### 21.1 Menyaring Berdasarkan Metode Pembayaran

**Aksi:**
1. Tunjukkan tab **Semua** (aktif saat halaman pertama dibuka).
2. Ketuk tab **Tunai**.
3. Ketuk tab **Non Tunai**.
4. Tunjukkan isi kartu transaksi dan nomor halaman atau tanda panah di bawah daftar.

**Narasi:**

Tab Semua menampilkan seluruh transaksi, tab Tunai hanya transaksi tunai, dan tab Non Tunai hanya transaksi dengan QRIS atau E-Wallet. Tab yang aktif berlatar merah dan daftar langsung menyesuaikan.

Setiap kartu menampilkan nomor transaksi, jam dan tipe pesanan, total harga, serta metode pembayaran. Bila transaksi banyak, nomor halaman atau tanda panah di bawah daftar dipakai untuk berpindah halaman.

### 21.2 Menyaring Berdasarkan Tanggal

**Aksi:**
1. Ketuk tombol merah **Filter**. Jendela "Filter Riwayat Transaksi" terbuka.
2. Tunjukkan pilihan **Hari Ini (Harian)**, **Kemarin**, dan **Semua Riwayat Tanggal**.
3. Pilih salah satu, lalu tunjukkan daftar dan kartu ringkasan yang menyesuaikan.
4. Pilih kembali **Semua Riwayat Tanggal**.

**Narasi:**

Transaksi juga dapat disaring berdasarkan tanggal. Saya mengetuk Filter, lalu memilih salah satu dari Hari Ini, Kemarin, atau Semua Riwayat Tanggal. Pilihan yang aktif ditandai centang, dan daftar serta kartu ringkasan langsung menyesuaikan.

Jika daftar terlihat kosong padahal ada transaksi, kemungkinan filter terlalu sempit. Cukup pilih Semua Riwayat Tanggal.

## 22. Membuka Kembali Struk Transaksi

**Tampilan:** Menu **Pesanan** → tombol **Detail**.

**Aksi:**
1. Ketuk **Pesanan** pada navigasi bawah.
2. Pilih satu kartu pesanan, lalu ketuk tombol **Detail**.
3. Tunjukkan struk: nomor transaksi, item, jumlah, total, metode bayar, dan uang kembalian.
4. Tunjukkan tombol **Cetak**.
5. Ketuk tombol **X** di kanan atas untuk menutup struk.

**Narasi:**

Struk yang sudah tersimpan dapat dibuka kembali. Saya kembali ke menu Pesanan, memilih satu kartu, lalu mengetuk tombol Detail. Struk pesanan tersebut terbuka, lengkap dengan nomor transaksi, item, total, metode bayar, dan uang kembalian.

Fitur ini berguna untuk memeriksa isi pesanan atau menjawab pertanyaan pelanggan. Pada versi 1.0.0, tombol Detail hanya membuka struk. Status pembayaran dan progres pesanan tidak dapat diubah dari layar struk, karena status diubah di Pesanan Aktif.

Saya menutup struk dengan tombol X di kanan atas.

## 23. Laporan Penjualan Harian Kasir

**Tampilan:** Menu **Laporan** → halaman "Laporan Penjualan Harian".

**Aksi:**
1. Ketuk **Laporan** pada navigasi bawah.
2. Tunjukkan **Total Omzet Hari Ini**, **Rata-Rata per Transaksi**, dan **Total Pelanggan**.
3. Gulir ke **Breakdown Metode Pembayaran** (Tunai, QRIS, E-Wallet).
4. Gulir ke **Topping Terlaris**.
5. Gulir ke tabel ringkas transaksi di bagian bawah.

**Narasi:**

Menu Laporan memberi Kasir ringkasan penjualan hari ini.

Tiga kartu utamanya adalah Total Omzet Hari Ini, Rata-Rata per Transaksi, dan Total Pelanggan, yang dihitung dari transaksi yang tercatat.

Bila halaman digulir ke bawah, Breakdown Metode Pembayaran menampilkan porsi Tunai, QRIS, dan E-Wallet. Angka Tunai dapat dipakai untuk mencocokkan uang di laci Kasir.

Setelah itu ada Topping Terlaris pada hari tersebut dan tabel ringkas transaksi hari itu.

Bila belum ada transaksi, laporan menampilkan "Belum ada transaksi" dan angka bernilai nol.

## 24. Profil Saya

**Tampilan:** Menu Lainnya → Profil Saya.

**Aksi:**
1. Ketuk **Lainnya** pada navigasi bawah.
2. Ketuk **Profil Saya**.
3. Tunjukkan kartu "Informasi Akun": nama pengguna, email, dan hak akses **Kasir**.

**Narasi:**

Pada menu Lainnya, Profil Saya digunakan untuk memeriksa akun yang sedang dipakai. Kartu Informasi Akun menampilkan nama pengguna, email, dan hak akses, yang dalam hal ini adalah Kasir.

Fitur ini berguna terutama saat pergantian Kasir atau ketika HP dipakai bersama, untuk memastikan akun yang aktif adalah milik Kasir yang sedang bertugas.

## 25. Logout Kasir

**Tampilan:** Menu Lainnya → Logout (Kasir).

**Aksi:**
1. Kembali ke menu **Lainnya**.
2. Ketuk **Logout (Kasir)**, tepat di bawah Profil Saya.
3. Tunjukkan halaman "Selamat Datang".

**Narasi:**

Setelah seluruh fitur Kasir diperlihatkan, saya mengakhiri sesi. Saya membuka kembali menu Lainnya dan mengetuk Logout (Kasir). Aplikasi langsung mengakhiri sesi dan kembali ke halaman Selamat Datang.

Dengan demikian, demonstrasi fitur Kasir dan kedua cara login telah selesai.

---

# BAGIAN C — PENUTUP

## 26. Penutup Demonstrasi

**Tampilan:** Halaman "Selamat Datang" atau identitas aplikasi.

**Narasi:**

Demikian demonstrasi aplikasi Manajemen Kedai Seblak versi 1.0.0 dari Kelompok 3, Informatika 5B.

Melalui aplikasi ini, Owner dapat memantau Dashboard, mengelola akun Kasir, melihat penjualan dan stok bahan, mencatat pembelian bahan beserta foto nota, membaca laporan keuangan, serta memperkirakan kebutuhan topping.

Sementara itu, Kasir dapat mencatat pesanan pelanggan, menerima pembayaran dan menampilkan struk, memantau pesanan aktif, menelusuri riwayat transaksi, serta melihat laporan penjualan harian.

Owner dan Kasir sama-sama dapat masuk dengan dua cara, yaitu Email atau Username dan Password, serta akun Google.

Sebagai catatan, pada versi 1.0.0 tab Monitoring Shift masih berupa data contoh, pembayaran QRIS dan E-Wallet masih berupa simulasi, dan model Prediksi AI dilatih menggunakan data sintetis.

Dengan adanya aplikasi ini, diharapkan kegiatan operasional kedai dapat dikelola dengan lebih terstruktur.

Terima kasih telah menyaksikan video demonstrasi ini.

Wassalamu’alaikum warahmatullahi wabarakatuh.

---
