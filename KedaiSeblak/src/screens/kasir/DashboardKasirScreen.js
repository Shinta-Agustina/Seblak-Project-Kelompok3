
import { Alert } from '../../utils/dialog';
import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  FlatList,
  Platform,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
  Modal,
} from 'react-native';

import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useKasir } from '../../context/KasirContext';
import { getMenus } from '../../services/menuService';

import {
  SPICE_LEVELS,
  BROTH_OPTIONS,
} from '../../data/mockData';

import formatCurrency from '../../utils/formatCurrency';
import Sidebar from '../../components/Sidebar';
import TopHeader from '../../components/TopHeader';
import BottomNavigation from '../../components/BottomNavigation';
import ProfileScreen from '../ProfileScreen';
import ToppingCard from '../../components/ToppingCard';
import PaymentModal from '../../components/PaymentModal';
import ReceiptModal from '../../components/ReceiptModal';

import PesananAktifScreen from './PesananAktifScreen';
import RiwayatTransaksiScreen from './RiwayatTransaksiScreen';
import LaporanScreen from './LaporanPenjualanScreen';

export default function DashboardKasirScreen({ navigation }) {
  const { width } = useWindowDimensions();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const [paymentVisible, setPaymentVisible] = useState(false);
  const [receiptVisible, setReceiptVisible] = useState(false);

  const [currentOrderPayload, setCurrentOrderPayload] = useState(null);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [pendingReceipt, setPendingReceipt] = useState(null);

  const [supabaseToppings, setSupabaseToppings] = useState([]);
  const [menuLoadError, setMenuLoadError] = useState('');
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuReloadKey, setMenuReloadKey] = useState(0);

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const {
    activeTab,
    setActiveTab,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    resetCart,
    getTotalPrice,
    getTotalItemsCount,
    selectedKuah,
    setSelectedKuah,
    selectedLevel,
    setSelectedLevel,
    selectedOrderType,
    setSelectedOrderType,
    catatan,
    setCatatan,
    activeCategory,
    setActiveCategory,
    user,
  } = useKasir();

  const safeCart = Array.isArray(cart) ? cart : [];

  // ==========================================
  // JUDUL HALAMAN
  // ==========================================

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'Kasir':
        return 'Kasir';
      case 'Pesanan Aktif':
        return 'Pesanan Aktif';
      case 'Riwayat Transaksi':
        return 'Riwayat Transaksi';
      case 'Laporan':
        return 'Laporan Penjualan';
      case 'profile':
        return 'Profil Saya';
      default:
        return 'Kasir';
    }
  };

  // ==========================================
  // NAVIGASI
  // ==========================================

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setMobileCartOpen(false);
  };

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  // ==========================================
  // MEMBUKA STRUK DARI PESANAN AKTIF / RIWAYAT
  // ==========================================

  const handleOpenReceiptFromHistory = useCallback((transaction) => {
    if (!transaction) {
      Alert.alert(
        'Transaksi Tidak Ditemukan',
        'Data transaksi tidak tersedia.'
      );
      return;
    }

    setLastTransaction(transaction);
    setReceiptVisible(true);
  }, []);

  // ==========================================
  // MENAMPILKAN STRUK SETELAH PEMBAYARAN
  // ==========================================

  useEffect(() => {
    if (paymentVisible || !pendingReceipt) return;

    setLastTransaction(pendingReceipt);
    setReceiptVisible(true);
    setPendingReceipt(null);
    setCurrentOrderPayload(null);
  }, [paymentVisible, pendingReceipt]);

  // ==========================================
  // KATEGORI TOPPING
  // ==========================================

  const toppingCategories = [
    'Semua',
    'Seafood',
    'Sayuran',
    'Mie',
    'Kerupuk',
    'Olahan Protein',
  ];

  // ==========================================
  // LOAD MENU SUPABASE
  // ==========================================

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const loadMenus = async () => {
        try {
          setMenuLoading(true);
          setMenuLoadError('');

          const rows = await getMenus({
            includeInactive: false,
          });

          console.log(
            'HASIL MENU DARI SUPABASE:',
            JSON.stringify(rows, null, 2)
          );

          if (mounted) {
            setSupabaseToppings(Array.isArray(rows) ? rows : []);
          }
        } catch (error) {
          if (mounted) {
            setMenuLoadError(
              error.message || 'Gagal memuat menu.'
            );
          }
        } finally {
          if (mounted) {
            setMenuLoading(false);
          }
        }
      };

      loadMenus();

      return () => {
        mounted = false;
      };
    }, [menuReloadKey])
  );

  // ==========================================
  // MEMASTIKAN KATEGORI MASIH TERSEDIA
  // ==========================================

  useEffect(() => {
    if (!toppingCategories.includes(activeCategory)) {
      setActiveCategory('Semua');
    }
  }, [activeCategory, setActiveCategory]);

  // ==========================================
  // FILTER TOPPING
  // ==========================================

  const filteredToppings = supabaseToppings
    .filter((item) => {
      if (activeCategory === 'Semua') {
        return true;
      }

      return item.kategori === activeCategory;
    })
    .map((item) => ({
      ...item,
      berat: item.berat || 'pcs',
      satuan: item.satuan || 'pcs',
    }));

  const total = Number(getTotalPrice()) || 0;
  const totalItemsCount = Number(getTotalItemsCount()) || 0;

  // ==========================================
  // MEMBUKA PEMBAYARAN
  // ==========================================

  const handleOpenPayment = () => {
    if (safeCart.length === 0) {
      Alert.alert(
        'Keranjang Kosong',
        'Silakan pilih minimal satu topping terlebih dahulu.'
      );
      return;
    }

    const items = safeCart.map((item) => {
      const price = Number(item.harga ?? item.price ?? 0);
      const qty = Number(item.qty ?? 1);
      const name = item.nama || item.name || 'Item';

      return {
        id: item.id,
        name,
        nama: name,
        qty,
        price,
        harga: price,
        berat: item.berat || item.satuan || 'pcs',
        satuan: item.satuan || item.berat || 'pcs',
        subtotal: price * qty,
      };
    });

    const orderTotal = items.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const hasInvalidItem = items.some((item) => {
      return (
        !Number.isFinite(item.price) ||
        item.price < 0 ||
        !Number.isFinite(item.qty) ||
        item.qty <= 0 ||
        !Number.isFinite(item.subtotal)
      );
    });

    if (
      items.length === 0 ||
      hasInvalidItem ||
      !Number.isFinite(orderTotal) ||
      orderTotal <= 0
    ) {
      Alert.alert(
        'Total Tidak Valid',
        'Periksa kembali harga dan jumlah setiap topping.'
      );
      return;
    }

    const now = new Date();

    const timeStr = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const dateStr = now.toLocaleDateString('id-ID');

    const payload = {
      orderNo: `TRX-${Date.now()}`,
      orderType: selectedOrderType || 'Dine In',
      tableNo: selectedOrderType || 'Dine In',
      time: timeStr,
      date: dateStr,
      kuah: selectedKuah,
      pedas: selectedLevel,
      catatan: (catatan || '').trim(),
      items,
      total: orderTotal,
      kasir: user?.name || user?.nama || 'Kasir',
    };

    setCurrentOrderPayload(payload);
    setPaymentVisible(true);
  };

  // ==========================================
  // PEMBAYARAN BERHASIL
  // ==========================================

  const handleCheckoutSuccess = (txData) => {
    if (!txData) {
      Alert.alert(
        'Transaksi Tidak Ditemukan',
        'Data pembayaran tidak tersedia. Silakan coba kembali.'
      );
      return;
    }

    const fallbackOrder = currentOrderPayload || {};

    const transactionItems = Array.isArray(txData.items)
      ? txData.items
      : Array.isArray(fallbackOrder.items)
        ? fallbackOrder.items
        : [];

    const transactionTotal = Number(
      txData.total ?? fallbackOrder.total ?? 0
    );

    if (
      transactionItems.length === 0 ||
      !Number.isFinite(transactionTotal) ||
      transactionTotal <= 0
    ) {
      Alert.alert(
        'Data Transaksi Tidak Valid',
        'Data pesanan tidak lengkap sehingga struk tidak dapat ditampilkan.'
      );
      return;
    }

    const completedTransaction = {
      ...fallbackOrder,
      ...txData,

      orderNo:
        txData.orderNo ||
        txData.nomor_transaksi ||
        fallbackOrder.orderNo ||
        `TRX-${Date.now()}`,

      orderType:
        txData.orderType ||
        txData.tipe_pesanan ||
        fallbackOrder.orderType ||
        'Dine In',

      tableNo:
        txData.tableNo ||
        fallbackOrder.tableNo ||
        'Dine In',

      date: txData.date || fallbackOrder.date || '-',
      time: txData.time || fallbackOrder.time || '-',

      kuah: txData.kuah ?? fallbackOrder.kuah ?? '-',
      pedas: txData.pedas ?? fallbackOrder.pedas ?? 0,

      catatan:
        txData.catatan ??
        fallbackOrder.catatan ??
        '',

      items: transactionItems,
      total: transactionTotal,

      method:
        txData.method ||
        txData.metode ||
        txData.metode_pembayaran ||
        txData.paymentMethod ||
        '-',

      cashPaid: Number(
        txData.cashPaid ??
        txData.uangDiterima ??
        txData.uang_diterima ??
        0
      ),

      change: Number(
        txData.change ??
        txData.kembalian ??
        0
      ),

      kasir:
        txData.kasir ||
        txData.nama_kasir ||
        fallbackOrder.kasir ||
        user?.name ||
        user?.nama ||
        'Kasir',

      status: txData.status || 'Lunas',
    };

    setPaymentVisible(false);
    setMobileCartOpen(false);
    setPendingReceipt(completedTransaction);
  };

  // ==========================================
  // MENUTUP MODAL PEMBAYARAN
  // ==========================================

  const handleClosePayment = () => {
    setPaymentVisible(false);
    setCurrentOrderPayload(null);
    setPendingReceipt(null);
  };

  // ==========================================
  // MENUTUP MODAL STRUK
  // ==========================================

  const handleCloseReceipt = () => {
    setReceiptVisible(false);
    setLastTransaction(null);
  };

  // ==========================================
  // PESANAN BARU
  // ==========================================

  const handleNewOrder = () => {
    setReceiptVisible(false);
    setLastTransaction(null);
    setCurrentOrderPayload(null);
    setPendingReceipt(null);

    resetCart();
    setCatatan('');

    if (setActiveTab) {
      setActiveTab('Kasir');
    }
  };

  // ==========================================
  // RESET KERANJANG
  // ==========================================

  const handleResetCart = () => {
    Alert.alert(
      'Reset Pesanan',
      'Yakin ingin menghapus semua item dari keranjang?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetCart();
            setCatatan('');
          },
        },
      ]
    );
  };

  // ==========================================
  // PANEL PESANAN
  // ==========================================

  const renderOrderPanel = () => (
    <View style={styles.orderPanel}>
      <View style={styles.orderHeader}>
        <View style={styles.orderHeaderInfo}>
          <Text style={styles.orderTitle}>
            Pesanan Saat Ini
          </Text>

          <Text style={styles.orderSubtitle}>
            {totalItemsCount} item dipilih ({selectedOrderType || 'Dine In'})
          </Text>
        </View>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={handleResetCart}
          activeOpacity={0.7}
        >
          <Ionicons
            name="refresh"
            size={14}
            color="#C62828"
          />
          <Text style={styles.resetBtnText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.mejaSelectBox}>
        <Text style={styles.mejaSelectLabel}>
          Tipe Pesanan
        </Text>

        <View style={styles.orderTypeRow}>
          {['Dine In', 'Takeaway'].map((type) => {
            const isSelected = selectedOrderType === type;

            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.orderTypePill,
                  isSelected && styles.orderTypePillActive,
                ]}
                onPress={() => setSelectedOrderType(type)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.orderTypePillText,
                    isSelected && styles.orderTypePillTextActive,
                  ]}
                >
                  {type === 'Dine In'
                    ? 'Dine In'
                    : 'Bungkus (Takeaway)'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.thText, styles.numberColumn]}>
          No
        </Text>
        <Text style={[styles.thText, styles.itemNameColumn]}>
          Item
        </Text>
        <Text style={[styles.thText, styles.qtyControlRow]}>
          Jumlah
        </Text>
        <Text style={[styles.thText, styles.itemPriceColumn]}>
          Harga
        </Text>
      </View>

      <FlatList
        style={styles.orderItemsScroll}
        data={safeCart}
        keyExtractor={(item, index) => String(item.id ?? index)}
        showsVerticalScrollIndicator
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyCartBox}>
            <MaterialCommunityIcons
              name="bowl-mix-outline"
              size={32}
              color="#C62828"
              style={styles.emptyCartIcon}
            />
            <Text style={styles.emptyCartTitle}>
              Belum ada topping dipilih
            </Text>
            <Text style={styles.emptyCartSub}>
              Pilih topping dari katalog menu terlebih dahulu.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const itemPrice = Number(
            item.harga ?? item.price ?? 0
          );

          const qty = Number(item.qty ?? 1);
          const itemName = item.nama || item.name || 'Item';

          return (
            <View style={styles.orderRow}>
              <Text style={[styles.tdText, styles.numberColumn]}>
                {index + 1}
              </Text>

              <View style={styles.itemNameColumn}>
                <Text style={styles.itemNameText}>
                  {itemName}
                </Text>

                <Text style={styles.itemWeightText}>
                  {item.berat || item.satuan || 'pcs'}
                </Text>
              </View>

              <View style={styles.qtyControlRow}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateCartQty(item.id, -1)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="remove"
                    size={13}
                    color="#C62828"
                  />
                </TouchableOpacity>

                <Text style={styles.qtyNumberText}>
                  {qty}
                </Text>

                <TouchableOpacity
                  style={[styles.qtyBtn, styles.qtyBtnAdd]}
                  onPress={() => addToCart(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="add"
                    size={13}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.itemPriceColumn}>
                <Text style={styles.itemPriceText}>
                  {formatCurrency(itemPrice * qty)}
                </Text>

                <TouchableOpacity
                  onPress={() => removeFromCart(item.id)}
                  style={styles.removeItemButton}
                  activeOpacity={0.7}
                >
                  <Text style={styles.removeItemText}>
                    Hapus
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.specsContainer}>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>Kuah</Text>
          <Text style={styles.specValue}>
            {selectedKuah || '-'}
          </Text>
        </View>

        <View style={styles.specItem}>
          <Text style={styles.specLabel}>Level Pedas</Text>

          <View style={styles.specChiliRow}>
            {Number(selectedLevel) === 0 ? (
              <Text style={styles.specChiliMuted}>
                0 Cabai
              </Text>
            ) : (
              Array.from({
                length: Math.max(
                  0,
                  Number(selectedLevel) || 0
                ),
              }).map((_, index) => (
                <Text key={index} style={styles.chiliEmoji}>
                  🌶️
                </Text>
              ))
            )}
          </View>
        </View>
      </View>

      <View style={styles.notesContainer}>
        <Text style={styles.notesLabel}>
          Catatan (opsional)
        </Text>

        <TextInput
          style={styles.notesInput}
          placeholder="Contoh: tambah bawang, tanpa sayur"
          placeholderTextColor="#B0A097"
          value={catatan}
          onChangeText={setCatatan}
          multiline
          maxLength={250}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.checkoutButton,
          safeCart.length === 0 &&
          styles.checkoutButtonDisabled,
        ]}
        onPress={handleOpenPayment}
        activeOpacity={0.85}
        disabled={safeCart.length === 0}
      >
        <View style={styles.checkoutBtnLeft}>
          <Ionicons
            name="calculator-outline"
            size={19}
            color="#FFFFFF"
          />
          <Text style={styles.checkoutBtnText}>
            Hitung Total
          </Text>
        </View>

        <Text style={styles.checkoutBtnAmount}>
          {formatCurrency(total)}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // TAMPILAN UTAMA
  // ==========================================

  return (
    <View
      style={[
        styles.container,
        Platform.OS === 'web' && {
          height: '100dvh',
          maxHeight: '100dvh',
        },
      ]}
    >
      {/* SIDEBAR DESKTOP */}
      {!isMobile && sidebarOpen && (
        <Sidebar
          role="kasir"
          activeTab={activeTab}
          setActiveTab={handleChangeTab}
          isMobile={false}
        />
      )}

      <View style={styles.mainWrapper}>
        {/* HEADER */}
        <TopHeader
          onToggleSidebar={() => {
            setSidebarOpen((previous) => !previous);
          }}
          isSidebarOpen={sidebarOpen}
          title={getHeaderTitle()}
          role="Kasir"
        />

        {/* PROFIL */}
        {activeTab === 'profile' && (
          <ProfileScreen />
        )}

        {/* PESANAN AKTIF */}
        {activeTab === 'Pesanan Aktif' && (
          <PesananAktifScreen
            onOpenDetail={handleOpenReceiptFromHistory}
          />
        )}

        {/* RIWAYAT TRANSAKSI */}
        {activeTab === 'Riwayat Transaksi' && (
          <RiwayatTransaksiScreen
            onOpenReceipt={handleOpenReceiptFromHistory}
          />
        )}

        {/* LAPORAN */}
        {activeTab === 'Laporan' && (
          <LaporanScreen />
        )}

        {/* HALAMAN KASIR */}
        {activeTab === 'Kasir' && (
          <View style={styles.posContainer}>
            <View
              style={[
                styles.posInner,
                !isMobile &&
                !isTablet &&
                styles.posRowLayout,
              ]}
            >
              <ScrollView
                style={styles.catalogColumn}
                contentContainerStyle={[
                  styles.catalogScrollContent,
                  isMobile && {
                    paddingHorizontal: 14,
                    paddingBottom: 24,
                  },
                ]}
                showsVerticalScrollIndicator={false}
              >
                {/* LEVEL KEPEDASAN */}
                <View style={styles.customSectionBox}>
                  <Text style={styles.customSectionTitle}>
                    Level Kepedasan
                  </Text>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.levelsRow}
                  >
                    {SPICE_LEVELS.map((spice) => {
                      const isSelected =
                        selectedLevel === spice.level;

                      return (
                        <TouchableOpacity
                          key={spice.level}
                          style={[
                            styles.levelCard,
                            isSelected &&
                            styles.levelCardActive,
                          ]}
                          onPress={() =>
                            setSelectedLevel(spice.level)
                          }
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.levelNumber,
                              isSelected &&
                              styles.levelNumberActive,
                            ]}
                          >
                            {spice.level}
                          </Text>

                          <View style={styles.chiliIconsRow}>
                            {spice.chilis === 0 ? (
                              <Ionicons
                                name="leaf-outline"
                                size={14}
                                color="#A09088"
                              />
                            ) : (
                              Array.from({
                                length: spice.chilis,
                              }).map((_, index) => (
                                <Text
                                  key={index}
                                  style={styles.chiliEmoji}
                                >
                                  🌶️
                                </Text>
                              ))
                            )}
                          </View>

                          <Text
                            style={[
                              styles.levelLabel,
                              isSelected &&
                              styles.levelLabelActive,
                            ]}
                          >
                            {spice.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* PILIHAN KUAH */}
                <View style={styles.customSectionBox}>
                  <Text style={styles.customSectionTitle}>
                    Pilihan Kuah
                  </Text>

                  <View style={styles.brothPillsRow}>
                    {BROTH_OPTIONS.map((broth) => {
                      const isSelected = selectedKuah === broth;

                      return (
                        <TouchableOpacity
                          key={broth}
                          style={[
                            styles.brothPill,
                            isSelected &&
                            styles.brothPillActive,
                          ]}
                          onPress={() => setSelectedKuah(broth)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.brothPillText,
                              isSelected &&
                              styles.brothPillTextActive,
                            ]}
                          >
                            {broth}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* FILTER KATEGORI TOPPING */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoryScroll}
                >
                  {toppingCategories.map((category) => {
                    const isActive = activeCategory === category;

                    return (
                      <TouchableOpacity
                        key={category}
                        style={[
                          styles.catPill,
                          isActive && styles.catPillActive,
                        ]}
                        onPress={() => setActiveCategory(category)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.catPillText,
                            isActive &&
                            styles.catPillTextActive,
                          ]}
                        >
                          {category}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* JUDUL TOPPING */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>
                    Pilih Topping
                  </Text>

                  <Text style={styles.sectionSubHint}>
                    Pilih topping sesuai pesanan pelanggan.
                  </Text>
                </View>

                {/* DATA TOPPING */}
                {menuLoading ? (
                  <View style={styles.menuMessageBox}>
                    <Text style={styles.menuMessageText}>
                      Memuat menu dari database...
                    </Text>
                  </View>
                ) : menuLoadError ? (
                  <View style={styles.menuMessageBox}>
                    <Text style={styles.menuErrorText}>
                      {menuLoadError}
                    </Text>

                    <TouchableOpacity
                      style={styles.menuRetryButton}
                      onPress={() => {
                        setMenuReloadKey((value) => value + 1);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.menuRetryButtonText}>
                        Muat Ulang
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : filteredToppings.length === 0 ? (
                  <View style={styles.menuMessageBox}>
                    <Text style={styles.menuMessageText}>
                      {supabaseToppings.length === 0
                        ? 'Belum ada menu aktif di database.'
                        : 'Belum ada menu pada kategori ini.'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.toppingsGrid}>
                    {filteredToppings.map((item) => {
                      const cartItem = safeCart.find(
                        (cartEntry) => cartEntry.id === item.id
                      );

                      return (
                        <View
                          key={item.id}
                          style={[
                            styles.toppingCardWrapper,
                            isMobile && { width: '48.5%' },
                          ]}
                        >
                          <ToppingCard
                            item={item}
                            quantity={cartItem ? cartItem.qty : 0}
                            onAdd={() => addToCart(item)}
                            onRemove={() =>
                              updateCartQty(item.id, -1)
                            }
                          />
                        </View>
                      );
                    })}
                  </View>
                )}
              </ScrollView>

              {/* PANEL PESANAN DESKTOP */}
              {!isMobile && (
                <View
                  style={[
                    styles.orderColumnContainer,
                    isTablet &&
                    styles.orderColumnTablet,
                  ]}
                >
                  {renderOrderPanel()}
                </View>
              )}
            </View>

            {/* RINGKASAN KERANJANG MOBILE */}
            {isMobile && (
              <View style={styles.mobileBottomBar}>
                <View style={styles.mobileCartSummary}>
                  <Text style={styles.mobileCartCount}>
                    {totalItemsCount} item ({selectedOrderType || 'Dine In'})
                  </Text>

                  <Text style={styles.mobileCartTotal}>
                    {formatCurrency(total)}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.mobileViewCartBtn,
                    safeCart.length === 0 &&
                    styles.mobileViewCartBtnDisabled,
                  ]}
                  onPress={() => {
                    if (safeCart.length > 0) {
                      setMobileCartOpen(true);
                    } else {
                      Alert.alert(
                        'Pilih Topping',
                        'Silakan pilih topping terlebih dahulu.'
                      );
                    }
                  }}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name="cart-outline"
                    size={18}
                    color="#FFFFFF"
                  />

                  <Text style={styles.mobileViewCartBtnText}>
                    Lihat Pesanan ({totalItemsCount})
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* MODAL KERANJANG MOBILE */}
            {isMobile && (
              <Modal
                visible={mobileCartOpen}
                animationType="slide"
                transparent
                onRequestClose={() =>
                  setMobileCartOpen(false)
                }
              >
                <View style={styles.mobileModalOverlay}>
                  <TouchableOpacity
                    style={styles.mobileModalBackdrop}
                    onPress={() =>
                      setMobileCartOpen(false)
                    }
                    activeOpacity={1}
                  />

                  <View style={styles.mobileModalContent}>
                    <View style={styles.mobileSheetHeader}>
                      <View style={styles.sheetHandle} />

                      <TouchableOpacity
                        style={styles.sheetCloseBtn}
                        onPress={() =>
                          setMobileCartOpen(false)
                        }
                      >
                        <Ionicons
                          name="chevron-down"
                          size={24}
                          color="#6B625D"
                        />
                      </TouchableOpacity>
                    </View>

                    {renderOrderPanel()}
                  </View>
                </View>
              </Modal>
            )}
          </View>
        )}

        {/* NAVIGASI BAWAH MOBILE */}
        {isMobile && (
          <BottomNavigation
            role="kasir"
            activeTab={activeTab}
            onChangeTab={handleChangeTab}
          />
        )}
      </View>

      {/* MODAL PEMBAYARAN */}
      <PaymentModal
        visible={paymentVisible}
        onClose={handleClosePayment}
        transactionData={currentOrderPayload}
        onSuccessPayment={handleCheckoutSuccess}
      />

      {/* MODAL STRUK */}
      <ReceiptModal
        visible={receiptVisible}
        transactionData={lastTransaction}
        onClose={handleCloseReceipt}
        onNewOrder={handleNewOrder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8F5F2',
    position: 'relative',
  },

  mainWrapper: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    width: '100%',
    flexDirection: 'column',
  },

  posContainer: {
    flex: 1,
    minHeight: 0,
  },

  posInner: {
    flex: 1,
    minHeight: 0,
  },

  posRowLayout: {
    flexDirection: 'row',
  },

  catalogColumn: {
    flex: 1,
    minWidth: 0,
  },

  catalogScrollContent: {
    padding: 16,
    paddingBottom: 50,
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginBottom: 10,
    flexWrap: 'wrap',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2C1810',
    letterSpacing: 0.2,
  },

  sectionSubHint: {
    fontSize: 11,
    color: '#8D7B70',
    fontWeight: '500',
  },

  categoryScroll: {
    gap: 8,
    paddingBottom: 12,
  },

  catPill: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DCD4',
  },

  catPillActive: {
    backgroundColor: '#C62828',
    borderColor: '#C62828',
  },

  catPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7E6E67',
  },

  catPillTextActive: {
    color: '#FFFFFF',
  },

  toppingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  toppingCardWrapper: {
    width: '31.8%',
    marginBottom: 10,
  },

  menuMessageBox: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    marginBottom: 16,
  },

  menuMessageText: {
    fontSize: 12,
    color: '#8D7B70',
    textAlign: 'center',
  },

  menuErrorText: {
    fontSize: 12,
    color: '#C62828',
    textAlign: 'center',
    marginBottom: 10,
  },

  menuRetryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#C62828',
  },

  menuRetryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  customSectionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    elevation: 1,
    shadowColor: '#4A2A22',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    marginBottom: 14,
  },

  customSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2C1810',
    marginBottom: 10,
  },

  levelsRow: {
    gap: 8,
    paddingVertical: 4,
  },

  levelCard: {
    width: 82,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#FAF5F1',
    borderWidth: 1,
    borderColor: '#EFE7E2',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  levelCardActive: {
    backgroundColor: '#FDECEC',
    borderColor: '#C62828',
  },

  levelNumber: {
    fontSize: 15,
    fontWeight: '900',
    color: '#3D2820',
  },

  levelNumberActive: {
    color: '#C62828',
  },

  chiliIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    minHeight: 18,
  },

  chiliEmoji: {
    fontSize: 12,
  },

  levelLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#8D7B70',
    textAlign: 'center',
  },

  levelLabelActive: {
    color: '#C62828',
    fontWeight: '700',
  },

  brothPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  brothPill: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FAF5F1',
    borderWidth: 1,
    borderColor: '#EFE7E2',
  },

  brothPillActive: {
    backgroundColor: '#C62828',
    borderColor: '#C62828',
  },

  brothPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6F5C53',
  },

  brothPillTextActive: {
    color: '#FFFFFF',
  },

  orderColumnContainer: {
    width: 360,
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 1,
    borderLeftColor: '#EDE5DF',
  },

  orderColumnTablet: {
    width: 320,
  },

  orderPanel: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 16,
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  orderHeaderInfo: {
    flex: 1,
  },

  orderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2C1810',
  },

  orderSubtitle: {
    fontSize: 11,
    color: '#8D7B70',
    marginTop: 2,
  },

  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 6,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: '#F8B4B4',
  },

  resetBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C62828',
  },

  mejaSelectBox: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5ECE6',
  },

  mejaSelectLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4A3028',
    marginBottom: 5,
  },

  orderTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },

  orderTypePill: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#FAF5F1',
    borderWidth: 1,
    borderColor: '#EFE7E2',
    alignItems: 'center',
  },

  orderTypePillActive: {
    backgroundColor: '#C62828',
    borderColor: '#C62828',
  },

  orderTypePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6F5C53',
  },

  orderTypePillTextActive: {
    color: '#FFFFFF',
  },

  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7E2',
    backgroundColor: '#FCFAF8',
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 4,
  },

  thText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8D7B70',
  },

  numberColumn: {
    width: 24,
    textAlign: 'center',
  },

  itemNameColumn: {
    flex: 1,
    paddingHorizontal: 6,
  },

  qtyControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    width: 75,
  },

  itemPriceColumn: {
    width: 85,
    alignItems: 'flex-end',
  },

  orderItemsScroll: {
    flex: 1,
    minHeight: 0,
  },

  emptyCartBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    gap: 6,
  },

  emptyCartIcon: {
    opacity: 0.8,
  },

  emptyCartTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3D2820',
  },

  emptyCartSub: {
    fontSize: 11,
    color: '#8D7B70',
    textAlign: 'center',
  },

  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5ECE6',
    paddingHorizontal: 4,
  },

  tdText: {
    fontSize: 12,
    color: '#3D2820',
  },

  itemNameText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C1810',
  },

  itemWeightText: {
    fontSize: 10,
    color: '#8D7B70',
  },

  qtyBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F8B4B4',
  },

  qtyBtnAdd: {
    backgroundColor: '#C62828',
    borderColor: '#C62828',
  },

  qtyNumberText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2C1810',
    minWidth: 16,
    textAlign: 'center',
  },

  itemPriceText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2C1810',
  },

  removeItemButton: {
    marginTop: 2,
  },

  removeItemText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D32F2F',
  },

  specsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FAF5F1',
    borderRadius: 10,
    padding: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  specItem: {
    flex: 1,
    alignItems: 'center',
  },

  specLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8D7B70',
    marginBottom: 3,
  },

  specValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2C1810',
  },

  specChiliRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 16,
  },

  specChiliMuted: {
    fontSize: 11,
    color: '#8D7B70',
  },

  notesContainer: {
    marginBottom: 12,
  },

  notesLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4A3028',
    marginBottom: 4,
  },

  notesInput: {
    backgroundColor: '#FAF5F1',
    borderWidth: 1,
    borderColor: '#EFE7E2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    color: '#2C1810',
    minHeight: 40,
    textAlignVertical: 'top',
  },

  checkoutButton: {
    flexDirection: 'row',
    backgroundColor: '#C62828',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },

  checkoutButtonDisabled: {
    backgroundColor: '#D1B8B3',
  },

  checkoutBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },

  checkoutBtnAmount: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },

  // BAR KERANJANG DI ATAS NAVIGASI MOBILE
  mobileBottomBar: {
    width: '100%',
    flexShrink: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#EFE7E2',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  mobileCartSummary: {
    flex: 1,
  },

  mobileCartCount: {
    fontSize: 11,
    color: '#8D7B70',
    fontWeight: '600',
  },

  mobileCartTotal: {
    fontSize: 15,
    fontWeight: '900',
    color: '#2C1810',
  },

  mobileViewCartBtn: {
    flexDirection: 'row',
    backgroundColor: '#C62828',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    gap: 6,
  },

  mobileViewCartBtnDisabled: {
    backgroundColor: '#D1B8B3',
  },

  mobileViewCartBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },

  mobileModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },

  mobileModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  mobileModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '85%',
    maxHeight: '85%',
    width: '100%',
    paddingBottom: Platform.OS === 'web' ? 20 : 28,
    overflow: 'hidden',
  },

  mobileSheetHeader: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    position: 'relative',
  },

  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1B8B3',
    marginBottom: 4,
  },

  sheetCloseBtn: {
    position: 'absolute',
    right: 12,
    top: 4,
    width: 42,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
