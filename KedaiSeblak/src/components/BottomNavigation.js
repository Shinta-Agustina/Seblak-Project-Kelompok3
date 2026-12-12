import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const OWNER = [
  { id: 'dashboard', label: 'Beranda', icon: 'home-outline', active: 'home' },
  { id: 'penjualan', label: 'Penjualan', icon: 'trending-up-outline', active: 'trending-up' },
  { id: 'stok', label: 'Stok', icon: 'cube-outline', active: 'cube' },
  { id: 'prediksi', label: 'Prediksi', icon: 'analytics-outline', active: 'analytics' },
  { id: 'profile', label: 'Profil', icon: 'person-circle-outline', active: 'person-circle' },
];
const KASIR = [
  { id: 'Kasir', label: 'Kasir', icon: 'storefront-outline', active: 'storefront' },
  { id: 'Pesanan Aktif', label: 'Pesanan', icon: 'receipt-outline', active: 'receipt' },
  { id: 'Riwayat Transaksi', label: 'Riwayat', icon: 'time-outline', active: 'time' },
  { id: 'Laporan', label: 'Laporan', icon: 'bar-chart-outline', active: 'bar-chart' },
  { id: 'profile', label: 'Profil', icon: 'person-circle-outline', active: 'person-circle' },
];

export default function BottomNavigation({ role, activeTab, onSelect }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const items = String(role).toLowerCase() === 'owner' ? OWNER : KASIR;
  const small = width < 360;

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 5) }]}>
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            style={styles.item}
            onPress={() => onSelect?.(item.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.label}
          >
            <View style={[styles.iconWrap, small && styles.iconWrapSmall, active && styles.iconActive]}>
              <Ionicons name={active ? item.active : item.icon} size={small ? 18 : 20} color={active ? '#FFFFFF' : '#8D7B70'} />
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}
              style={[styles.label, small && styles.labelSmall, active && styles.labelActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%', minHeight: 62, paddingTop: 6, paddingHorizontal: 4,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#EEE6E1',
    elevation: 10, shadowColor: '#52141D', shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06, shadowRadius: 8,
  },
  item: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 1 },
  iconWrap: { width: 36, height: 29, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  iconWrapSmall: { width: 31, height: 27 },
  iconActive: { backgroundColor: '#C62828' },
  label: { color: '#8D7B70', fontSize: 10, fontWeight: '600', textAlign: 'center' },
  labelSmall: { fontSize: 9 },
  labelActive: { color: '#C62828', fontWeight: '800' },
});
