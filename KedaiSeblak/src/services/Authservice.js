import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../../lib/supabase';
import * as AuthSession from 'expo-auth-session';

// Jalankan di scope modul agar sesi auth browser dapat diselesaikan otomatis
WebBrowser.maybeCompleteAuthSession();

// Akun kasir/owner dibuat dengan email <username>@kedaiseblak.com bila tanpa domain.
export const EMAIL_DOMAIN = 'kedaiseblak.com';

export const toEmail = (value) => {
  const s = String(value || '').trim().toLowerCase();
  return s.includes('@') ? s : `${s}@${EMAIL_DOMAIN}`;
};

// Ubah error Supabase Auth menjadi pesan Indonesia yang jelas dan aman.
function pesanAuth(error) {
  const kode = String(error?.code || '').toLowerCase();
  const teks = String(error?.message || '').toLowerCase();

  if (kode === 'invalid_credentials' || teks.includes('invalid login credentials')) {
    return 'Email/username atau password salah.';
  }
  if (kode === 'user_banned' || teks.includes('banned')) {
    return 'Akun ini nonaktif. Hubungi owner.';
  }
  if (kode === 'email_not_confirmed' || teks.includes('not confirmed')) {
    return 'Email belum diverifikasi. Hubungi owner.';
  }
  if (teks.includes('signups not allowed') || kode === 'signup_disabled') {
    return 'Akun Google ini belum terdaftar di database. Hubungi owner.';
  }
  if (kode === 'over_request_rate_limit' || teks.includes('rate limit')) {
    return 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.';
  }
  return error?.message || 'Terjadi kesalahan saat login.';
}

// Kegagalan OAuth dikirim Supabase lewat parameter error_description di URL kembali.
function bacaErrorUrl(url) {
  const m = /[?&#]error_description=([^&#]+)/.exec(url || '');
  if (!m) return '';
  try {
    return decodeURIComponent(m[1].replace(/\+/g, ' '));
  } catch {
    return m[1];
  }
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nama, role, status')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function assertActive(profile) {
  if (!profile) {
    throw new Error('Akun Google ini belum terdaftar di database. Hubungi owner untuk mendaftarkan akun Anda.');
  }
  if (String(profile.status).toLowerCase() !== 'aktif') {
    throw new Error('Akun ini nonaktif. Hubungi owner.');
  }
}

// Dipakai KasirContext.login -> { user, profile }
export async function signIn(identifier, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: toEmail(identifier),
    password,
  });
  if (error) throw new Error(pesanAuth(error));
  try {
    const profile = await fetchProfile(data.user.id);
    assertActive(profile);
    return { user: data.user, profile };
  } catch (e) {
    await supabase.auth.signOut();
    throw e;
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Dipakai KasirContext saat aplikasi dibuka -> { user, profile } atau null
export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const session = data?.session;
  if (!session) return null;
  const profile = await fetchProfile(session.user.id);
  if (!profile || String(profile.status).toLowerCase() !== 'aktif') {
    await supabase.auth.signOut();
    return null;
  }
  return { user: session.user, profile };
}

// Alamat redirect sesuai lingkungan (Expo Go / APK / web), dibuat otomatis oleh expo-linking.
export function tentukanRedirect() {
  return Linking.createURL('auth/callback');
}

// Login Google (Supabase OAuth).
// Hanya akun yang SUDAH terdaftar di tabel profiles yang diizinkan masuk.
export async function signInWithGoogle() {
  if (Platform.OS === 'web') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw new Error(pesanAuth(error));
    return null; // browser berpindah ke Google lalu kembali ke aplikasi web
  }

  console.log(
  'AuthSession redirect:',
  AuthSession.makeRedirectUri({ path: 'auth/callback' })
);

  const redirectTo = tentukanRedirect();
  console.log('Google OAuth redirectTo:', redirectTo);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) throw new Error(pesanAuth(error));
  if (!data?.url) throw new Error('Gagal mendapatkan tautan otentikasi Google dari server.');
  console.log('OAuth URL:', data.url);

  // Buka browser in-app; hasilnya berisi URL kembali (berisi ?code=...)
  const hasil = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (hasil.type !== 'success' || !hasil.url) {
    throw new Error('Login Google dibatalkan.');
  }
  const urlKembali = hasil.url;

  let sess;
  const code = /[?&]code=([^&#]+)/.exec(urlKembali)?.[1];
  if (code) {
    const { data: hasilEx, error: exErr } = await supabase.auth.exchangeCodeForSession(
      decodeURIComponent(code)
    );
    if (exErr) throw new Error(pesanAuth(exErr));
    sess = hasilEx;
  } else {
    // Cadangan: token dikirim di bagian # atau ? URL
    const queryString = urlKembali.includes('#')
      ? urlKembali.split('#')[1]
      : urlKembali.split('?')[1] || '';
    const p = new URLSearchParams(queryString);
    const accessToken = p.get('access_token');
    const refreshToken = p.get('refresh_token');
    if (accessToken && refreshToken) {
      const { data: hasilSet, error: sErr } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (sErr) throw new Error(pesanAuth(sErr));
      sess = hasilSet;
    } else {
      const detail = bacaErrorUrl(urlKembali);
      throw new Error(
        detail ? pesanAuth({ message: detail }) : 'Kode login Google tidak ditemukan.'
      );
    }
  }

  try {
    // Validasi apakah akun Google ini sudah terdaftar di tabel profiles
    const profile = await fetchProfile(sess.user.id);
    assertActive(profile);
    return { user: sess.user, profile };
  } catch (e) {
    await supabase.auth.signOut();
    throw e;
  }
}