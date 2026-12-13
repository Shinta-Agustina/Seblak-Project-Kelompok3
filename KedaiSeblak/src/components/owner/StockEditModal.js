
import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#7B1522',
  backdrop: 'rgba(30, 10, 14, 0.55)',
  card: '#FFFFFF',
  text: '#1F1A1A',
  muted: '#4A4244',
  line: '#F1E2DE',
  inputBorder: '#E6D8D4',
  addonBg: '#F7F2F0',
  addonText: '#6B6163',
  photoBg: '#FCE8E4',
  green: '#1E9B4B',
  amber: '#D97A1B',
  red: '#C62828',
  tipBg: '#FFF0E2',
  error: '#C62828',
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(
    typeof value === 'string' ? value.replace(',', '.') : value
  );

  return Number.isFinite(parsed) ? parsed : fallback;
};

const formatJumlah = (value) =>
  toNumber(value).toLocaleString('id-ID', {
    maximumFractionDigits: 2,
  });

const getImageSource = (foto) => {
  if (!foto) return null;
  if (typeof foto === 'number') return foto;
  if (typeof foto === 'string') {
    return foto.trim() ? { uri: foto } : null;
  }
  if (typeof foto === 'object' && foto.uri) return foto;

  return null;
};

const getUnitPembelian = (catatan = '') => {
  const match = String(catatan || '').match(/Satuan:\s*([^;]+)/i);

  return String(match?.[1] || 'pcs').trim().toLowerCase();
};

// Konversi pembelian ke satuan stok.
const konversiJumlah = (
  jumlah,
  satuanBeli,
  satuanStok,
  isiPerPack
) => {
  const qty = toNumber(jumlah);
  const beli = String(satuanBeli || '').trim().toLowerCase();
  const stok = String(satuanStok || '').trim().toLowerCase();
  const isi = toNumber(isiPerPack);

  if (qty <= 0) return null;
  if (beli === stok) return qty;

  if (
    ['pack', 'pak', 'kg'].includes(beli) &&
    ['pcs', 'biji'].includes(stok)
  ) {
    return isi > 0 ? qty * isi : null;
  }

  if (
    ['gram', 'gr', 'g'].includes(beli) &&
    ['kg', 'kilogram'].includes(stok)
  ) {
    return qty / 1000;
  }

  if (
    ['kg', 'kilogram'].includes(beli) &&
    ['gram', 'gr', 'g'].includes(stok)
  ) {
    return qty * 1000;
  }

  if (
    ['ml', 'mililiter'].includes(beli) &&
    ['liter', 'l'].includes(stok)
  ) {
    return qty / 1000;
  }

  if (
    ['liter', 'l'].includes(beli) &&
    ['ml', 'mililiter'].includes(stok)
  ) {
    return qty * 1000;
  }

  return null;
};

export default function StockEditModal({
  visible,
  item,
  expenses = [],
  stockMovements = [],
  onClose,
  onSavePengaturan,
  harga,
}) {
  const { width } = useWindowDimensions();
  const compact = width < 480;

  const [isiPerPack, setIsiPerPack] = useState('');
  const [hargaDigits, setHargaDigits] = useState('');
  const [stokKasir, setStokKasir] = useState('');
  const [minimumStok, setMinimumStok] = useState('0');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const satuanStok = String(item?.satuan || 'pcs')
    .trim()
    .toLowerCase();

  const kategoriStok = String(item?.kategori || '')
    .trim()
    .toLowerCase();

  const isBumbu =
    String(item?.jenisStok || '').toLowerCase() === 'bumbu' ||
    ['bumbu', 'bumbu & kuah', 'bahan dasar'].includes(kategoriStok) ||
    String(item?.id || '').startsWith('STK-BAHAN-');

  const isTopping = !isBumbu;

  const safeExpenses = Array.isArray(expenses) ? expenses : [];
  const safeStockMovements = Array.isArray(stockMovements)
    ? stockMovements
    : [];

  useEffect(() => {
    if (!visible || !item) return;

    const harga = Number(item.hargaJual ?? item.harga_jual ?? 0);

    setIsiPerPack(
      item.isiPerPack != null
        ? String(item.isiPerPack)
        : item.isi_per_pack != null
          ? String(item.isi_per_pack)
          : ''
    );

    setHargaDigits(harga > 0 ? String(Math.round(harga)) : '');

    setStokKasir(
      item.stokKasir != null ? String(item.stokKasir) : '0'
    );

    setMinimumStok(
      String(item.stok_minimum ?? item.minimum ?? 0)
    );

    setError('');
    setSaving(false);
  }, [
    visible,
    item?.id,
    item?.hargaJual,
    item?.harga_jual,
    item?.isiPerPack,
    item?.isi_per_pack,
    item?.stokKasir,
    item?.stok_minimum,
    item?.minimum,
  ]);

  if (!item) return null;

  const sisa = Math.max(
    0,
    toNumber(item.sisa ?? item.stok)
  );

  const minimum = Math.max(0, toNumber(minimumStok));

  const imageSource = getImageSource(
    item.foto || item.image || item.foto_url
  );

  const isiAngka = toNumber(isiPerPack);

  // Hitung perubahan stok berdasarkan isi pack/kg.
  const pembelianBahan = safeExpenses.filter(
    (expense) => String(expense.stok_id) === String(item.id)
  );

  const tambahanPreview = pembelianBahan.reduce((total, expense) => {
    const jumlahKonversi = konversiJumlah(
      expense.jumlah,
      expense.satuanBeli || getUnitPembelian(expense.catatan),
      satuanStok,
      isiAngka
    );

    if (jumlahKonversi === null) return total;

    const mutasiPembelian = safeStockMovements.filter(
      (movement) =>
        String(movement.stok_id) === String(item.id) &&
        String(movement.pengeluaran_id) === String(expense.id)
    );

    const jumlahSudahTercatat = mutasiPembelian.reduce(
      (sum, movement) => {
        const jumlah = toNumber(movement.jumlah);

        if (
          movement.tipe === 'masuk' ||
          movement.tipe === 'penyesuaian'
        ) {
          return sum + jumlah;
        }

        if (movement.tipe === 'keluar') {
          return sum - jumlah;
        }

        return sum;
      },
      0
    );

    return total + jumlahKonversi - jumlahSudahTercatat;
  }, 0);

  const sisaPreview = Math.max(0, sisa + tambahanPreview);

  const stokKasirAngka = toNumber(stokKasir);
  const stokTotal = sisaPreview + stokKasirAngka;
  const stokCadangan = sisaPreview;

  // Status minimum menggunakan stok total Gudang + Kasir.
  const warnaStok =
    stokTotal <= 0
      ? COLORS.red
      : stokTotal <= minimum
        ? COLORS.amber
        : COLORS.green;

  const hargaTampil = hargaDigits
    ? Number(hargaDigits).toLocaleString('id-ID')
    : '';

  const handleSimpan = async () => {
    setError('');

    const harga = Number(hargaDigits);
    const isi = toNumber(isiPerPack);
    const alokasi = stokKasirAngka;
    const minimumValue = toNumber(minimumStok);

    if (
      isTopping &&
      (!Number.isFinite(harga) || harga <= 0)
    ) {
      setError('Harga jual harus lebih dari 0.');
      return;
    }

    if (!Number.isFinite(isi) || isi <= 0) {
      setError('Isi per pack/kg harus lebih dari 0.');
      return;
    }

    if (
      !Number.isFinite(minimumValue) ||
      !Number.isInteger(minimumValue) ||
      minimumValue < 0
    ) {
      setError('Stok minimum tidak valid.');
      return;
    }

    if (
      isTopping &&
      (
        !Number.isInteger(alokasi) ||
        alokasi < 0 ||
        alokasi > stokTotal
      )
    ) {
      setError(
        'Alokasi Kasir tidak boleh melebihi stok total yang tersedia.'
      );
      return;
    }

    if (typeof onSavePengaturan !== 'function') {
      setError(
        'Penyimpanan belum dihubungkan ke halaman Stok Bahan.'
      );
      return;
    }

    setSaving(true);

    try {
      await onSavePengaturan(item, {
        satuan: satuanStok,
        isiPerPack: isi,
        minimum: minimumValue,

        ...(isTopping
          ? {
            hargaJual: harga,
            stokKasir: alokasi,
          }
          : {}),
      });

      if (typeof onClose === 'function') {
        onClose();
      }
    } catch (e) {
      setError(e?.message || 'Pengaturan gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Ionicons name="create-outline" size={24} color="#FFFFFF" />

            <Text style={styles.headerTitle}>
              Edit Detail Stok Bahan
            </Text>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
              accessibilityLabel="Tutup"
            >
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* IDENTITAS BAHAN */}
            <View
              style={[
                styles.identity,
                compact && {
                  flexDirection: 'column',
                  alignItems: 'center',
                },
              ]}
            >
              {imageSource ? (
                <Image
                  source={imageSource}
                  style={styles.photo}
                  resizeMode="contain"
                />
              ) : (
                <View style={[styles.photo, styles.photoEmpty]}>
                  <Ionicons
                    name="cube-outline"
                    size={44}
                    color="#C9A9A3"
                  />
                </View>
              )}

              <View
                style={[
                  styles.identityInfo,
                  compact && { alignItems: 'center' },
                ]}
              >
                <Text style={styles.smallLabel}>Nama Bahan</Text>

                <Text style={styles.itemName} numberOfLines={2}>
                  {item.nama || item.nama_bahan || 'Tanpa nama'}
                </Text>

                <Text style={[styles.smallLabel, { marginTop: 12 }]}>
                  Stok Tersedia
                </Text>

                <Text style={[styles.stockValue, { color: warnaStok }]}>
                  {formatJumlah(sisaPreview)} {satuanStok}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {isTopping && (
              <>
                {/* HARGA JUAL */}
                <View style={styles.fieldHeader}>
                  <Ionicons
                    name="pricetag-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                  <Text style={styles.fieldLabel}>Harga Jual per pcs</Text>
                </View>

                <View style={styles.inputRow}>
                  <View style={styles.inputWrap}>
                    <Text style={styles.prefix}>Rp</Text>

                    <TextInput
                      style={styles.input}
                      value={hargaTampil}
                      onChangeText={(text) =>
                        setHargaDigits(text.replace(/\D/g, ''))
                      }
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#B9ACA8"
                      editable={!saving}
                    />
                  </View>

                  <View style={styles.addon}>
                    <Text style={styles.addonText}>/ pcs</Text>
                  </View>
                </View>
              </>
            )}

            {/* STOK MINIMUM */}
            <View style={[styles.fieldHeader, { marginTop: 18 }]}>
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text style={styles.fieldLabel}>Stok Minimum</Text>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={minimumStok}
                  onChangeText={(text) =>
                    setMinimumStok(text.replace(/[^0-9]/g, ''))
                  }
                  keyboardType="numeric"
                  placeholder="Contoh: 10"
                  placeholderTextColor="#B9ACA8"
                  editable={!saving}
                />
              </View>

              <View style={styles.addon}>
                <Text style={styles.addonText}>{satuanStok}</Text>
              </View>
            </View>

            <Text style={styles.helperText}>
              Batas minimum persediaan bahan sebelum perlu ditambah.
            </Text>

            {/* ISI PER PACK / KG */}
            <View style={[styles.fieldHeader, { marginTop: 18 }]}>
              <Ionicons
                name="cube-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text style={styles.fieldLabel}>Isi per Pack / Kg</Text>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={isiPerPack}
                  onChangeText={(text) =>
                    setIsiPerPack(text.replace(/[^0-9.,]/g, ''))
                  }
                  keyboardType="decimal-pad"
                  placeholder="Contoh: 20"
                  placeholderTextColor="#B9ACA8"
                  editable={!saving}
                />
              </View>

              <View style={styles.addon}>
                <Text style={styles.addonText}>pcs</Text>
              </View>
            </View>

            <Text style={styles.helperText}>
              Masukkan jumlah pcs atau biji dalam satu pack atau satu kg.
            </Text>

            {/* ALOKASI STOK KASIR DAN RINGKASAN - KHUSUS TOPPING */}
            {isTopping && (
              <>
                <View style={[styles.fieldHeader, { marginTop: 18 }]}>
                  <Ionicons
                    name="storefront-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                  <Text style={styles.fieldLabel}>
                    Stok yang Dialokasikan ke Kasir
                  </Text>
                </View>

                <View style={styles.inputRow}>
                  <View style={styles.inputWrap}>
                    <TextInput
                      style={styles.input}
                      value={stokKasir}
                      onChangeText={(text) =>
                        setStokKasir(text.replace(/[^0-9]/g, ''))
                      }
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#B9ACA8"
                      editable={!saving}
                    />
                  </View>

                  <View style={styles.addon}>
                    <Text style={styles.addonText}>pcs</Text>
                  </View>
                </View>

                {/* RINGKASAN STOK */}
                <View style={styles.tip}>
                  <Ionicons
                    name="information-circle-outline"
                    size={22}
                    color={COLORS.amber}
                  />

                  <Text style={styles.tipText}>
                    Stok total:{' '}
                    <Text style={styles.tipStrong}>
                      {formatJumlah(stokTotal)} {satuanStok}
                    </Text>
                    {'\n'}
                    Stok kasir: {formatJumlah(stokKasirAngka)} pcs
                    {'\n'}
                    Stok cadangan: {formatJumlah(stokCadangan)} pcs
                  </Text>
                </View>
              </>
            )}

            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}

            {/* TOMBOL */}
            <View style={[styles.actions, compact && { gap: 10 }]}>
              <TouchableOpacity
                style={[
                  styles.cancelButton,
                  compact && { flex: 1 },
                ]}
                onPress={onClose}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  compact && { flex: 1 },
                  saving && { opacity: 0.6 },
                ]}
                onPress={handleSimpan}
                disabled={saving}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="save-outline"
                  size={20}
                  color="#FFFFFF"
                />

                <Text style={styles.saveText}>
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Text>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 600,
    maxHeight: '92%',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 22,
    paddingVertical: 18,
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  closeButton: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  photo: {
    width: 160,
    height: 148,
    borderRadius: 16,
    backgroundColor: COLORS.photoBg,
  },
  photoEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityInfo: {
    flex: 1,
  },
  smallLabel: {
    fontSize: 16,
    color: COLORS.muted,
  },
  itemName: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: 2,
  },
  stockValue: {
    fontSize: 38,
    fontWeight: '900',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.line,
    marginVertical: 22,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  prefix: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 6,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  addon: {
    minWidth: 78,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.addonBg,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.inputBorder,
  },
  addonText: {
    fontSize: 18,
    color: COLORS.addonText,
  },
  helperText: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: 7,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.tipBg,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 18,
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.text,
  },
  tipStrong: {
    fontWeight: '900',
    fontSize: 18,
    color: COLORS.amber,
  },
  error: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 14,
    marginTop: 24,
  },
  cancelButton: {
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#EBCFC9',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  saveText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
