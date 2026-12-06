import csv
import random
from datetime import date, timedelta

# =====================================================
# GENERATOR DATA DUMMY FORECASTING KEDAI SEBLAK
# Dataset: 90 hari untuk 56 topping
# =====================================================

random.seed(42)

DAFTAR_TOPPING = [
    "Kerupuk Bawang (Mawar)",
    "Kerupuk Keong / Potato",
    "Kerupuk Orange / Pelangi",
    "Makaroni Kondang / Spiral",
    "Cuanki Lidah",
    "Siomay Kering Bulat",
    "Kerupuk Udang Mini",
    "Kerupuk Jengkol",
    "Makaroni Pipa",
    "Fusilli Pasta",
    "Penne Pasta",
    "Tahu Kering Panjang",
    "Dumpling Keju",
    "Dumpling Ayam",
    "Chikuwa",
    "Fish Roll",
    "Crabstick",
    "Bakso Sapi Polos",
    "Bakso Sapi Urat",
    "Sosis Sapi Jumbo",
    "Sosis Ayam Standar",
    "Sosis Cocktail Mini",
    "Flowering Lobster Ball",
    "Salmon Ball",
    "Shrimp Tail / Udang Olahan",
    "Scallop Imitasi",
    "Bakso Ikan",
    "Odeng Korea",
    "Ceker Ayam Empuk",
    "Kepala Ayam",
    "Sayap Ayam",
    "Mie Kuning Keriting",
    "Mie Instan (Indomie)",
    "Bihun Jagung Halus",
    "Kwetiau Basah Putih",
    "Mie Lidi / Shirataki",
    "Pasta Fettuccine",
    "Telur Ayam Negeri",
    "Telur Bebek",
    "Telur Puyuh Rebus",
    "Tahu Putih Lembut",
    "Tahu Kuning",
    "Tahu Bakso",
    "Telur Orak Arik (Scrambled)",
    "Sawi Hijau (Caisim)",
    "Sawi Putih",
    "Kol / Kubis Segar",
    "Kangkung Pilihan",
    "Jamur Enoki Putih",
    "Jamur Kuping Hitam",
    "Jamur Shimeji Putih/Coklat",
    "Jamur Salju",
    "Bunga Kol Putih",
    "Wortel Iris",
    "Pakcoy / Bok Choy",
    "Jagung Manis Pipil",
]

# Perkiraan tingkat permintaan normal per hari.
# Angka ini SIMULASI, bukan penjualan asli.
BASE_PENJUALAN = {
    "Kerupuk Bawang (Mawar)": 30,
    "Kerupuk Keong / Potato": 24,
    "Kerupuk Orange / Pelangi": 20,
    "Makaroni Kondang / Spiral": 24,
    "Cuanki Lidah": 22,
    "Siomay Kering Bulat": 18,
    "Kerupuk Udang Mini": 16,
    "Kerupuk Jengkol": 12,
    "Makaroni Pipa": 15,
    "Fusilli Pasta": 12,
    "Penne Pasta": 12,
    "Tahu Kering Panjang": 15,
    "Dumpling Keju": 18,
    "Dumpling Ayam": 20,
    "Chikuwa": 18,
    "Fish Roll": 17,
    "Crabstick": 15,
    "Bakso Sapi Polos": 25,
    "Bakso Sapi Urat": 18,
    "Sosis Sapi Jumbo": 25,
    "Sosis Ayam Standar": 22,
    "Sosis Cocktail Mini": 16,
    "Flowering Lobster Ball": 12,
    "Salmon Ball": 10,
    "Shrimp Tail / Udang Olahan": 12,
    "Scallop Imitasi": 10,
    "Bakso Ikan": 18,
    "Odeng Korea": 15,
    "Ceker Ayam Empuk": 20,
    "Kepala Ayam": 8,
    "Sayap Ayam": 12,
    "Mie Kuning Keriting": 25,
    "Mie Instan (Indomie)": 20,
    "Bihun Jagung Halus": 15,
    "Kwetiau Basah Putih": 12,
    "Mie Lidi / Shirataki": 10,
    "Pasta Fettuccine": 10,
    "Telur Ayam Negeri": 30,
    "Telur Bebek": 10,
    "Telur Puyuh Rebus": 20,
    "Tahu Putih Lembut": 25,
    "Tahu Kuning": 18,
    "Tahu Bakso": 15,
    "Telur Orak Arik (Scrambled)": 15,
    "Sawi Hijau (Caisim)": 25,
    "Sawi Putih": 20,
    "Kol / Kubis Segar": 30,
    "Kangkung Pilihan": 18,
    "Jamur Enoki Putih": 15,
    "Jamur Kuping Hitam": 12,
    "Jamur Shimeji Putih/Coklat": 10,
    "Jamur Salju": 10,
    "Bunga Kol Putih": 12,
    "Wortel Iris": 15,
    "Pakcoy / Bok Choy": 15,
    "Jagung Manis Pipil": 15,
}

# =====================================================
# PENGATURAN DATA
# =====================================================

JUMLAH_HARI = 90

# Menggunakan 90 hari ke belakang dari tanggal hari ini
TANGGAL_AKHIR = date.today()
TANGGAL_AWAL = TANGGAL_AKHIR - timedelta(days=JUMLAH_HARI - 1)

data = []

# =====================================================
# GENERATE DATA HARIAN
# =====================================================

for hari_ke in range(JUMLAH_HARI):

    tanggal = TANGGAL_AWAL + timedelta(days=hari_ke)

    # Weekend memiliki kecenderungan penjualan lebih tinggi
    weekend = tanggal.weekday() >= 5

    faktor_hari = 1.25 if weekend else 1.0

    # Tren variasi selama 90 hari
    faktor_tren = 1 + (hari_ke / JUMLAH_HARI * 0.10)

    for topping in DAFTAR_TOPPING:

        dasar = BASE_PENJUALAN[topping]

        # Variasi penjualan harian
        variasi = random.uniform(0.70, 1.30)

        # Peluang topping tidak terjual pada suatu hari
        if random.random() < 0.04:
            qty = 0
        else:
            hasil = (
                dasar
                * faktor_hari
                * faktor_tren
                * variasi
            )

            qty = max(0, round(hasil))

        data.append({
            "date": tanggal.isoformat(),
            "menu": topping,
            "qty": qty
        })

# =====================================================
# SIMPAN KE CSV
# =====================================================

nama_file = "data.csv"

with open(nama_file, "w", newline="", encoding="utf-8") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=["date", "menu", "qty"]
    )

    writer.writeheader()
    writer.writerows(data)

print("====================================")
print("DATA DUMMY BERHASIL DIBUAT!")
print("====================================")
print(f"Jumlah hari       : {JUMLAH_HARI}")
print(f"Jumlah topping    : {len(DAFTAR_TOPPING)}")
print(f"Jumlah data       : {len(data)}")
print(f"File              : {nama_file}")
print(f"Mulai tanggal     : {TANGGAL_AWAL}")
print(f"Sampai tanggal    : {TANGGAL_AKHIR}")
print("====================================")