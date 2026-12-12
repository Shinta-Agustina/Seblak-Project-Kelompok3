import { Platform, NativeModules } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { supabase } from '../../lib/supabase';

// Inisialisasi awal auth session untuk browser native jika diperlukan
try {
  WebBrowser.maybeCompleteAuthSession();
} catch { }

// Akun kasir/owner dibuat dengan email <username>@gmail.com bila tanpa domain.
// Domain terverifikasi mencegah penolakan format email dari Supabase Auth.
export const EMAIL_DOMAIN = 'gmail.com';

export const toEmail = (value) => {
  const s = String(value || '').trim().toLowerCase();
  return s.includes('@') ? s : `${s}@${EMAIL_DOMAIN}`;
};

// Ubah error Supabase Auth menjadi pesan bahasa Indonesia yang ramah dan aman.
export function pesanAuth(error) {
  const kode = String(error?.code || '').toLowerCase();
  const teks = String(error?.message || '').toLowerCase();

  if (kode === 'invalid_credentials' || teks.includes('invalid login credentials')) {
    return 'Email/username atau password salah.';
  }
  if (kode === 'user_banned' || teks.includes('banned')) {
    return 'Akun ini nonaktif. Hubungi owner.';
  }
  if (kode === 'email_not_confirmed' || teks.includes('not confirmed')) {
    return 'Email belum diverifikasi. Periksa kotak masuk email Anda.';
  }
  if (kode === 'over_email_send_rate_limit' || teks.includes('rate limit')) {
    return 'Batas pengiriman email verifikasi tercapai. Coba gunakan Login Google atau tunggu sejenak.';
  }
  if (teks.includes('signups not allowed') || kode === 'signup_disabled') {
    return 'Pendaftaran akun baru ditutup oleh server. Hubungi owner.';
  }
  if (kode === 'email_address_invalid' || teks.includes('invalid email')) {
    return 'Format alamat email tidak valid.';
  }
  return error?.message || 'Terjadi kesalahan saat memproses autentikasi.';
}

// Ekstrak pesan error dari parameter URL callback OAuth bila ada
function bacaErrorUrl(url) {
  const m = /[?&#]error_description=([^&#]+)/.exec(url || '');
  if (!m) return '';
  try {
    return decodeURIComponent(m[1].replace(/\+/g, ' '));
  } catch {
    return m[1];
  }
}

// Ambil profil langsung dari tabel public.profiles
export async function fetchProfile(userId) {
  if (!userId) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nama, role, status')
      .eq('id', userId)
      .maybeSingle();
    if (error) {
      console.warn('Gagal membaca tabel profiles:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Error saat fetchProfile:', err);
    return null;
  }
}

// Pastikan profil berstatus aktif
export function assertActive(profile) {
  if (!profile) {
    throw new Error('Profil pengguna tidak ditemukan. Hubungi owner.');
  }
  if (String(profile.status || '').toLowerCase() === 'nonaktif') {
    throw new Error('Akun ini nonaktif. Hubungi owner.');
  }
}

// Sinkronisasi data akun Auth dengan tabel public.profiles (Sesuai Ketentuan No. 7).
// Profil HANYA dibaca dari database. Pembuatan profil dan penentuan peran
// dilakukan di server (trigger handle_new_user dan Edge Function manage-cashier),
// bukan di aplikasi, supaya peran tidak bisa dimanipulasi dari client.
// Mengembalikan null bila akun belum terdaftar, dan pemanggil menolak login.
export async function syncOrCreateProfile(authUser) {
  if (!authUser) return null;

  const existingProfile = await fetchProfile(authUser.id);
  if (!existingProfile) return null;

  const email = String(authUser.email || existingProfile.email || '').trim().toLowerCase();
  const meta = authUser.user_metadata || {};

  return {
    id: authUser.id,
    nama:
      existingProfile.nama ||
      meta.nama ||
      meta.full_name ||
      meta.name ||
      email.split('@')[0] ||
      'Pengguna',
    role: String(existingProfile.role || 'kasir').toLowerCase(),
    status: existingProfile.status || 'aktif',
    email,
  };
}

// Login dengan Email atau Username + Password
export async function signIn(identifier, password) {
  const email = toEmail(identifier);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw new Error(pesanAuth(error));

  try {
    const profile = await syncOrCreateProfile(data.user);
    assertActive(profile);
    return { user: data.user, profile, session: data.session };
  } catch (e) {
    await supabase.auth.signOut();
    throw e;
  }
}

// Sign up / Pendaftaran akun baru
export async function signUp(emailOrUsername, password, nama, role = 'kasir') {
  const email = toEmail(emailOrUsername);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nama: nama || email.split('@')[0],
        role,
      },
    },
  });
  if (error) throw new Error(pesanAuth(error));

  if (data?.user) {
    const profile = await syncOrCreateProfile(data.user);
    if (data.session) {
      return { user: data.user, profile, session: data.session };
    }
    // Jika tidak ada session tapi akun berhasil dibuat, coba sign in
    try {
      const signInRes = await supabase.auth.signInWithPassword({ email, password });
      if (signInRes.data?.session) {
        return { user: signInRes.data.user, profile, session: signInRes.data.session };
      }
    } catch { }
    return { user: data.user, profile, session: null };
  }
  return data;
}

// Logout dari Supabase Auth

export async function signOut() {
  // Logout hanya dari perangkat yang sedang digunakan.
  // Tidak memutus sesi perangkat lain.
  const { error } = await supabase.auth.signOut({
    scope: 'local',
  });

  // Reset koneksi Custom Tab Android.
  if (Platform.OS === 'android') {
    try {
      await WebBrowser.coolDownAsync();
    } catch (err) {
      console.warn('Reset browser gagal:', err?.message);
    }
  }

  if (error) {
    throw error;
  }

  return true;
}


// Mendapatkan sesi login aktif saat ini
export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const session = data?.session;
  if (!session?.user) return null;

  const profile = await syncOrCreateProfile(session.user);
  if (!profile || String(profile.status).toLowerCase() === 'nonaktif') {
    await supabase.auth.signOut();
    return null;
  }
  return { user: session.user, profile, session };
}

// Login Google (Supabase OAuth)
// Mendukung Web (redirect browser) dan Mobile / Expo Go / BlueStacks (WebBrowser AuthSession)

export async function signInWithGoogle() {
  console.log('[Google Auth] FUNGSI DIPANGGIL');

  // =========================
  // LOGIN WEB (TETAP)
  // =========================
  if (Platform.OS === 'web') {
    const redirectTo =
      typeof window !== 'undefined'
        ? window.location.origin
        : undefined;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) throw new Error(pesanAuth(error));
    return null;
  }

  // =========================
  // LOGIN ANDROID / EXPO GO
  // =========================
  try {
    WebBrowser.maybeCompleteAuthSession();
  } catch { }

  const isExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants.appOwnership === 'expo';

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest?.debuggerHost ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  const redirectUrl =
    isExpoGo && hostUri
      ? `exp://${hostUri}/--/auth/callback`
      : Linking.createURL('auth/callback');

  console.log('[Google Auth] Execution Environment:', Constants.executionEnvironment);
  console.log('[Google Auth] Redirect URL:', redirectUrl);

  // Meminta URL OAuth ke Supabase
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: 'select_account consent',
      },
    },
  });

  if (error) throw new Error(pesanAuth(error));

  console.log(
    '[Google Auth] Redirect tujuan dari Supabase:',
    data?.url ? new URL(data.url).searchParams.get('redirect_to') : null
  );

  if (!data?.url) {
    throw new Error('URL autentikasi Google tidak ditemukan.');
  }

  // Membuka halaman OAuth
  const hasilBrowser = await WebBrowser.openAuthSessionAsync(
    data.url,
    redirectUrl
  );

  console.log('[Google Auth] HASIL BROWSER:', hasilBrowser.type);

  // Memeriksa hasil browser
  if (hasilBrowser.type !== 'success' || !hasilBrowser.url) {
    throw new Error(
      'Login Google dibatalkan atau callback tidak diterima.'
    );
  }

  // =========================
  // MEMBACA CALLBACK
  // =========================
  const callbackUrl = hasilBrowser.url;
  const urlObj = new URL(callbackUrl);

  const queryParams = new URLSearchParams(urlObj.search);
  const hashParams = new URLSearchParams(
    urlObj.hash.replace(/^#/, '')
  );

  const code =
    queryParams.get('code') || hashParams.get('code');

  const accessToken =
    queryParams.get('access_token') ||
    hashParams.get('access_token');

  const refreshToken =
    queryParams.get('refresh_token') ||
    hashParams.get('refresh_token');

  const errorDescription =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    queryParams.get('error') ||
    hashParams.get('error');

  if (errorDescription) {
    throw new Error(errorDescription);
  }

  // =========================
  // MEMBUAT SESSION
  // =========================
  let authUser = null;

  if (code) {
    const { data: sessionData, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) throw exchangeError;

    authUser = sessionData?.user;
  } else if (accessToken && refreshToken) {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

    if (sessionError) throw sessionError;

    authUser = sessionData?.user;
  } else {
    throw new Error(
      bacaErrorUrl(callbackUrl) ||
      'Kode atau token Google tidak ditemukan.'
    );
  }

  // Memastikan user tersedia
  if (!authUser) {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;

    authUser = userData?.user;
  }

  if (!authUser) {
    throw new Error('Sesi login Google tidak ditemukan.');
  }

  // =========================
  // SINKRONISASI PROFIL
  // =========================
  const profile = await syncOrCreateProfile(authUser);

  assertActive(profile);

  const { data: currentSession, error: sessionCheckError } =
    await supabase.auth.getSession();

  if (sessionCheckError) throw sessionCheckError;

  return {
    user: authUser,
    profile,
    session: currentSession?.session || null,
  };
}
