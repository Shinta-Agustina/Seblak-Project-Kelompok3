import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from '../../utils/dialog';
import { getDaftarMenuForecast } from '../../services/ai/forecastData';
import { prediksiUntukMenu } from '../../services/ai/forecastService';
import { saranStok } from '../../services/ai/forecastPreprocess';

function labelSumber(hasil) {
  return hasil.catatan;
}

export default function ForecastSection() {
  const [daftarMenu, setDaftarMenu] = useState([]);
  const [menuAktif, setMenuAktif] = useState(null);
  const [hasil, setHasil] = useState(null);
  const [memuatMenu, setMemuatMenu] = useState(true);
  const [memuatPrediksi, setMemuatPrediksi] = useState(false);
  const [galat, setGalat] = useState(null);

  const hitung = useCallback(async (namaMenu) => {
    setMemuatPrediksi(true);
    setGalat(null);
    try {
      const h = await prediksiUntukMenu(namaMenu);
      setHasil(h);
    } catch (e) {
      setGalat(e?.message ?? 'Gagal menghitung prediksi');
    } finally {
      setMemuatPrediksi(false);
    }
  }, []);

  const muatMenu = useCallback(async () => {
    setMemuatMenu(true);
    try {
      const menus = await getDaftarMenuForecast();
      setDaftarMenu(menus);
      if (menus.length > 0) {
        setMenuAktif(menus[0]);
        await hitung(menus[0]);
      }
    } catch (e) {
      Alert.alert('Error', e?.message ?? 'Gagal memuat daftar topping');
    } finally {
      setMemuatMenu(false);
    }
  }, [hitung]);

  useEffect(() => {
    void muatMenu();
  }, [muatMenu]);

  const pilihMenu = (nama) => {
    setMenuAktif(nama);
    void hitung(nama);
  };

  return (
    <View style={styles.section}>
      <View style={styles.judulRow}>
        <View style={styles.judulIconBox}>
          <Ionicons name="trending-up-outline" size={19} color="#C62828" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Prediksi Permintaan Besok</Text>
          <Text style={styles.subJudul}>
            Perkiraan kebutuhan porsi topping besok berdasarkan data 14 hari terakhir.
          </Text>
        </View>
      </View>

      {memuatMenu ? (
        <ActivityIndicator size="large" color="#C62828" style={{ marginVertical: 14 }} />
      ) : daftarMenu.length === 0 ? (
        <Text style={styles.emptyText}>Belum ada topping aktif di tabel menu_topping</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {daftarMenu.map((nama) => {
            const aktif = nama === menuAktif;
            return (
              <TouchableOpacity
                key={nama}
                onPress={() => pilihMenu(nama)}
                style={[
                  styles.chip,
                  aktif ? styles.chipAktif : styles.chipNonaktif,
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.chipText,
                    aktif ? styles.chipTextAktif : styles.chipTextNonaktif,
                  ]}
                >
                  {nama}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {memuatPrediksi ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#C62828" />
          <Text style={styles.memuatText}>Menghitung prediksi…</Text>
        </View>
      ) : galat ? (
        <Text style={styles.galatText}>{galat}</Text>
      ) : hasil ? (
        <View style={styles.hasil}>
          {hasil.prediksi !== null ? (
            <>
              {hasil.prediksi === 0 &&
              Array.isArray(hasil.seri14Hari) &&
              hasil.seri14Hari.slice(-7).every((item) => item.qty === 0) ? (
                <Text style={styles.infoText}>
                  Belum ada penjualan {hasil.menu} dalam 7 hari terakhir — prediksi belum bisa
                  dihitung. Coba lagi setelah ada penjualan, atau pilih topping lain.
                </Text>
              ) : (
                <>
                  <Text style={styles.angkaBesar}>{hasil.prediksi} porsi</Text>
                  <Text style={styles.label}>
                    Prediksi pemakaian besok ({hasil.menu})
                  </Text>

                  <View style={styles.statGrid}>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Baseline MA7</Text>
                      <Text style={styles.statNilai}>
                        {hasil.ma7 !== null ? `${hasil.ma7} porsi` : '—'}
                      </Text>
                      <Text style={styles.statSub}>7 hari terakhir</Text>
                    </View>

                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Selisih model (MAE)</Text>
                      <Text style={styles.statNilai}>
                        {hasil.modelMae !== null
                          ? `±${(Math.round(hasil.modelMae * 10) / 10).toFixed(1)}`
                          : '—'}
                      </Text>
                      <Text style={styles.statSub}>
                        porsi, data uji
                        {hasil.baselineMae !== null
                          ? ` (MA7 ±${(Math.round(hasil.baselineMae * 10) / 10).toFixed(1)})`
                          : ''}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.sumberBox,
                      hasil.sumber === 'tflite'
                        ? styles.sumberBoxTflite
                        : styles.sumberBoxMa7,
                    ]}
                  >
                    <Ionicons
                      name={
                        hasil.sumber === 'tflite'
                          ? 'hardware-chip-outline'
                          : 'information-circle-outline'
                      }
                      size={16}
                      color={hasil.sumber === 'tflite' ? '#168653' : '#78665E'}
                    />
                    <Text
                      style={[
                        styles.sumberText,
                        hasil.sumber === 'tflite' && { color: '#168653', fontWeight: '700' },
                      ]}
                    >
                      {labelSumber(hasil)}
                    </Text>
                  </View>

                  <View style={styles.saranBox}>
                    <Ionicons name="cube-outline" size={18} color="#168653" />
                    <Text style={styles.saran}>
                      Saran stok besok: siapkan {saranStok(hasil.prediksi)} porsi {hasil.menu}.
                    </Text>
                  </View>
                </>
              )}
            </>
          ) : (
            <Text style={styles.infoText}>
              Belum cukup data untuk topping ini (baru {hasil.nHari} hari tercatat). Butuh minimal
              7 hari transaksi untuk estimasi MA7, dan 14 hari untuk model TFLite.
            </Text>
          )}

          <TouchableOpacity
            style={styles.recalcBtn}
            onPress={() => {
              if (menuAktif) void hitung(menuAktif);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh-outline" size={17} color="#FFFFFF" />
            <Text style={styles.recalcBtnText}>Hitung ulang</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    gap: 12,
  },
  judulRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  judulIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#FBEAEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#52141D',
  },
  subJudul: {
    fontSize: 11,
    color: '#8D7B70',
    marginTop: 2,
    lineHeight: 16,
  },
  emptyText: {
    color: '#8D7B70',
    fontSize: 12,
    paddingVertical: 8,
  },
  chips: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipAktif: {
    backgroundColor: '#C62828',
    borderColor: '#C62828',
  },
  chipNonaktif: {
    backgroundColor: '#FAF7F5',
    borderColor: '#E6D7D2',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextAktif: {
    color: '#FFFFFF',
  },
  chipTextNonaktif: {
    color: '#52141D',
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  memuatText: {
    marginTop: 8,
    fontSize: 12,
    color: '#8D7B70',
  },
  galatText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '600',
  },
  hasil: {
    gap: 10,
  },
  angkaBesar: {
    fontSize: 32,
    fontWeight: '900',
    color: '#168653',
    lineHeight: 38,
  },
  label: {
    fontSize: 12,
    color: '#78665E',
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FAF7F5',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    padding: 12,
    gap: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#78665E',
  },
  statNilai: {
    fontSize: 17,
    fontWeight: '800',
    color: '#52141D',
  },
  statSub: {
    fontSize: 10,
    color: '#8D7B70',
  },
  sumberBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  sumberBoxTflite: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  sumberBoxMa7: {
    backgroundColor: '#FAF7F5',
    borderColor: '#EDE5E0',
  },
  sumberText: {
    flex: 1,
    fontSize: 12,
    color: '#55433B',
    lineHeight: 17,
  },
  saranBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: '#E3F6EC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BCE3CE',
    padding: 12,
  },
  saran: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#2C1810',
    lineHeight: 19,
  },
  infoText: {
    fontSize: 13,
    color: '#2C1810',
    lineHeight: 19,
  },
  recalcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#C62828',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 2,
  },
  recalcBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
