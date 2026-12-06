
import os
import json
import random

import numpy as np
import pandas as pd
import tensorflow as tf

# =====================================================
# KONFIGURASI
# =====================================================

SEED = 42
WINDOW_SIZE = 14
TRAIN_END = 70
EPOCHS = 50
BATCH_SIZE = 32

random.seed(SEED)
np.random.seed(SEED)
tf.random.set_seed(SEED)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CSV_PATH = os.path.join(BASE_DIR, "data.csv")
MODEL_PATH = os.path.join(BASE_DIR, "model.tflite")
METRICS_PATH = os.path.join(BASE_DIR, "metrics.json")

# =====================================================
# 1. MEMBACA DATA
# =====================================================

print("=" * 50)
print("AI FORECASTING TOPPING KEDAISeblak")
print("=" * 50)

df = pd.read_csv(CSV_PATH)

df["date"] = pd.to_datetime(df["date"])
df["qty"] = pd.to_numeric(df["qty"])

df = df.sort_values(["menu", "date"])

menus = sorted(df["menu"].unique())

all_dates = pd.date_range(
    start=df["date"].min(),
    end=df["date"].max(),
    freq="D"
)

print("Jumlah topping:", len(menus))
print("Jumlah tanggal:", len(all_dates))
print("Jumlah data:", len(df))

# =====================================================
# 2. MEMBENTUK DATA HARIAN PER TOPPING
# =====================================================

daily_data = {}

for menu in menus:
    menu_df = df[df["menu"] == menu]

    series = (
        menu_df.groupby("date")["qty"]
        .sum()
        .reindex(all_dates, fill_value=0)
    )

    daily_data[menu] = series.to_numpy(dtype=np.float32)

# =====================================================
# 3. NORMALISASI DAN MEMBENTUK WINDOW 14 HARI
# =====================================================

X_train = []
y_train = []

X_test = []
y_test = []

test_baseline = []
test_menus = []
test_dates = []

normalization = {}

for menu in menus:

    series = daily_data[menu]

    # Statistik normalisasi hanya menggunakan data training
    train_values = series[:TRAIN_END]

    mu = float(np.mean(train_values))
    sigma = float(np.std(train_values))

    if sigma < 1e-6:
        sigma = 1.0

    normalization[menu] = {
        "mu": mu,
        "sigma": sigma
    }

    normalized = (series - mu) / sigma

    # Target dimulai setelah tersedia 14 hari sebelumnya
    for target_idx in range(WINDOW_SIZE, len(series)):

        window = normalized[
            target_idx - WINDOW_SIZE:target_idx
        ]

        target = normalized[target_idx]

        if target_idx < TRAIN_END:

            X_train.append(window)
            y_train.append(target)

        else:

            X_test.append(window)
            y_test.append(target)

            # Baseline MA7: rata-rata 7 hari sebelumnya
            baseline = np.mean(
                series[target_idx - 7:target_idx]
            )

            test_baseline.append(baseline)
            test_menus.append(menu)
            test_dates.append(
                all_dates[target_idx].strftime("%Y-%m-%d")
            )

# =====================================================
# 4. MENYIAPKAN ARRAY
# =====================================================

X_train = np.array(X_train, dtype=np.float32)
y_train = np.array(y_train, dtype=np.float32)

X_test = np.array(X_test, dtype=np.float32)
y_test = np.array(y_test, dtype=np.float32)

test_baseline = np.array(
    test_baseline,
    dtype=np.float32
)

# Conv1D membutuhkan input 3 dimensi:
# (jumlah_data, panjang_window, jumlah_fitur)

X_train = X_train.reshape(
    -1, WINDOW_SIZE, 1
)

X_test = X_test.reshape(
    -1, WINDOW_SIZE, 1
)

print("\nData training:", X_train.shape)
print("Data testing:", X_test.shape)

# =====================================================
# 5. MEMBANGUN MODEL CONV1D
# =====================================================

model = tf.keras.Sequential([
    tf.keras.layers.Input(
        shape=(WINDOW_SIZE, 1)
    ),

    tf.keras.layers.Conv1D(
        filters=32,
        kernel_size=3,
        activation="relu"
    ),

    tf.keras.layers.Conv1D(
        filters=16,
        kernel_size=3,
        activation="relu"
    ),

    tf.keras.layers.Flatten(),

    tf.keras.layers.Dense(
        32,
        activation="relu"
    ),

    tf.keras.layers.Dense(1)
])

model.compile(
    optimizer=tf.keras.optimizers.Adam(
        learning_rate=0.001
    ),
    loss="mse",
    metrics=["mae"]
)

model.summary()

# =====================================================
# 6. MELATIH MODEL
# =====================================================

early_stopping = tf.keras.callbacks.EarlyStopping(
    monitor="val_loss",
    patience=7,
    restore_best_weights=True
)

history = model.fit(
    X_train,
    y_train,
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    validation_split=0.2,
    shuffle=True,
    callbacks=[early_stopping],
    verbose=1
)

# =====================================================
# 7. PREDIKSI DATA TEST
# =====================================================

pred_normalized = model.predict(
    X_test,
    verbose=0
).flatten()

# Mengembalikan prediksi ke satuan qty asli
predictions = []

for i, menu in enumerate(test_menus):

    mu = normalization[menu]["mu"]
    sigma = normalization[menu]["sigma"]

    pred = (
        pred_normalized[i] * sigma + mu
    )

    # Jumlah topping tidak boleh negatif
    pred = max(0.0, float(pred))

    predictions.append(pred)

predictions = np.array(
    predictions,
    dtype=np.float32
)

# Mengembalikan nilai aktual ke satuan qty asli
actual = []

for i, menu in enumerate(test_menus):

    mu = normalization[menu]["mu"]
    sigma = normalization[menu]["sigma"]

    value = (
        y_test[i] * sigma + mu
    )

    actual.append(float(value))

actual = np.array(
    actual,
    dtype=np.float32
)

# =====================================================
# 8. EVALUASI MAE
# =====================================================

mae_ai = float(
    np.mean(np.abs(actual - predictions))
)

mae_baseline = float(
    np.mean(np.abs(actual - test_baseline))
)

print("\n" + "=" * 50)
print("HASIL EVALUASI")
print("=" * 50)

print("MAE AI Conv1D :", round(mae_ai, 4))
print("MAE MA7        :", round(mae_baseline, 4))

if mae_ai < mae_baseline:
    print("AI Conv1D lebih baik dari baseline MA7.")
else:
    print("Baseline MA7 lebih baik atau setara.")

# =====================================================
# 9. KONVERSI MODEL KE TFLITE
# =====================================================

print("\nMengonversi model ke TensorFlow Lite...")

converter = tf.lite.TFLiteConverter.from_keras_model(
    model
)

tflite_model = converter.convert()

with open(MODEL_PATH, "wb") as f:
    f.write(tflite_model)

print("Model TFLite berhasil disimpan.")

# =====================================================
# 10. MENYIMPAN METRICS
# =====================================================

metrics = {
    "model": "Conv1D",
    "window_size": WINDOW_SIZE,
    "train_days": TRAIN_END,
    "total_days": len(all_dates),
    "total_menus": len(menus),
    "mae_ai": mae_ai,
    "mae_ma7": mae_baseline,
    "normalization": normalization,
    "menus": menus,
    "test_dates": test_dates,
    "source": "data.csv"
}

with open(
    METRICS_PATH,
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        metrics,
        f,
        indent=2,
        ensure_ascii=False
    )

# =====================================================
# SELESAI
# =====================================================

print("\n" + "=" * 50)
print("TRAINING BERHASIL!")
print("=" * 50)

print("File model :", MODEL_PATH)
print("File metrics:", METRICS_PATH)
