
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TopHeader({
  onToggleSidebar,
  isSidebarOpen,
  title,
  role,
}) {
  const { width } = useWindowDimensions();

  const isDesktop = width >= 768;
  const compact = width < 380;

  const titles = {
    Kasir: 'Kasir',
    'Pesanan Aktif': 'Pesanan Aktif',
    'Riwayat Transaksi': 'Riwayat Transaksi',
    Laporan: 'Laporan',
    laporan_keuangan: 'Laporan Keuangan',
    dashboard: 'Dashboard',
    penjualan: 'Penjualan',
    stok: 'Stok Bahan',
    pengeluaran: 'Pengeluaran',
    kelola_kasir: 'Manajemen Kasir',
    prediksi: 'Prediksi AI',
    profile: 'Profil Saya',
  };

  const pageTitle = title || titles[role] || 'Kedai Seblak';

  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        {isDesktop && (
          <TouchableOpacity
            style={styles.menuButton}
            onPress={onToggleSidebar}
            activeOpacity={0.75}
            accessibilityLabel={
              isSidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'
            }
          >
            <Ionicons
              name={isSidebarOpen ? 'close' : 'menu'}
              size={25}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        )}

        <View style={styles.titleContainer}>
          <Text
            style={[
              styles.title,
              compact && styles.titleCompact,
            ]}
            numberOfLines={1}
          >
            {pageTitle}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 68,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E8E8',
    elevation: 2,
    zIndex: 10,
  },

  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },

  menuButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#8B0000',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  titleContainer: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#7A0000',
  },

  titleCompact: {
    fontSize: 16,
  },
});
