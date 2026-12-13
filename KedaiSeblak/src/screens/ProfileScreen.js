
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, profile } = useAuth();

  const name =
    profile?.nama ||
    user?.nama ||
    user?.name ||
    'Pengguna';

  const email =
    user?.email ||
    profile?.email ||
    '-';

  const role =
    String(profile?.role || user?.role || 'Kasir').toLowerCase() === 'owner'
      ? 'Owner'
      : 'Kasir';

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
          <Ionicons
            name="person"
            size={42}
            color="#C62828"
          />
        </View>

        <Text style={styles.name}>
          {name}
        </Text>

        <View style={styles.rolePill}>
          <Ionicons
            name={
              role === 'Owner'
                ? 'shield-checkmark'
                : 'person'
            }
            size={13}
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
    minHeight: 0,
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
    marginBottom: 12,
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
});
