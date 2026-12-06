import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  useWindowDimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
} from 'react-native';

import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useKasir } from '../../context/KasirContext';

export default function LoginScreen({ onLogin }) {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;

  const { login, loginGoogle } = useKasir();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [errors, setErrors] = useState({});

  // =====================================================
  // LOGIN USERNAME / PASSWORD
  // =====================================================

  const handleLogin = async () => {
    if (loading) return;

    const cleanUsername = username.trim();
    const newErrors = {};

    if (!cleanUsername) {
      newErrors.username = 'Email atau username wajib diisi.';
    }

    if (!password) {
      newErrors.password = 'Password wajib diisi.';
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const profile = await login(cleanUsername, password);

      if (onLogin) {
        onLogin(
          cleanUsername,
          profile.role === 'owner' ? 'Owner' : 'Kasir'
        );
      }
    } catch (error) {
      setErrors({
        form: error.message || 'Email atau password salah.',
      });
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOGIN GOOGLE
  // =====================================================

  const handleGoogle = async () => {
    if (loading) return;

    setErrors({});
    setLoading(true);

    try {
      // Login Google ditangani oleh KasirContext.
      // Tidak memanggil onLogin lagi agar tidak terjadi
      // pemicu navigasi ganda.
      await loginGoogle();
    } catch (error) {
      setErrors({
        form: error.message || 'Login Google gagal.',
      });
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.mainLayout,
          isLargeScreen && styles.rowLayout,
        ]}
      >
        {/* BANNER SEBLAK */}

        <View
          style={[
            styles.heroSection,
            isLargeScreen ? styles.heroLarge : styles.heroSmall,
          ]}
        >
          <Image
            source={require('../../../assets/images/hero-seblak.png')}
            style={styles.heroImage}
            resizeMode="cover"
          />

          <View style={styles.heroOverlay}>
            <View style={styles.heroTopBrand}>
              <View style={styles.heroLogoRow}>
                <View style={styles.heroLogoCircle}>
                  <MaterialCommunityIcons
                    name="food"
                    size={25}
                    color="#FFFFFF"
                  />
                </View>

                <View>
                  <Text style={styles.heroBrandName}>
                    Seblak Prasmanan
                  </Text>

                  <Text style={styles.heroBrandSub}>
                    Sistem Kasir & Owner
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.heroTaglineBox}>
              <Text style={styles.heroTagline}>
                Rasa pedas,{"\n"}
                selalu jadi cerita!
              </Text>
            </View>

            <View style={styles.heroFooter}>
              <MaterialCommunityIcons
                name="bowl-mix"
                size={18}
                color="#ECC4C8"
                style={styles.footerIcon}
              />

              <Text style={styles.heroFooterText}>
                Seblak Prasmanan
              </Text>
            </View>
          </View>
        </View>

        {/* FORM LOGIN */}

        <View
          style={[
            styles.formSection,
            isLargeScreen ? styles.formLarge : styles.formSmall,
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.loginCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.title}>
                  Selamat Datang
                </Text>

                <Text style={styles.subtitle}>
                  Masuk dengan email atau username akun Kasir atau Owner
                </Text>
              </View>

              <View style={styles.formGroup}>
                {/* USERNAME */}

                <Text style={styles.inputLabel}>
                  Email atau Username
                </Text>

                <View
                  style={[
                    styles.inputBox,
                    focusedField === 'username' &&
                      styles.inputBoxFocused,
                    errors.username && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={19}
                    color={
                      errors.username
                        ? '#D32F2F'
                        : focusedField === 'username'
                          ? '#C62828'
                          : '#8D7B70'
                    }
                    style={styles.inputIcon}
                  />

                  <TextInput
                    style={styles.textInput}
                    placeholder="email atau username, mis. siti"
                    placeholderTextColor="#B0A097"
                    value={username}
                    onChangeText={(value) => {
                      setUsername(value);

                      const v = value.trim();

                      const msg = !v
                        ? 'Email atau username wajib diisi.'
                        : (
                            v.includes('@') &&
                            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
                          )
                          ? 'Format email tidak valid.'
                          : '';

                      setErrors((prev) => ({
                        ...prev,
                        username: msg,
                        form: '',
                      }));
                    }}
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                  />
                </View>

                {errors.username ? (
                  <Text style={styles.errorText}>
                    {errors.username}
                  </Text>
                ) : null}

                {/* PASSWORD */}

                <Text
                  style={[
                    styles.inputLabel,
                    { marginTop: 14 },
                  ]}
                >
                  Password
                </Text>

                <View
                  style={[
                    styles.inputBox,
                    focusedField === 'password' &&
                      styles.inputBoxFocused,
                    errors.password && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color={
                      errors.password
                        ? '#D32F2F'
                        : focusedField === 'password'
                          ? '#C62828'
                          : '#8D7B70'
                    }
                    style={styles.inputIcon}
                  />

                  <TextInput
                    style={styles.textInput}
                    placeholder="Masukkan password"
                    placeholderTextColor="#B0A097"
                    value={password}
                    onChangeText={(value) => {
                      setPassword(value);

                      const msg = !value
                        ? 'Password wajib diisi.'
                        : value.length < 6
                          ? 'Password minimal 6 karakter.'
                          : '';

                      setErrors((prev) => ({
                        ...prev,
                        password: msg,
                        form: '',
                      }));
                    }}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                  />

                  <TouchableOpacity
                    onPress={() =>
                      setShowPassword((prev) => !prev)
                    }
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        showPassword
                          ? 'eye-off-outline'
                          : 'eye-outline'
                      }
                      size={19}
                      color="#8D7B70"
                    />
                  </TouchableOpacity>
                </View>

                {errors.password ? (
                  <Text style={styles.errorText}>
                    {errors.password}
                  </Text>
                ) : null}

                {/* ERROR LOGIN */}

                {errors.form ? (
                  <View style={styles.formErrorBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={17}
                      color="#D32F2F"
                    />

                    <Text style={styles.formErrorText}>
                      {errors.form}
                    </Text>
                  </View>
                ) : null}

                {/* TOMBOL MASUK */}

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    loading && styles.submitButtonDisabled,
                  ]}
                  onPress={handleLogin}
                  activeOpacity={0.85}
                  disabled={loading}
                >
                  {loading ? (
                    <Text style={styles.submitButtonText}>
                      Memproses...
                    </Text>
                  ) : (
                    <View style={styles.submitButtonContent}>
                      <Text style={styles.submitButtonText}>
                        Masuk
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </TouchableOpacity>

                {/* PEMBATAS */}

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 14,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      height: 1,
                      backgroundColor: '#EFE7E2',
                    }}
                  />

                  <Text
                    style={{
                      color: '#8D7B70',
                      fontSize: 11,
                    }}
                  >
                    atau
                  </Text>

                  <View
                    style={{
                      flex: 1,
                      height: 1,
                      backgroundColor: '#EFE7E2',
                    }}
                  />
                </View>

                {/* LOGIN GOOGLE */}

                <TouchableOpacity
                  onPress={handleGoogle}
                  disabled={loading}
                  activeOpacity={0.85}
                  style={{
                    marginTop: 12,
                    height: 46,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: '#E3D8D2',
                    backgroundColor: '#FFFFFF',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    opacity: loading ? 0.6 : 1,
                  }}
                >
                  <Ionicons
                    name="logo-google"
                    size={18}
                    color="#DB4437"
                  />

                  <Text
                    style={{
                      color: '#2C1810',
                      fontWeight: '700',
                      fontSize: 13,
                    }}
                  >
                    Masuk dengan Google
                  </Text>
                </TouchableOpacity>

                {/* INFORMASI AKSES */}

                <View style={styles.noticeBox}>
                  <Ionicons
                    name="shield-checkmark"
                    size={13}
                    color="#8D7B70"
                  />

                  <Text style={styles.noticeText}>
                    Sistem mendeteksi hak akses secara otomatis
                  </Text>
                </View>

                <View style={styles.noticeBox}>
                  <Ionicons
                    name="information-circle-outline"
                    size={13}
                    color="#8D7B70"
                  />

                  <Text style={styles.noticeText}>
                    Akun kasir didaftarkan oleh Owner. Login Google
                    hanya untuk email yang sudah terdaftar.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E0F0A',
  },

  mainLayout: {
    flex: 1,
  },

  rowLayout: {
    flexDirection: 'row',
  },

  heroSection: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#1E0F0A',
  },

  heroLarge: {
    flex: 1.1,
    height: '100%',
  },

  heroSmall: {
    height: 200,
    width: '100%',
  },

  heroImage: {
    width: '100%',
    height: '100%',
  },

  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(25, 10, 8, 0.65)',
    padding: 28,
    justifyContent: 'space-between',
  },

  heroTopBrand: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  heroLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  heroLogoCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },

  heroBrandName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  heroBrandSub: {
    fontSize: 13,
    color: '#F4C2C6',
    fontWeight: '600',
  },

  heroTaglineBox: {
    maxWidth: 380,
  },

  heroTagline: {
    fontSize: 26,
    lineHeight: 36,
    color: '#FFFFFF',
    fontWeight: '800',
    fontStyle: 'italic',
  },

  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  footerIcon: {
    marginRight: 7,
  },

  heroFooterText: {
    color: '#ECC4C8',
    fontSize: 13,
    fontWeight: '600',
  },

  formSection: {
    backgroundColor: '#F8F5F2',
    justifyContent: 'center',
  },

  formLarge: {
    flex: 1,
    minHeight: '100%',
    paddingHorizontal: 40,
  },

  formSmall: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
  },

  loginCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: '#EFE7E2',
    elevation: 4,
    shadowColor: '#4A2A22',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },

  cardHeader: {
    alignItems: 'center',
    marginBottom: 22,
  },

  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#2C1810',
    letterSpacing: 0.3,
  },

  subtitle: {
    fontSize: 13,
    color: '#8D7B70',
    marginTop: 4,
    fontWeight: '500',
    textAlign: 'center',
  },

  formGroup: {
    width: '100%',
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4A3028',
    marginBottom: 6,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2D5CC',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
  },

  inputBoxFocused: {
    borderColor: '#C62828',
    borderWidth: 2,
    backgroundColor: '#FFFAF8',
  },

  inputBoxError: {
    borderColor: '#D32F2F',
    borderWidth: 1.5,
  },

  inputIcon: {
    marginRight: 10,
  },

  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#2C1810',
  },

  eyeBtn: {
    padding: 6,
  },

  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 2,
  },

  formErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F0',
    borderWidth: 1,
    borderColor: '#FFD5D2',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    gap: 7,
  },

  formErrorText: {
    flex: 1,
    color: '#D32F2F',
    fontSize: 12,
  },

  submitButton: {
    backgroundColor: '#C62828',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    elevation: 3,
    shadowColor: '#C62828',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },

  submitButtonDisabled: {
    opacity: 0.6,
  },

  submitButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.4,
  },

  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
  },

  noticeText: {
    fontSize: 12,
    color: '#8D7B70',
    fontWeight: '600',
  },

  quickAccessSection: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0E5DF',
  },

  quickAccessTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8D7B70',
    marginBottom: 8,
    textAlign: 'center',
  },

  quickBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },

  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FDECEC',
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F8B4B4',
  },

  quickBtnOwner: {
    backgroundColor: '#FFF4E5',
    borderColor: '#FFD199',
  },

  quickBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C62828',
    flexShrink: 1,
    textAlign: 'center',
  },

  quickBtnTextOwner: {
    color: '#E65100',
  },
});
