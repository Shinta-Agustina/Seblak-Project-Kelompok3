
import os
import json
import numpy as np
import pandas as pd
import tensorflow as tf

# ==========================================
# KONFIGURASI PATH
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_PATH = os.path.join(BASE_DIR, "data.csv")
MODEL_PATH = os.path.join(BASE_DIR, "model.tflite")
METRICS_PATH = os.path.join(BASE_DIR, "metrics.json")

WINDOW_SIZE = 14

# ==========================================
# MEMUAT DATA DAN METADATA
# ==========================================

df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])

with open(METRICS_PATH, "r", encoding="utf-8") as file:
    metrics = json.load(file)

menus = metrics["menus"]
normalization = metrics["normalization"]

# ==========================================
# MEMUAT MODEL TFLITE
# ==========================================

interpreter = tf.lite.Interpreter(
    model_path=MODEL_PATH
)

interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

# ==========================================
# PREDIKSI SETIAP TOPPING
# ==========================================

results = []

for menu in menus:

    data_menu = df[df["menu"] == menu].sort_values("date")

    # Ambil 14 data terakhir
    last_14_days = data_menu["qty"].tail(WINDOW_SIZE).values

    if len(last_14_days) != WINDOW_SIZE:
        print(f"Data tidak cukup untuk {menu}")
        continue

    # Normalisasi data
    mu = normalization[menu]["mu"]
    sigma = normalization[menu]["sigma"]

    normalized_data = (last_14_days - mu) / sigma

    # Sesuaikan bentuk input model
    input_data = normalized_data.astype(np.float32).reshape(
        1, WINDOW_SIZE, 1
    )

    # Jalankan model
    interpreter.set_tensor(
        input_details[0]["index"],
        input_data
    )

    interpreter.invoke()

    output = interpreter.get_tensor(
        output_details[0]["index"]
    )

    # Kembalikan ke skala asli
    prediction = output[0][0] * sigma + mu

    # Prediksi tidak boleh negatif
    prediction = max(0, prediction)

    # Bulatkan ke jumlah kebutuhan
    prediction = int(np.ceil(prediction))

    results.append({
        "menu": menu,
        "prediksi_qty": prediction
    })

# ==========================================
# MENAMPILKAN HASIL
# ==========================================

result_df = pd.DataFrame(results)

print("\n==========================================")
print("   HASIL PREDIKSI KEBUTUHAN TOPPING")
print("==========================================")

print(result_df.to_string(index=False))

# ==========================================
# SIMPAN HASIL
# ==========================================

OUTPUT_PATH = os.path.join(BASE_DIR, "hasil_prediksi.csv")

result_df.to_csv(
    OUTPUT_PATH,
    index=False
)

print("\nHasil prediksi berhasil disimpan!")
print("File:", OUTPUT_PATH)
