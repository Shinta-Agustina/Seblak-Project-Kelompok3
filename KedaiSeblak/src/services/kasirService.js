import { supabase } from '../../lib/supabase';
import { toEmail } from './Authservice';

// =========================================
// NORMALISASI DAN VALIDASI
// =========================================

const normalizeStatus = (status) => {
  return String(status || 'aktif').toLowerCase() === 'nonaktif'
    ? 'nonaktif'
    : 'aktif';
};

const validatePhone = (phone) => {
  if (!phone) return true;

  return /^[0-9+\-\s]{8,20}$/.test(String(phone).trim());
};

const cashierSelect =
  'id, kode_kasir, nama, username, no_telepon, status, created_at, updated_at';

// =========================================
// MEMANGGIL EDGE FUNCTION
// =========================================

async function invokeManageCashier(payload) {
  const { data, error } = await supabase.functions.invoke(
    'manage-cashier',
    {
      body: payload,
    }
  );

  if (error) {
    let message = error.message || 'Permintaan ke server gagal.';
    let status;

    try {
      const response = error.context;
      status = response?.status;

      if (response && typeof response.json === 'function') {
        const responseData = await response.json();

        message =
          responseData?.error ||
          responseData?.message ||
          message;
      }
    } catch {
      // Gunakan pesan error awal.
    }

    const wrapped = new Error(message);
    if (status !== undefined) wrapped.status = status;
    throw wrapped;
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

async function syncProfileFields(id, fields = {}) {
  const profilePatch = {};

  if (fields.nama !== undefined) {
    profilePatch.nama = fields.nama;
  }

  if (fields.status !== undefined) {
    profilePatch.status = fields.status;
  }

  if (Object.keys(profilePatch).length === 0) return;

  const { error } = await supabase
    .from('profiles')
    .update(profilePatch)
    .eq('id', id);

  if (error) {
    console.warn('Sinkronisasi tabel profiles gagal:', error.message);
  }
}

async function updateCashierDirect(id, dbPatch) {
  const { data, error } = await supabase
    .from('kasir')
    .update(dbPatch)
    .eq('id', id)
    .select(cashierSelect)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memperbarui data kasir: ${error.message}`);
  }

  if (!data) {
    const { data: existing } = await supabase
      .from('kasir')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      throw new Error('Kasir tidak ditemukan.');
    }

    throw new Error(
      'Perubahan ditolak oleh server. Pastikan akun Anda terdaftar sebagai Owner aktif.'
    );
  }

  await syncProfileFields(id, dbPatch);

  return data;
}

async function hasCashierHistory(id) {
  const checks = await Promise.all([
    supabase
      .from('shift_kasir')
      .select('id', { count: 'exact', head: true })
      .eq('kasir_id', id),
    supabase
      .from('transaksi')
      .select('id', { count: 'exact', head: true })
      .eq('kasir_id', id),
    supabase
      .from('mutasi_stok')
      .select('id', { count: 'exact', head: true })
      .eq('dibuat_oleh', id),
    supabase
      .from('pengeluaran')
      .select('id', { count: 'exact', head: true })
      .eq('dibuat_oleh', id),
    supabase
      .from('permintaan_stok')
      .select('id', { count: 'exact', head: true })
      .or(`diajukan_oleh.eq.${id},diproses_oleh.eq.${id}`),
  ]);

  return checks.some((res) => !res.error && (res.count ?? 0) > 0);
}

async function deleteCashierDirect(id) {
  const hasHistory = await hasCashierHistory(id);

  if (hasHistory) {
    await setCashierStatus(id, 'nonaktif');
    return 'nonaktif';
  }

  const { data: deletedRows, error: deleteError } = await supabase
    .from('kasir')
    .delete()
    .eq('id', id)
    .select('id');

  if (deleteError) {
    if (
      deleteError.code === '23503' ||
      /foreign key|constraint/i.test(String(deleteError.message))
    ) {
      await setCashierStatus(id, 'nonaktif');
      return 'nonaktif';
    }

    throw new Error(`Gagal menghapus data kasir: ${deleteError.message}`);
  }

  if (!deletedRows || deletedRows.length === 0) {
    const { data: existing } = await supabase
      .from('kasir')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      throw new Error('Kasir tidak ditemukan.');
    }

    throw new Error(
      'Penghapusan ditolak oleh server. Pastikan akun Anda terdaftar sebagai Owner aktif.'
    );
  }

  const { data: deletedProfile, error: profileDeleteError } = await supabase
    .from('profiles')
    .delete()
    .eq('id', id)
    .ilike('role', 'kasir')
    .select('id');

  if (profileDeleteError || !deletedProfile?.length) {
    // Jika RLS profiles tidak mengizinkan DELETE, nonaktifkan agar tidak bisa login lagi.
    await syncProfileFields(id, { status: 'nonaktif' });
  }

  return 'dihapus';
}

// =========================================
// MENGAMBIL SELURUH DATA KASIR
// =========================================

export async function getCashiers() {
  const { data, error } = await supabase
    .from('kasir')
    .select(cashierSelect)
    .order('kode_kasir', { ascending: true });

  if (error) {
    throw new Error(
      `Gagal mengambil data kasir: ${error.message}`
    );
  }

  return data || [];
}

// =========================================
// MENAMBAHKAN AKUN KASIR
// =========================================

export async function createCashierAccount(values = {}) {
  const nama = String(
    values.nama ?? values.name ?? ''
  ).trim();

  const usernameInput = String(
    values.username ?? values.email ?? ''
  ).trim().toLowerCase();

  const password = String(values.password ?? '');

  const no_telepon = String(
    values.no_telepon ?? values.phone ?? ''
  ).trim();

  const status = normalizeStatus(values.status);

  if (!nama) {
    throw new Error('Nama kasir wajib diisi.');
  }

  if (!usernameInput) {
    throw new Error('Email atau username wajib diisi.');
  }

  if (password.length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }

  if (!validatePhone(no_telepon)) {
    throw new Error(
      'Nomor telepon harus terdiri dari 8–20 karakter angka.'
    );
  }

  let email;

  try {
    email = toEmail(usernameInput);
  } catch (error) {
    throw new Error(error.message);
  }

  const result = await invokeManageCashier({
    action: 'create',
    nama,
    username: usernameInput,
    email,
    no_telepon: no_telepon || null,
    password,
    status,
  });

  if (!result?.cashier?.id) {
    throw new Error(
      'Akun berhasil diproses, tetapi data kasir tidak diterima dari server.'
    );
  }

  return result.cashier;
}

// =========================================
// MENGUBAH DATA KASIR
// Nama, nomor telepon, status, dan email.
// =========================================

export async function updateCashier(id, values = {}) {
  if (!id) {
    throw new Error('ID kasir tidak ditemukan.');
  }

  const payload = {
    action: 'update',
    cashierId: id,
  };

  const nama = values.nama ?? values.name;

  if (nama !== undefined) {
    const newName = String(nama).trim();

    if (!newName) {
      throw new Error('Nama kasir wajib diisi.');
    }

    payload.nama = newName;
  }

  const phone = values.no_telepon ?? values.phone;

  if (phone !== undefined) {
    const newPhone = String(phone).trim();

    if (!validatePhone(newPhone)) {
      throw new Error(
        'Nomor telepon harus terdiri dari 8–20 karakter angka.'
      );
    }

    payload.no_telepon = newPhone || null;
  }

  if (values.email !== undefined || values.username !== undefined) {
    const emailInput = String(
      values.email ?? values.username ?? ''
    ).trim().toLowerCase();

    if (!emailInput) {
      throw new Error('Email kasir wajib diisi.');
    }

    try {
      payload.email = toEmail(emailInput);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  if (values.status !== undefined) {
    payload.status = normalizeStatus(values.status);
  }

  if (Object.keys(payload).length === 2) {
    throw new Error('Tidak ada perubahan data yang disimpan.');
  }

  const dbPatch = {};

  if (payload.nama !== undefined) dbPatch.nama = payload.nama;
  if (payload.no_telepon !== undefined) dbPatch.no_telepon = payload.no_telepon;
  if (payload.status !== undefined) dbPatch.status = payload.status;

  try {
    const result = await invokeManageCashier(payload);

    if (!result?.cashier?.id) {
      throw new Error(
        'Server tidak mengembalikan data kasir setelah diperbarui.'
      );
    }

    await syncProfileFields(id, dbPatch);

    return result.cashier;
  } catch (error) {
    if (payload.email !== undefined || error?.status === 401) {
      throw error;
    }

    return await updateCashierDirect(id, dbPatch);
  }
}

// =========================================
// MENGGANTI PASSWORD KASIR
// Tanpa tautan reset password.
// =========================================

export async function updateCashierPassword(
  cashierId,
  newPassword
) {
  if (!cashierId) {
    throw new Error('ID kasir tidak ditemukan.');
  }

  const password = String(newPassword || '');

  if (password.length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }

  const result = await invokeManageCashier({
    action: 'update_password',
    cashierId,
    password,
  });

  if (!result?.success) {
    throw new Error(
      'Server belum berhasil memperbarui password kasir.'
    );
  }

  return true;
}

// =========================================
// MENGAKTIFKAN / MENONAKTIFKAN KASIR
// =========================================

export async function setCashierStatus(id, status) {
  return await updateCashier(id, {
    status: normalizeStatus(status),
  });
}

// =========================================
// MENGHAPUS / MENONAKTIFKAN AKUN KASIR
// =========================================

export async function deleteCashier(id) {
  if (!id) {
    throw new Error('ID kasir tidak ditemukan.');
  }

  // Coba hapus permanen lewat Edge Function (hanya berhasil bila kasir belum punya riwayat).
  try {
    await invokeManageCashier({ action: 'delete', cashierId: id });
    return 'dihapus';
  } catch (error) {
    const msg = String(error?.message || '');

    if (/riwayat|nonaktifkan|foreign key|constraint/i.test(msg) || error?.status === 409) {
      await setCashierStatus(id, 'nonaktif');
      return 'nonaktif';
    }

    if (error?.status === 401) {
      throw error;
    }

    return await deleteCashierDirect(id);
  }
}
