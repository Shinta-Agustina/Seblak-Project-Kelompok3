import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import ForecastSection from '../../components/owner/ForecastSection';

export default function PrediksiScreen({ isEmbedded = true }) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {isEmbedded ? (
        <View style={styles.header}>
          <Text style={styles.eyebrow}>AI ON-DEVICE · TFLITE / MA7</Text>
          <Text style={styles.title}>Prediksi Permintaan Topping</Text>
          <Text style={styles.subtitle}>
            Estimasi kebutuhan topping besok untuk membantu persiapan stok harian.
          </Text>
        </View>
      ) : null}

      <ForecastSection />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F2',
  },
  content: {
    padding: 18,
    paddingBottom: 34,
    gap: 16,
    width: '100%',
    maxWidth: 1680,
    alignSelf: 'center',
  },
  header: {
    marginBottom: 2,
  },
  eyebrow: {
    color: '#C62828',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: '#52141D',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 3,
  },
  subtitle: {
    color: '#78665E',
    fontSize: 12,
    marginTop: 4,
  },
});
