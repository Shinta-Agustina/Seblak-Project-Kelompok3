import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useKasir } from '../context/KasirContext';

export default function Sidebar({
  role = 'kasir',
  activeTab: activeTabProp,
  setActiveTab: setActiveTabProp,
  onLogout,
  onClose,
}) {
  const { user: authUser, profile, logout: authLogout } = useAuth();
  const {
    activeTab: contextActiveTab,
    setActiveTab: contextSetActiveTab,
    orders,
  } = useKasir();

  const navigation = useNavigation();

  const isOwner =
    role === 'owner' ||
    role === 'Owner' ||
    String(profile?.role || '').toLowerCase() === 'owner' ||
    String(authUser?.role || '').toLowerCase() === 'owner';

  const activeTab =
    activeTabProp !== undefined
      ? activeTabProp
      : contextActiveTab;

  const setActiveTab =
    setActiveTabProp || contextSetActiveTab;

  const logout =
    onLogout ||
    (() => {
      if (authLogout) {
        authLogout();
      }
    });

  const activeOrdersCount = orders
    ? orders.filter(
      (order) =>
        order.status === 'Diproses' ||
        order.status === 'Siap Bayar'
    ).length
    : 0;

  const kasirMenuItems = [
    {
      id: 'Kasir',
      label: 'Kasir',
      icon: 'point-of-sale',
    },
    {
      id: 'Pesanan Aktif',
      label: 'Pesanan Aktif',
      icon: 'pending-actions',
      badge: activeOrdersCount > 0 ? activeOrdersCount : null,
    },
    {
      id: 'Riwayat Transaksi',
      label: 'Riwayat Transaksi',
      icon: 'receipt-long',
    },
    {
      id: 'Laporan',
      label: 'Laporan',
      icon: 'bar-chart',
    },
    {
      id: 'profile',
      label: 'Profil Saya',
      icon: 'account-circle',
    },
  ];

  const ownerMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
    },
    {
      id: 'kelola_kasir',
      label: 'Manajemen Kasir',
      icon: 'people',
    },
    {
      id: 'penjualan',
      label: 'Penjualan',
      icon: 'trending-up',
    },
    {
      id: 'stok',
      label: 'Stok Bahan',
      icon: 'inventory-2',
    },
    {
      id: 'pengeluaran',
      label: 'Pengeluaran',
      icon: 'receipt-long',
    },
    {
      id: 'laporan_keuangan',
      label: 'Laporan Keuangan',
      icon: 'assessment',
    },
    {
      id: 'prediksi',
      label: 'Prediksi AI',
      icon: 'analytics',
    },
    {
      id: 'profile',
      label: 'Profil Saya',
      icon: 'account-circle',
    },
  ];

  const menuItems = isOwner
    ? ownerMenuItems
    : kasirMenuItems;

  const handleSelectTab = (tabId) => {
    if (setActiveTab) {
      setActiveTab(tabId);
    }

    // Pada tampilan mobile, tutup laci setelah memilih menu.
    if (onClose) {
      onClose();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.brandContainer}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Ionicons
              name="flame"
              size={22}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.brandTextGroup}>
            <Text style={styles.brandTitle}>
              Seblak Prasmanan
            </Text>
            <Text style={styles.brandSubtitle}>
              {isOwner ? 'Owner Dashboard' : 'Kasir'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.roleBanner}>
        <View
          style={[
            styles.rolePill,
            isOwner && styles.rolePillOwner,
          ]}
        >
          <Text style={styles.rolePillText}>
            {isOwner
              ? '👑 Mode Pemilik (Owner)'
              : '🏪 Mode Kasir (POS)'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.menuScroll}
        contentContainerStyle={styles.menuContent}
      >
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const iconColor = isActive
            ? '#FFFFFF'
            : '#DFB8BC';

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                isActive && styles.menuItemActive,
              ]}
              onPress={() => handleSelectTab(item.id)}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <MaterialIcons
                  name={item.icon}
                  size={20}
                  color={iconColor}
                />

                <Text
                  style={[
                    styles.menuLabel,
                    isActive && styles.menuLabelActive,
                  ]}
                >
                  {item.label}
                </Text>
              </View>

              {item.badge != null && (
                <View
                  style={[
                    styles.badge,
                    isActive
                      ? styles.badgeWhite
                      : styles.badgeRed,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      isActive
                        ? styles.badgeTextRed
                        : styles.badgeTextWhite,
                    ]}
                  >
                    {item.badge}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={logout}
          activeOpacity={0.7}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color="#F2A5A5"
          />
          <Text style={styles.logoutText}>
            Logout ({isOwner ? 'Owner' : 'Kasir'})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 225,
    height: '100%',
    backgroundColor: '#52141D',
    borderRightWidth: 1,
    borderRightColor: '#6B1B26',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  brandContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  brandTextGroup: {
    justifyContent: 'center',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    color: '#DFB8BC',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  roleBanner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  rolePill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  rolePillOwner: {
    backgroundColor: '#9A3412',
    borderWidth: 1,
    borderColor: '#EA580C',
  },
  rolePillText: {
    color: '#F4D4D8',
    fontSize: 10,
    fontWeight: '700',
  },
  menuScroll: {
    flex: 1,
  },
  menuContent: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 4,
  },
  menuItemActive: {
    backgroundColor: '#C62828',
    shadowColor: '#C62828',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    color: '#DFB8BC',
    fontSize: 13,
    fontWeight: '600',
  },
  menuLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeWhite: {
    backgroundColor: '#FFFFFF',
  },
  badgeRed: {
    backgroundColor: '#C62828',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  badgeTextRed: {
    color: '#52141D',
  },
  badgeTextWhite: {
    color: '#FFFFFF',
  },
  footer: {
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  logoutText: {
    color: '#F2A5A5',
    fontSize: 12,
    fontWeight: '600',
  },
});