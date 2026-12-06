
import tensorflow as tf
import numpy as np
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model.tflite")

# Memuat model TFLite
interpreter = tf.lite.Interpreter(
    model_path=MODEL_PATH
)

interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

input_shape = input_details[0]["shape"]

print("Input model:", input_shape)
print("Output model:", output_details[0]["shape"])

# Simulasi input data 14 hari
input_data = np.zeros(
    input_shape,
    dtype=np.float32
)

interpreter.set_tensor(
    input_details[0]["index"],
    input_data
)

# Menjalankan model
interpreter.invoke()

output = interpreter.get_tensor(
    output_details[0]["index"]
)

print("\nHASIL TEST MODEL")
print("Prediksi output:", output)

print("\nMODEL TFLITE BERHASIL DIJALANKAN!")
