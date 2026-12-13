
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useKasir } from '../context/KasirContext';

const KASIR_MAIN = [
  { id: 'Kasir', label: 'Kasir', icon: 'storefront-outline' },
  { id: 'Pesanan Aktif', label: 'Pesanan', icon: 'receipt-outline' },
  { id: 'Riwayat Transaksi', label: 'Riwayat', icon: 'time-outline' },
  { id: 'Laporan', label: 'Laporan', icon: 'bar-chart-outline' },
];

const OWNER_MAIN = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { id: 'kelola_kasir', label: 'Kasir', icon: 'people-outline' },
  { id: 'penjualan', label: 'Penjualan', icon: 'trending-up-outline' },
  { id: 'stok', label: 'Stok', icon: 'cube-outline' },
];

const KASIR_MORE = [
  { id: 'profile', label: 'Profil Saya', icon: 'person-circle-outline' },
];

const OWNER_MORE = [
  { id: 'pengeluaran', label: 'Pengeluaran', icon: 'wallet-outline' },
  {
    id: 'laporan_keuangan',
    label: 'Laporan Keuangan',
    icon: 'stats-chart-outline',
  },
  { id: 'prediksi', label: 'Prediksi AI', icon: 'analytics-outline' },
  { id: 'profile', label: 'Profil Saya', icon: 'person-circle-outline' },
];

export default function BottomNavigation({
  role = 'kasir',
  activeTab,
  onChangeTab,
  onLogout,
}) {
  const [moreVisible, setMoreVisible] = useState(false);
  const insets = useSafeAreaInsets();

  const {
    profile,
    user: authUser,
    logout: authLogout,
  } = useAuth();

  const { orders } = useKasir();

  const isOwner =
    String(role || '').toLowerCase() === 'owner' ||
    String(profile?.role || '').toLowerCase() === 'owner' ||
    String(authUser?.role || '').toLowerCase() === 'owner';

  const mainItems = isOwner ? OWNER_MAIN : KASIR_MAIN;
  const moreItems = isOwner ? OWNER_MORE : KASIR_MORE;

  const activeOrdersCount = useMemo(() => {
    if (!Array.isArray(orders)) return 0;

    return orders.filter(
      (order) =>
        order.status === 'Diproses' ||
        order.status === 'Siap Bayar'
    ).length;
  }, [orders]);

  const mainTabIds = mainItems.map((item) => item.id);
  const moreIsActive = !mainTabIds.includes(activeTab);

  const handleSelect = (tabId) => {
    setMoreVisible(false);
    onChangeTab?.(tabId);
  };

  const handleLogout = () => {
    setMoreVisible(false);

    if (typeof onLogout === 'function') {
      onLogout();
      return;
    }

    authLogout?.();
  };

  return (
    <>
      <View
        style={[
          styles.container,
          { paddingBottom: Math.max(insets.bottom, 7) },
        ]}
      >
        {mainItems.map((item) => {
          const isActive = activeTab === item.id;

          const showBadge =
            !isOwner &&
            item.id === 'Pesanan Aktif' &&
            activeOrdersCount > 0;

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.navItem,
                isActive && styles.navItemActive,
              ]}
              onPress={() => handleSelect(item.id)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: isActive }}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={isActive ? '#FFFFFF' : '#F2DADD'}
                />

                {showBadge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {activeOrdersCount > 9
                        ? '9+'
                        : activeOrdersCount}
                    </Text>
                  </View>
                )}
              </View>

              <Text
                numberOfLines={1}
                style={[
                  styles.navLabel,
                  isActive && styles.navLabelActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[
            styles.navItem,
            moreIsActive && styles.navItemActive,
          ]}
          onPress={() => setMoreVisible(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Lainnya"
          accessibilityState={{ selected: moreIsActive }}
        >
          <Ionicons
            name="ellipsis-horizontal-circle-outline"
            size={20}
            color={moreIsActive ? '#FFFFFF' : '#F2DADD'}
          />

          <Text
            style={[
              styles.navLabel,
              moreIsActive && styles.navLabelActive,
            ]}
          >
            Lainnya
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={moreVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMoreVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setMoreVisible(false)}
            accessibilityLabel="Tutup menu lainnya"
          />

          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Menu Lainnya</Text>
                <Text style={styles.sheetSubtitle}>
                  {isOwner
                    ? 'Menu pengelolaan Owner'
                    : 'Menu akun Kasir'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setMoreVisible(false)}
                accessibilityLabel="Tutup"
              >
                <Ionicons name="close" size={21} color="#52141D" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.moreList}
            >
              {moreItems.map((item) => {
                const isActive = activeTab === item.id;

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.moreItem,
                      isActive && styles.moreItemActive,
                    ]}
                    onPress={() => handleSelect(item.id)}
                    activeOpacity={0.75}
                  >
                    <View style={styles.moreItemLeft}>
                      <View
                        style={[
                          styles.moreIconBox,
                          isActive && styles.moreIconBoxActive,
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={20}
                          color={isActive ? '#FFFFFF' : '#C62828'}
                        />
                      </View>

                      <Text
                        style={[
                          styles.moreLabel,
                          isActive && styles.moreLabelActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={17}
                      color={isActive ? '#C62828' : '#A58E86'}
                    />
                  </TouchableOpacity>
                );
              })}

              <View style={styles.separator} />

              <TouchableOpacity
                style={styles.logoutItem}
                onPress={handleLogout}
                activeOpacity={0.75}
              >
                <View style={styles.moreItemLeft}>
                  <View style={styles.logoutIconBox}>
                    <Ionicons
                      name="log-out-outline"
                      size={20}
                      color="#C62828"
                    />
                  </View>

                  <Text style={styles.logoutLabel}>
                    Logout ({isOwner ? 'Owner' : 'Kasir'})
                  </Text>
                </View>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    // Navbar sekarang menjadi bagian layout, bukan menimpa konten.
    width: '100%',
    minHeight: 68,
    backgroundColor: '#52141D',
    borderTopWidth: 1,
    borderTopColor: '#6B1B26',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 5,
    paddingTop: 7,
    zIndex: 10,
    elevation: 8,
  },

  navItem: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    marginHorizontal: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    paddingVertical: 5,
    gap: 3,
  },

  navItemActive: {
    backgroundColor: '#C62828',
    borderWidth: 1,
    borderColor: '#E66B6B',
  },

  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  navLabel: {
    color: '#F2DADD',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },

  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  badge: {
    position: 'absolute',
    top: -7,
    right: -11,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },

  badgeText: {
    color: '#C62828',
    fontSize: 9,
    fontWeight: '900',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 10,
    maxHeight: '75%',
  },

  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#D8C9C3',
    alignSelf: 'center',
    marginBottom: 16,
  },

  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  sheetTitle: {
    color: '#321A16',
    fontSize: 17,
    fontWeight: '800',
  },

  sheetSubtitle: {
    color: '#8D7B70',
    fontSize: 11,
    marginTop: 3,
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FAF1EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  moreList: {
    paddingBottom: 8,
  },

  moreItem: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 5,
  },

  moreItemActive: {
    backgroundColor: '#FFF0F0',
  },

  moreItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  moreIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  moreIconBoxActive: {
    backgroundColor: '#C62828',
  },

  moreLabel: {
    color: '#49332D',
    fontSize: 13,
    fontWeight: '700',
  },

  moreLabelActive: {
    color: '#C62828',
  },

  separator: {
    height: 1,
    backgroundColor: '#EFE7E2',
    marginVertical: 10,
  },

  logoutItem: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#FFF7F6',
  },

  logoutIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFE8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutLabel: {
    color: '#C62828',
    fontSize: 13,
    fontWeight: '800',
  },
});
