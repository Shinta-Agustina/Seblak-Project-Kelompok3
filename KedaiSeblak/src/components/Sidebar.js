import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useKasir } from '../context/KasirContext';

export default function Sidebar({
  role = 'kasir',
  activeTab: activeTabProp,
  setActiveTab: setActiveTabProp,
  onLogout,
  onClose,
}) {
  const {
    user: authUser,
    profile,
    logout: authLogout,
  } = useAuth();

  const {
    activeTab: contextActiveTab,
    setActiveTab: contextSetActiveTab,
    orders,
  } = useKasir();

  const userRole = String(
    profile?.role || authUser?.role || role
  ).toLowerCase();

  const isOwner = userRole === 'owner';

  const activeTab =
    activeTabProp !== undefined
      ? activeTabProp
      : contextActiveTab;

  const setActiveTab =
    setActiveTabProp || contextSetActiveTab;

  const logout = onLogout || (() => {
    if (authLogout) authLogout();
  });

  const activeOrdersCount = orders
    ? orders.filter(
        order =>
          order.status === 'Diproses' ||
          order.status === 'Siap Bayar'
      ).length
    : 0;

  const ownerMenus = [
    {
      label: 'Dashboard',
      value: 'dashboard',
      icon: 'grid-outline',
    },
    {
      label: 'Manajemen Kasir',
      value: 'kelola_kasir',
      icon: 'people-outline',
    },
    {
      label: 'Penjualan',
      value: 'penjualan',
      icon: 'trending-up-outline',
    },
    {
      label: 'Stok Bahan',
      value: 'stok',
      icon: 'cube-outline',
    },
    {
      label: 'Pengeluaran',
      value: 'pengeluaran',
      icon: 'wallet-outline',
      secondary: true,
    },
    {
      label: 'Laporan Keuangan',
      value: 'laporan_keuangan',
      icon: 'document-text-outline',
      secondary: true,
    },
    {
      label: 'Prediksi AI',
      value: 'prediksi',
      icon: 'analytics-outline',
      secondary: true,
    },
  ];

  const kasirMenus = [
    {
      label: 'Kasir',
      value: 'Kasir',
      icon: 'cart-outline',
    },
    {
      label: 'Pesanan Aktif',
      value: 'Pesanan Aktif',
      icon: 'receipt-outline',
      count: activeOrdersCount,
    },
    {
      label: 'Riwayat Transaksi',
      value: 'Riwayat Transaksi',
      icon: 'time-outline',
    },
    {
      label: 'Laporan',
      value: 'Laporan',
      icon: 'bar-chart-outline',
    },
  ];

  const menus = isOwner ? ownerMenus : kasirMenus;

  const handleMenuPress = value => {
    setActiveTab(value);

    if (onClose) {
      onClose();
    }
  };

  const handleLogout = () => {
    logout();

    if (onClose) {
      onClose();
    }
  };

  return (
    <View style={styles.sidebar}>
      <View style={styles.brandContainer}>
        <View style={styles.logo}>
          <Ionicons
            name="restaurant-outline"
            size={27}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.brandText}>
          <Text style={styles.brandTitle}>
            Kedai Seblak
          </Text>
          <Text style={styles.brandSubtitle}>
            Sistem Manajemen
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.userContainer}>
        <View style={styles.userAvatar}>
          <Ionicons
            name="person-outline"
            size={22}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {profile?.nama ||
              authUser?.nama ||
              authUser?.name ||
              'Pengguna'}
          </Text>

          <Text style={styles.userRole}>
            {isOwner ? 'OWNER' : 'KASIR'}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        MENU UTAMA
      </Text>

      <ScrollView
        style={styles.menuScroll}
        showsVerticalScrollIndicator={false}
      >
        {menus.map(item => {
          const isActive = activeTab === item.value;

          return (
            <TouchableOpacity
              key={item.value}
              style={[
                styles.menuItem,
                isActive && styles.menuItemActive,
                item.secondary && styles.secondaryMenu,
              ]}
              onPress={() => handleMenuPress(item.value)}
              activeOpacity={0.75}
            >
              <Ionicons
                name={item.icon}
                size={20}
                color={isActive ? '#FFFFFF' : '#F2DADA'}
              />

              <Text
                style={[
                  styles.menuLabel,
                  isActive && styles.menuLabelActive,
                ]}
                numberOfLines={1}
              >
                {item.label}
              </Text>

              {item.count > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>
                    {item.count}
                  </Text>
                </View>
              )}

              {isActive && (
                <View style={styles.activeIndicator} />
              )}
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[
            styles.menuItem,
            activeTab === 'profile' && styles.menuItemActive,
          ]}
          onPress={() => handleMenuPress('profile')}
          activeOpacity={0.75}
        >
          <Ionicons
            name="person-circle-outline"
            size={20}
            color={
              activeTab === 'profile'
                ? '#FFFFFF'
                : '#F2DADA'
            }
          />

          <Text
            style={[
              styles.menuLabel,
              activeTab === 'profile' && styles.menuLabelActive,
            ]}
          >
            Profil Saya
          </Text>

          {activeTab === 'profile' && (
            <View style={styles.activeIndicator} />
          )}
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.75}
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color="#FFFFFF"
          />

          <Text style={styles.logoutText}>
            Keluar
          </Text>
        </TouchableOpacity>

        <Text style={styles.version}>
          Kedai Seblak • v1.0.0
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 245,
    height: '100%',
    backgroundColor: '#800000',
    paddingTop: 22,
    paddingHorizontal: 15,
    paddingBottom: 15,
    zIndex: 20,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    marginBottom: 20,
  },

  logo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#A71919',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandText: {
    marginLeft: 11,
  },

  brandTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  brandSubtitle: {
    fontSize: 11,
    color: '#F2DADA',
    marginTop: 3,
  },

  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 12,
  },

  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 12,
    marginBottom: 18,
  },

  userAvatar: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: '#A71919',
    alignItems: 'center',
    justifyContent: 'center',
  },

  userInfo: {
    flex: 1,
    marginLeft: 10,
  },

  userName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  userRole: {
    color: '#F2CACA',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 1,
  },

  sectionTitle: {
    color: '#E8BDBD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginHorizontal: 8,
    marginBottom: 10,
  },

  menuScroll: {
    flex: 1,
  },

  menuItem: {
    minHeight: 47,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 6,
    position: 'relative',
  },

  menuItemActive: {
    backgroundColor: '#B71C1C',
  },

  secondaryMenu: {
    marginTop: 2,
  },

  menuLabel: {
    flex: 1,
    color: '#F5DADA',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 12,
  },

  menuLabelActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  activeIndicator: {
    width: 4,
    height: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    position: 'absolute',
    right: 0,
  },

  countBadge: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: 5,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  countText: {
    color: '#800000',
    fontSize: 10,
    fontWeight: '800',
  },

  footer: {
    marginTop: 10,
  },

  logoutButton: {
    minHeight: 45,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 12,
  },

  version: {
    color: '#E8BDBD',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 14,
  },
});