import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

const rawUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
// Bersihkan jika ada /auth/v1/callback atau trailing slash yang tidak sengaja tertempel
const supabaseUrl = rawUrl.replace(/\/auth\/v1(\/callback)?\/?$/i, '').replace(/\/+$/, '');
const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY pada .env.');
}

// Penyimpanan sesi: SecureStore di native, dengan salinan di memori.
// Bila Keystore bermasalah (misalnya di emulator BlueStacks), aplikasi tetap jalan
// memakai memori sehingga tidak pernah crash atau error decrypt.
let storage;
if (Platform.OS !== 'web') {
  try {
    const SecureStore = require('expo-secure-store');
    const memori = new Map();

    storage = {
      getItem: async (k) => {
        try {
          const v = await SecureStore.getItemAsync(k);
          if (v != null) return v;
        } catch (e) {
          console.warn(`SecureStore Keystore error untuk key "${k}", fallback ke memori:`, e?.message);
          try {
            await SecureStore.deleteItemAsync(k);
          } catch (_) {}
        }
        return memori.get(k) ?? null;
      },
      setItem: async (k, v) => {
        memori.set(k, v);
        try {
          await SecureStore.setItemAsync(k, v);
        } catch (e) {
          console.warn(`SecureStore write error untuk key "${k}":`, e?.message);
        }
      },
      removeItem: async (k) => {
        memori.delete(k);
        try {
          await SecureStore.deleteItemAsync(k);
        } catch (e) {}
      },
    };
  } catch (e) {
    console.warn('expo-secure-store belum terpasang: sesi tidak disimpan aman.');
  }
}

export const supabase = createClient(
  supabaseUrl || 'https://example.supabase.co',
  supabaseAnonKey || 'missing-anon-key',
  {
    auth: {
      ...(storage ? { storage } : {}),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
      flowType: 'pkce',
    },
  }
);