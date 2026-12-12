
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, profile, logout, loading } = useAuth();
  const [processing, setProcessing] = useState(false);

  const name =
    user?.nama ||
    profile?.nama ||
    user?.name ||
    'Pengguna';

  const email =
    user?.email ||
    profile?.email ||
    '-';

  const role =
    String(user?.role || profile?.role || 'Kasir')
      .toLowerCase() === 'owner'
      ? 'Owner'
      : 'Kasir';

  const avatar =
    typeof user?.avatar === 'string'
      ? { uri: user.avatar }
      : user?.avatar;

  const handleLogout = () => {
    if (processing || loading) return;

    Alert.alert(
      'Konfirmasi Logout',
      'Apakah kamu yakin ingin keluar dari akun ini?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessing(true);

              if (typeof logout !== 'function') {
                throw new Error(
                  'Fungsi logout tidak ditemukan.'
                );
              }

              await logout();

              // AppNavigator akan menampilkan halaman Login
              // setelah sesi Supabase berhasil dihapus.
            } catch (error) {
              Alert.alert(
                'Logout Gagal',
                error?.message ||
                  'Terjadi kesalahan saat keluar dari akun.'
              );
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  const isLoading = processing || loading;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        <Text style={styles.title}>Profil Saya</Text>
        <Text style={styles.subtitle}>
          Informasi akun Kedai Seblak
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarRing}>
          {avatar ? (
            <Image
              source={avatar}
              style={styles.avatar}
            />
          ) : (
            <Ionicons
              name="person"
              size={38}
              color="#C62828"
            />
          )}
        </View>

        <Text style={styles.name}>{name}</Text>

        <View style={styles.rolePill}>
          <Ionicons
            name={
              role === 'Owner'
                ? 'shield-checkmark'
                : 'person'
            }
            size={14}
            color="#C62828"
          />

          <Text style={styles.roleText}>
            {role}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>
          Informasi Akun
        </Text>

        <InfoRow
          icon="person-outline"
          label="Nama pengguna"
          value={name}
        />

        <InfoRow
          icon="mail-outline"
          label="Email"
          value={email}
        />

        <InfoRow
          icon="shield-checkmark-outline"
          label="Hak akses"
          value={role}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.logoutButton,
          isLoading && styles.logoutDisabled,
        ]}
        onPress={handleLogout}
        disabled={isLoading}
        activeOpacity={0.8}
      >
        {isLoading ? (
          <ActivityIndicator
            color="#FFFFFF"
            size="small"
          />
        ) : (
          <Ionicons
            name="log-out-outline"
            size={19}
            color="#FFFFFF"
          />
        )}

        <Text style={styles.logoutText}>
          {isLoading
            ? 'Memproses Logout...'
            : 'Logout'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons
          name={icon}
          size={18}
          color="#C62828"
        />
      </View>

      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>
          {label}
        </Text>

        <Text style={styles.infoValue}>
          {value || '-'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F5F2',
  },

  content: {
    padding: 18,
    paddingBottom: 35,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },

  heading: {
    marginBottom: 16,
  },

  title: {
    color: '#2C1810',
    fontSize: 21,
    fontWeight: '800',
  },

  subtitle: {
    color: '#8D7B70',
    fontSize: 12,
    marginTop: 4,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFE7E2',
    marginBottom: 14,
  },

  avatarRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#FCE8E8',
    borderWidth: 3,
    borderColor: '#F4C6C6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },

  avatar: {
    width: '100%',
    height: '100%',
  },

  name: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2C1810',
    textAlign: 'center',
  },

  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FCE8E8',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 9,
  },

  roleText: {
    color: '#C62828',
    fontWeight: '800',
    fontSize: 11,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    marginBottom: 14,
  },

  sectionTitle: {
    color: '#2C1810',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3EEEA',
    gap: 11,
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FCE8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoText: {
    flex: 1,
  },

  infoLabel: {
    color: '#8D7B70',
    fontSize: 11,
  },

  infoValue: {
    color: '#2C1810',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },

  logoutButton: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  logoutDisabled: {
    opacity: 0.65,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});