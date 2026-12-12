import React from 'react';
import { View, Text, StyleSheet, Image, useWindowDimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useKasir } from '../context/KasirContext';

export default function TopHeader({ title, role }) {
  const { width } = useWindowDimensions();
  const { user: authUser, profile } = useAuth();
  const { activeTab } = useKasir();
  const compact = width < 380;

  const userRole = profile?.role
    ? (String(profile.role).toLowerCase() === 'owner' ? 'Owner' : 'Kasir')
    : (role || authUser?.role || 'Kasir');
  const isOwner = userRole === 'Owner';

  const titles = {
    Kasir: isOwner ? 'Simulasi Kasir - POS' : 'Kasir - Point of Sale',
    'Pesanan Aktif': isOwner ? 'Monitoring Pesanan Aktif' : 'Pesanan Aktif',
    'Riwayat Transaksi': 'Riwayat Transaksi',
    Laporan: isOwner ? 'Dashboard Owner - Laporan Penjualan' : 'Laporan Penjualan',
    laporan_keuangan: 'Laporan Keuangan',
    dashboard: 'Dashboard Owner',
    penjualan: 'Penjualan',
    stok: 'Stok Bahan',
    pengeluaran: 'Pengeluaran',
    kelola_kasir: 'Manajemen Kasir',
    prediksi: 'Prediksi AI',
    profile: 'Profil Saya',
  };
  const pageTitle = title || titles[activeTab] || 'Kedai Seblak';
  const displayName = profile?.nama || authUser?.nama || authUser?.name || 'Pengguna';
  const avatarSource = typeof authUser?.avatar === 'string'
    ? { uri: authUser.avatar }
    : authUser?.avatar || (isOwner
      ? { uri: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80' }
      : require('../../assets/images/avatar-kasir.png'));

  return (
    <View style={styles.container}>
      <Text numberOfLines={1} style={[styles.pageTitle, compact && styles.pageTitleCompact]}>{pageTitle}</Text>
      <View style={styles.profileChip}>
        <View style={[styles.avatarContainer, isOwner && styles.avatarOwner]}>
          <Image source={avatarSource} style={styles.avatarImg} resizeMode="cover" />
        </View>
        {!compact && (
          <View style={styles.profileText}>
            <Text numberOfLines={1} style={styles.userName}>{displayName}</Text>
            <Text style={[styles.userRole, isOwner && styles.userRoleOwner]}>{displayName ? userRole : 'Pengguna'}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 58, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#EDE5E0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, gap: 8, zIndex: 10 },
  pageTitle: { flex: 1, minWidth: 0, fontSize: 16, fontWeight: '800', color: '#2C1810' },
  pageTitleCompact: { fontSize: 14 },
  profileChip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 4, paddingHorizontal: 7, borderRadius: 20, backgroundColor: '#FAF5F1', borderWidth: 1, borderColor: '#EFE7E2', maxWidth: 150 },
  avatarContainer: { width: 32, height: 32, borderRadius: 16, overflow: 'hidden', backgroundColor: '#FCE8E8' },
  avatarOwner: { borderWidth: 1.5, borderColor: '#C62828' },
  avatarImg: { width: '100%', height: '100%' },
  profileText: { flexShrink: 1, minWidth: 0 },
  userName: { fontSize: 11, fontWeight: '700', color: '#2C1810' },
  userRole: { fontSize: 10, color: '#8D7B70', fontWeight: '600' },
  userRoleOwner: { color: '#C62828', fontWeight: '800' },
});
