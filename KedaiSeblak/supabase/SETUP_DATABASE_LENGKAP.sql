-- =====================================================================
-- KEDAI SEBLAK: SETUP DATABASE LENGKAP & OTOMATIS
-- =====================================================================
-- Cukup COPY & PASTE seluruh isi file ini ke Supabase SQL Editor
-- lalu klik tombol RUN.
--
-- File ini sudah mencakup:
-- 1. Ekstensi pgcrypto & uuid-ossp
-- 2. Semua tabel (profiles, kasir, menu_topping, stok_bahan, transaksi, dll.)
-- 3. Row Level Security (RLS) & Policies
-- 4. Storage Bucket 'menu-seblak' dengan akses publik
-- 5. Fungsi RPC (simpan_transaksi, buka_shift, tutup_shift, dll.)
-- 6. Trigger Otomatis Login Google & Email (handle_new_user)
--    -> Siapa pun yang login via Google langsung otomatis aktif & terdaftar!
-- 7. Seed data lengkap: 28 Stok Bahan & 56 Menu Topping Seblak dengan foto
-- =====================================================================

-- 1. EKSTENSI
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABEL PROFILES (Terhubung ke Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama text NOT NULL,
  role text NOT NULL DEFAULT 'kasir' CHECK (role IN ('owner','kasir')),
  status text NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','nonaktif')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Helper Fungsi Peran
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND status = 'aktif' LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(public.current_user_role() = 'owner', false);
$$;

CREATE OR REPLACE FUNCTION public.is_kasir()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(public.current_user_role() = 'kasir', false);
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_read ON public.profiles;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS profiles_write ON public.profiles;
CREATE POLICY profiles_write ON public.profiles FOR ALL TO authenticated USING (public.is_owner() OR id = auth.uid()) WITH CHECK (public.is_owner() OR id = auth.uid());

-- 3. TABEL KASIR
CREATE TABLE IF NOT EXISTS public.kasir (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  kode_kasir text UNIQUE,
  nama text NOT NULL,
  username text UNIQUE NOT NULL,
  no_telepon text,
  status text NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','nonaktif')),
  is_utama boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kasir ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS kasir_read ON public.kasir;
CREATE POLICY kasir_read ON public.kasir FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS kasir_write ON public.kasir;
CREATE POLICY kasir_write ON public.kasir FOR ALL TO authenticated USING (public.is_owner() OR id = auth.uid()) WITH CHECK (public.is_owner() OR id = auth.uid());

-- 4. TABEL STOK BAHAN
CREATE TABLE IF NOT EXISTS public.stok_bahan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_bahan text NOT NULL UNIQUE,
  kategori text NOT NULL,
  satuan text NOT NULL DEFAULT 'pcs',
  stok numeric(12,2) NOT NULL DEFAULT 0 CHECK (stok >= 0),
  stok_minimum numeric(12,2) NOT NULL DEFAULT 0 CHECK (stok_minimum >= 0),
  harga_satuan numeric(12,2) NOT NULL DEFAULT 0 CHECK (harga_satuan >= 0),
  harga_jual numeric(12,2) DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.stok_bahan ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stok_read ON public.stok_bahan;
CREATE POLICY stok_read ON public.stok_bahan FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS stok_write ON public.stok_bahan;
CREATE POLICY stok_write ON public.stok_bahan FOR ALL TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

-- 5. TABEL MENU TOPPING
CREATE TABLE IF NOT EXISTS public.menu_topping (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL,
  kategori text NOT NULL,
  harga numeric(12,2) NOT NULL CHECK (harga >= 0),
  deskripsi text,
  stok integer NOT NULL DEFAULT 0,
  satuan text NOT NULL DEFAULT 'pcs',
  berat text NOT NULL DEFAULT '1 pcs',
  status text NOT NULL DEFAULT 'aktif',
  emoji text DEFAULT '🍲',
  foto_url text,
  foto_path text,
  stok_id uuid REFERENCES public.stok_bahan(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.menu_topping ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS menu_read ON public.menu_topping;
CREATE POLICY menu_read ON public.menu_topping FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS menu_write ON public.menu_topping;
CREATE POLICY menu_write ON public.menu_topping FOR ALL TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

-- 6. TABEL SHIFT KASIR
CREATE TABLE IF NOT EXISTS public.shift_kasir (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id uuid NOT NULL REFERENCES public.kasir(id) ON DELETE CASCADE,
  waktu_mulai timestamptz NOT NULL DEFAULT now(),
  waktu_selesai timestamptz,
  modal_awal numeric(12,2) NOT NULL DEFAULT 0 CHECK (modal_awal >= 0),
  uang_akhir_fisik numeric(12,2),
  omzet_sistem numeric(12,2) NOT NULL DEFAULT 0,
  total_transaksi integer NOT NULL DEFAULT 0,
  selisih numeric(12,2),
  status text NOT NULL DEFAULT 'buka' CHECK (status IN ('buka','tutup')),
  catatan text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shift_kasir ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS shift_read ON public.shift_kasir;
CREATE POLICY shift_read ON public.shift_kasir FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS shift_write ON public.shift_kasir;
CREATE POLICY shift_write ON public.shift_kasir FOR ALL TO authenticated USING (public.is_owner() OR kasir_id = auth.uid()) WITH CHECK (public.is_owner() OR kasir_id = auth.uid());

-- 7. TABEL TRANSAKSI
CREATE TABLE IF NOT EXISTS public.transaksi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_transaksi text NOT NULL UNIQUE,
  kasir_id uuid REFERENCES public.kasir(id) ON DELETE SET NULL,
  nama_kasir text NOT NULL DEFAULT 'Kasir',
  shift_id uuid REFERENCES public.shift_kasir(id) ON DELETE SET NULL,
  tipe_pesanan text NOT NULL DEFAULT 'Dine In' CHECK (tipe_pesanan IN ('Dine In','Takeaway')),
  kuah text,
  level_pedas integer CHECK (level_pedas BETWEEN 0 AND 10),
  catatan text,
  subtotal numeric(12,2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  diskon numeric(12,2) NOT NULL DEFAULT 0 CHECK (diskon >= 0),
  total numeric(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  metode_pembayaran text NOT NULL DEFAULT 'Tunai',
  uang_diterima numeric(12,2) NOT NULL DEFAULT 0,
  kembalian numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Lunas' CHECK (status IN ('Menunggu','Lunas','Dibatalkan','Refund')),
  status_pesanan text NOT NULL DEFAULT 'Diproses' CHECK (status_pesanan IN ('Menunggu','Diproses','Siap','Selesai','Dibatalkan')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.transaksi ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS transaksi_read ON public.transaksi;
CREATE POLICY transaksi_read ON public.transaksi FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS transaksi_write ON public.transaksi;
CREATE POLICY transaksi_write ON public.transaksi FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 8. TABEL DETAIL TRANSAKSI
CREATE TABLE IF NOT EXISTS public.detail_transaksi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaksi_id uuid NOT NULL REFERENCES public.transaksi(id) ON DELETE CASCADE,
  menu_id uuid REFERENCES public.menu_topping(id) ON DELETE SET NULL,
  nama_menu text NOT NULL,
  harga_satuan numeric(12,2) NOT NULL CHECK (harga_satuan >= 0),
  jumlah integer NOT NULL CHECK (jumlah > 0),
  subtotal numeric(12,2) NOT NULL CHECK (subtotal >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.detail_transaksi ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS detail_read ON public.detail_transaksi;
CREATE POLICY detail_read ON public.detail_transaksi FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS detail_write ON public.detail_transaksi;
CREATE POLICY detail_write ON public.detail_transaksi FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 9. TABEL PENGELUARAN
CREATE TABLE IF NOT EXISTS public.pengeluaran (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  nama_pengeluaran text NOT NULL,
  kategori text NOT NULL,
  jumlah numeric(12,2) NOT NULL DEFAULT 1 CHECK (jumlah > 0),
  harga_satuan numeric(12,2) NOT NULL CHECK (harga_satuan >= 0),
  total numeric(12,2) GENERATED ALWAYS AS (jumlah * harga_satuan) STORED,
  catatan text,
  dibuat_oleh uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.pengeluaran ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS pengeluaran_read ON public.pengeluaran;
CREATE POLICY pengeluaran_read ON public.pengeluaran FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS pengeluaran_write ON public.pengeluaran;
CREATE POLICY pengeluaran_write ON public.pengeluaran FOR ALL TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

-- 10. TABEL PENDUKUNG (Mutasi Stok, Permintaan Stok, Resep Menu, Log)
CREATE TABLE IF NOT EXISTS public.mutasi_stok (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stok_id uuid NOT NULL REFERENCES public.stok_bahan(id) ON DELETE CASCADE,
  tipe text NOT NULL CHECK (tipe IN ('masuk','keluar','penyesuaian')),
  jumlah numeric(12,2) NOT NULL CHECK (jumlah > 0),
  keterangan text,
  dibuat_oleh uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  transaksi_id uuid REFERENCES public.transaksi(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mutasi_stok ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mutasi_read ON public.mutasi_stok;
CREATE POLICY mutasi_read ON public.mutasi_stok FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS mutasi_write ON public.mutasi_stok;
CREATE POLICY mutasi_write ON public.mutasi_stok FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.permintaan_stok (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pengeluaran_id uuid,
  stok_id uuid REFERENCES public.stok_bahan(id) ON DELETE CASCADE,
  jumlah numeric(12,2) NOT NULL CHECK (jumlah > 0),
  status text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu','disetujui','ditolak')),
  diajukan_oleh uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  diproses_oleh uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  catatan text,
  tanggal_diproses timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.permintaan_stok ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS permintaan_read ON public.permintaan_stok;
CREATE POLICY permintaan_read ON public.permintaan_stok FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS permintaan_write ON public.permintaan_stok;
CREATE POLICY permintaan_write ON public.permintaan_stok FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.resep_menu (
  menu_id uuid NOT NULL REFERENCES public.menu_topping(id) ON DELETE CASCADE,
  stok_id uuid NOT NULL REFERENCES public.stok_bahan(id) ON DELETE CASCADE,
  jumlah_per_porsi numeric(12,2) NOT NULL CHECK (jumlah_per_porsi > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (menu_id, stok_id)
);
ALTER TABLE public.resep_menu ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS resep_read ON public.resep_menu;
CREATE POLICY resep_read ON public.resep_menu FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS resep_write ON public.resep_menu;
CREATE POLICY resep_write ON public.resep_menu FOR ALL TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

CREATE TABLE IF NOT EXISTS public.log_transaksi_dihapus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaksi_id uuid NOT NULL,
  nomor_transaksi text NOT NULL,
  data jsonb NOT NULL,
  alasan text,
  dihapus_oleh uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  dihapus_pada timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.log_transaksi_dihapus ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS log_hapus_read ON public.log_transaksi_dihapus;
CREATE POLICY log_hapus_read ON public.log_transaksi_dihapus FOR SELECT TO authenticated USING (public.is_owner());

-- 11. STORAGE BUCKET FOTO MENU
INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-seblak', 'menu-seblak', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS menu_seblak_public_read ON storage.objects;
CREATE POLICY menu_seblak_public_read ON storage.objects
FOR SELECT TO public USING (bucket_id = 'menu-seblak');

DROP POLICY IF EXISTS menu_seblak_auth_all ON storage.objects;
CREATE POLICY menu_seblak_auth_all ON storage.objects
FOR ALL TO authenticated USING (bucket_id = 'menu-seblak')
WITH CHECK (bucket_id = 'menu-seblak');

-- 12. RPC FUNCTIONS (simpan_transaksi, buka_shift, tutup_shift, dll)
CREATE OR REPLACE FUNCTION public.simpan_transaksi(
  p_transaksi jsonb,
  p_items jsonb
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_transaksi_id uuid;
  v_subtotal numeric(12,2) := 0;
  v_diskon numeric(12,2) := coalesce((p_transaksi->>'diskon')::numeric, 0);
  v_total numeric(12,2);
  v_item jsonb;
  v_menu_id uuid;
  v_qty integer;
  v_harga numeric(12,2);
  v_kasir_id uuid;
BEGIN
  -- Hitung total
  SELECT coalesce(sum((x->>'harga_satuan')::numeric * (x->>'jumlah')::integer), 0)
  INTO v_subtotal
  FROM jsonb_array_elements(p_items) x;

  v_total := v_subtotal - v_diskon;
  IF v_total < 0 THEN v_total := 0; END IF;

  v_kasir_id := nullif(p_transaksi->>'kasir_id', '')::uuid;
  IF v_kasir_id IS NULL AND auth.uid() IS NOT NULL THEN
    v_kasir_id := auth.uid();
  END IF;

  INSERT INTO public.transaksi (
    nomor_transaksi,
    kasir_id,
    nama_kasir,
    tipe_pesanan,
    kuah,
    level_pedas,
    catatan,
    subtotal,
    diskon,
    total,
    metode_pembayaran,
    uang_diterima,
    kembalian,
    status
  ) VALUES (
    p_transaksi->>'nomor_transaksi',
    v_kasir_id,
    coalesce(p_transaksi->>'nama_kasir', 'Kasir'),
    coalesce(p_transaksi->>'tipe_pesanan', 'Dine In'),
    p_transaksi->>'kuah',
    (p_transaksi->>'level_pedas')::integer,
    p_transaksi->>'catatan',
    v_subtotal,
    v_diskon,
    v_total,
    coalesce(p_transaksi->>'metode_pembayaran', 'Tunai'),
    coalesce((p_transaksi->>'uang_diterima')::numeric, v_total),
    greatest(coalesce((p_transaksi->>'uang_diterima')::numeric, v_total) - v_total, 0),
    'Lunas'
  ) RETURNING id INTO v_transaksi_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_menu_id := nullif(v_item->>'menu_id', '')::uuid;
    v_qty := coalesce((v_item->>'jumlah')::integer, 1);
    v_harga := (v_item->>'harga_satuan')::numeric;

    INSERT INTO public.detail_transaksi (
      transaksi_id,
      menu_id,
      nama_menu,
      harga_satuan,
      jumlah,
      subtotal
    ) VALUES (
      v_transaksi_id,
      v_menu_id,
      coalesce(v_item->>'nama_menu', 'Item'),
      v_harga,
      v_qty,
      v_harga * v_qty
    );

    IF v_menu_id IS NOT NULL THEN
      UPDATE public.menu_topping
      SET stok = greatest(stok - v_qty, 0)
      WHERE id = v_menu_id;
    END IF;
  END LOOP;

  RETURN v_transaksi_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.buka_shift(p_modal_awal numeric DEFAULT 0)
RETURNS public.shift_kasir
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.shift_kasir;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Silakan login terlebih dahulu.';
  END IF;

  INSERT INTO public.shift_kasir (kasir_id, modal_awal)
  VALUES (v_uid, coalesce(p_modal_awal, 0))
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.tutup_shift(p_uang_akhir_fisik numeric, p_catatan text DEFAULT NULL)
RETURNS public.shift_kasir
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid    uuid := auth.uid();
  v_shift  public.shift_kasir;
  v_omzet  numeric;
  v_jumlah integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Silakan login terlebih dahulu.';
  END IF;

  SELECT * INTO v_shift
  FROM public.shift_kasir
  WHERE kasir_id = v_uid AND status = 'buka'
  ORDER BY waktu_mulai DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tidak ada shift yang sedang buka.';
  END IF;

  SELECT coalesce(sum(total), 0), count(*)::int
  INTO v_omzet, v_jumlah
  FROM public.transaksi
  WHERE (shift_id = v_shift.id OR (kasir_id = v_uid AND created_at >= v_shift.waktu_mulai)) AND status = 'Lunas';

  UPDATE public.shift_kasir
  SET waktu_selesai = now(),
      uang_akhir_fisik = p_uang_akhir_fisik,
      omzet_sistem = v_omzet,
      total_transaksi = v_jumlah,
      selisih = p_uang_akhir_fisik - (v_shift.modal_awal + v_omzet),
      status = 'tutup',
      catatan = p_catatan
  WHERE id = v_shift.id
  RETURNING * INTO v_shift;

  RETURN v_shift;
END;
$$;

CREATE OR REPLACE FUNCTION public.setujui_permintaan_stok(p_permintaan_id uuid, p_catatan text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_permintaan public.permintaan_stok%ROWTYPE;
BEGIN
  SELECT * INTO v_permintaan FROM public.permintaan_stok WHERE id = p_permintaan_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Permintaan tidak ditemukan.'; END IF;

  UPDATE public.permintaan_stok
  SET status = 'disetujui',
      catatan = coalesce(p_catatan, catatan),
      diproses_oleh = auth.uid(),
      tanggal_diproses = now(),
      updated_at = now()
  WHERE id = p_permintaan_id;

  UPDATE public.stok_bahan
  SET stok = stok + v_permintaan.jumlah, updated_at = now()
  WHERE id = v_permintaan.stok_id;

  INSERT INTO public.mutasi_stok (stok_id, tipe, jumlah, keterangan, dibuat_oleh)
  VALUES (v_permintaan.stok_id, 'masuk', v_permintaan.jumlah, 'Persetujuan permintaan stok', auth.uid());

  RETURN jsonb_build_object('success', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.tolak_permintaan_stok(p_permintaan_id uuid, p_catatan text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.permintaan_stok
  SET status = 'ditolak',
      catatan = p_catatan,
      diproses_oleh = auth.uid(),
      tanggal_diproses = now(),
      updated_at = now()
  WHERE id = p_permintaan_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- 13. TRIGGER OTOMATIS LOGIN GOOGLE & EMAIL BARU (handle_new_user)
-- Menjamin user yang login langsung otomatis aktif di profiles & kasir!
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  v_nama text;
  v_role text;
BEGIN
  v_nama := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'nama',
    split_part(new.email, '@', 1)
  );

  -- Akun owner default atau ditentukan dari metadata/email
  IF lower(new.email) IN ('arunaya.1769@gmail.com', 'dewi@kedaiseblak.com', 'owner@kedaiseblak.com', 'owner@gmail.com')
     OR (new.raw_user_meta_data->>'role') = 'owner' THEN
    v_role := 'owner';
  ELSE
    v_role := 'kasir';
  END IF;

  -- Insert atau perbarui profiles
  INSERT INTO public.profiles (id, nama, role, status)
  VALUES (new.id, v_nama, v_role, 'aktif')
  ON CONFLICT (id) DO UPDATE SET
    nama = coalesce(excluded.nama, public.profiles.nama),
    role = excluded.role,
    status = 'aktif';

  -- Jika kasir, daftarkan juga ke tabel kasir
  IF v_role = 'kasir' THEN
    INSERT INTO public.kasir (id, kode_kasir, nama, username, no_telepon, status)
    VALUES (
      new.id,
      'KSR-' || upper(substr(replace(new.id::text, '-', ''), 1, 4)),
      v_nama,
      new.email,
      new.phone,
      'aktif'
    )
    ON CONFLICT (id) DO UPDATE SET
      nama = coalesce(excluded.nama, public.kasir.nama),
      username = excluded.username,
      status = 'aktif';
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 14. SEED DATA STOK BAHAN
INSERT INTO "public"."stok_bahan" ("id", "nama_bahan", "kategori", "satuan", "stok", "stok_minimum", "harga_satuan", "updated_at", "created_at", "harga_jual") VALUES
	('96fcab84-2a2f-5de1-9c32-ec83fb577168', 'Bakso Daging Sapi Super', 'Topping', 'kg', 12.00, 5.00, 37500.00, '2026-10-15 01:15:00+00', '2026-10-15 01:15:00+00', NULL),
	('61b95050-a778-57a3-aef9-bd16ada83303', 'Bakso Sapi Telur', 'Topping', 'kg', 8.00, 5.00, 21000.00, '2026-10-18 03:00:00+00', '2026-10-18 03:00:00+00', NULL),
	('1d82c9d6-3b10-5080-8a1b-ed21854d1b0e', 'Bakso Urat Sapi', 'Topping', 'kg', 8.00, 5.00, 21000.00, '2026-10-16 03:05:00+00', '2026-10-14 04:00:00+00', NULL),
	('f6b3810a-052d-59d5-b51f-e3d098a0c679', 'Bumbu Kencur & Bawang', 'Bumbu', 'kg', 17.00, 5.00, 33764.71, '2026-10-31 03:30:00+00', '2026-10-03 03:30:00+00', NULL),
	('23bf8ede-3b1c-5454-a7d4-1560b60ed768', 'Cabe Rawit & Kencur', 'Bumbu', 'kg', 6.00, 5.00, 45666.67, '2026-10-13 09:30:00+00', '2026-10-13 09:30:00+00', NULL),
	('ffd28204-40d6-532b-b100-4c30e1933248', 'Cabe Rawit Jeletot', 'Bumbu', 'kg', 32.00, 5.00, 41078.12, '2026-10-30 01:15:00+00', '2026-10-02 01:15:00+00', NULL),
	('223775c4-ed53-5573-9282-6b17b2208ad9', 'Ceker Ayam', 'Topping', 'kg', 50.00, 5.00, 19440.00, '2026-10-29 01:15:00+00', '2026-10-01 01:15:00+00', NULL),
	('a8471672-1440-53e4-802e-83cb989d16fa', 'Cuanki Lidah Garut', 'Topping', 'pcs', 902.00, 100.00, 1252.11, '2026-10-31 01:15:00+00', '2026-10-03 01:15:00+00', NULL),
	('4c9cb7b3-9f97-5129-afac-0262a25a0124', 'Daging Tetelan Sapi', 'Topping', 'kg', 10.00, 5.00, 70000.00, '2026-10-15 06:30:00+00', '2026-10-15 06:30:00+00', NULL),
	('28dcaad4-bd8f-53c0-a42f-cefc28e730f8', 'Dumpling Ayam Keju', 'Topping', 'pack', 12.00, 5.00, 29750.00, '2026-10-18 07:30:00+00', '2026-10-18 07:30:00+00', NULL),
	('850034b9-6d12-5304-ae96-24ed4ebf960e', 'Dumpling Keju Mozzarella', 'Topping', 'kg', 2.00, 5.00, 25000.00, '2026-10-16 08:20:00+00', '2026-10-16 08:20:00+00', NULL),
	('111e1dd1-328f-5b46-bc13-3773a99be7d8', 'Kerupuk Aneka Warna', 'Topping', 'kg', 7.00, 5.00, 16000.00, '2026-10-19 02:00:00+00', '2026-10-19 02:00:00+00', NULL),
	('50e4bab0-7259-53d6-a8a0-e4eefd863329', 'Kerupuk Bawang Pedas', 'Topping', 'kg', 10.00, 5.00, 16000.00, '2026-10-17 04:00:00+00', '2026-10-17 04:00:00+00', NULL),
	('107b3d9d-e1ed-59a0-91b7-f834f209b4a5', 'Kerupuk Kulit & Bawang', 'Topping', 'kg', 2.00, 5.00, 22750.00, '2026-10-16 05:20:00+00', '2026-10-16 05:20:00+00', NULL),
	('aa3eed33-0f42-55ac-bd81-c88acba65afb', 'Kerupuk Mawar & Kulit', 'Topping', 'kg', 8.00, 5.00, 15750.00, '2026-10-13 01:00:00+00', '2026-10-13 01:00:00+00', NULL),
	('d51ea80a-ca2b-548c-add1-fa492f4ffdee', 'Kerupuk Mawar Kuning', 'Topping', 'kg', 32.00, 5.00, 16000.00, '2026-10-28 01:15:00+00', '2026-10-04 01:15:00+00', NULL),
	('42243af5-aae3-575c-bb1d-e379597feb28', 'Makaroni Spiral', 'Topping', 'kg', 52.00, 5.00, 11615.38, '2026-10-29 06:45:00+00', '2026-10-01 06:45:00+00', NULL),
	('28f85f8d-26fa-53ad-87bd-fe27aaa8ff67', 'Mie Kuning Kering', 'Topping', 'pack', 15.00, 5.00, 18133.33, '2026-10-17 08:00:00+00', '2026-10-17 08:00:00+00', NULL),
	('26c4a9c6-4fb4-5f1b-bcc7-29f5db38a758', 'Minyak Goreng Sawit', 'Bumbu', 'liter', 47.00, 10.00, 18000.00, '2026-10-31 06:45:00+00', '2026-10-03 06:45:00+00', NULL),
	('57438995-3288-5ec3-8dc0-56ffa1b61ac4', 'Restok Minyak & Bumbu Dapur', 'Bumbu', 'liter', 5.00, 10.00, 90000.00, '2026-10-16 00:30:00+00', '2026-10-16 00:30:00+00', NULL),
	('4a6832f8-3f5c-5419-9205-fa58678d29fb', 'Sayur Sawi Hijau & Kol', 'Topping', 'kg', 3.00, 5.00, 11666.67, '2026-10-16 10:00:00+00', '2026-10-16 10:00:00+00', NULL),
	('71d13069-2ced-55f0-9948-a2594f8144c8', 'Sosis Ayam Mini', 'Topping', 'kg', 1.50, 5.00, 21000.00, '2026-10-16 04:45:00+00', '2026-10-16 04:45:00+00', NULL),
	('d40c55aa-9e3f-5068-9ba7-f808f4738a3b', 'Sosis Sapi Bakar', 'Topping', 'kg', 6.00, 5.00, 20833.33, '2026-10-18 01:15:00+00', '2026-10-18 01:15:00+00', NULL),
	('324ff883-901b-54dc-bb62-d75956636a19', 'Sosis Sapi Cocktail', 'Topping', 'kg', 31.50, 5.00, 24047.62, '2026-10-28 03:30:00+00', '2026-10-04 03:30:00+00', NULL),
	('498173a7-84ad-5999-af2d-51a651265343', 'Sosis Sapi Panggang', 'Topping', 'kg', 2.00, 5.00, 21000.00, '2026-10-16 06:05:00+00', '2026-10-16 06:05:00+00', NULL),
	('01abcea2-a779-5549-89a8-f88faad0005f', 'Tahu Pong Goreng', 'Topping', 'kg', 7.00, 5.00, 22000.00, '2026-10-19 04:30:00+00', '2026-10-19 04:30:00+00', NULL),
	('a727bb69-1c81-5616-b57c-0d0db180d7bd', 'Tahu Putih Sutra', 'Topping', 'kg', 29.00, 5.00, 16206.90, '2026-10-29 03:30:00+00', '2026-10-01 03:30:00+00', NULL),
	('9b8f0574-870a-5a8b-b752-e7d38d7dc314', 'Telur Ayam Negeri', 'Topping', 'kg', 75.00, 5.00, 24800.00, '2026-10-30 03:30:00+00', '2026-10-02 03:30:00+00', NULL);

-- 15. SEED DATA MENU TOPPING SEBLAK
INSERT INTO "public"."menu_topping" ("id", "nama", "kategori", "harga", "deskripsi", "stok", "satuan", "status", "foto_url", "created_at", "updated_at", "stok_id") VALUES
	('b5fef8e4-5cc1-561b-a12c-fa9958171cfb', 'Kerupuk Bawang (Mawar)', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.78bhF4gcnlaskhuHMqWaNAHaG3?w=212&h=196&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('e7681aa2-4c93-5f8f-a236-f774efa93a4a', 'Kerupuk Keong / Potato', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.2HXo4Ki2bUQ4fhv-o8QUowHaIs?w=176&h=207&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('d91fad43-1abe-5d36-b047-e72ba2ddf545', 'Kerupuk Orange / Pelangi', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.7W1Un0fuTtJhfd7gScBB3wHaHa?w=203&h=203&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('c2e3284b-0521-5c30-9813-e002a462445a', 'Makaroni Kondang / Spiral', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.Ee-CoFMSygk6_-bPXztAhAHaE7?w=245&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('1812f929-eae7-52c4-9c1e-2d53377a4731', 'Cuanki Lidah', 'Kerupuk & Makaroni', 1500.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.f8E1tqJ6eS2wXRk-SIyHKgHaHa?w=168&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('cc18d33b-bf73-5301-832c-b90f5d21022b', 'Siomay Kering Bulat', 'Kerupuk & Makaroni', 1000.00, 'Per 5 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.ctQxJAaxSTBohD9OS3w4DgHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('449b4256-d6d6-50b3-8b00-8a58d90ac49e', 'Kerupuk Udang Mini', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.bmgayi23erkOrZcs1GeraAHaHa?w=202&h=202&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('079ea405-f9da-56bc-aacb-4c10fa11bb7c', 'Kerupuk Jengkol', 'Kerupuk & Makaroni', 1500.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.SvBlxDnp6LYmYNEoQrmOkAHaHa?w=211&h=211&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('53f97b39-06f7-5ee8-b58f-ab153059ce60', 'Makaroni Pipa', 'Kerupuk & Makaroni', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP._-keWDjkJjk3ARx1ViwbKwHaHa?w=202&h=202&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('7950adec-5794-5174-8900-2acc1c24f913', 'Fusilli Pasta', 'Kerupuk & Makaroni', 1500.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.qFgLT2HQ25fXv3s9uY7KhgHaE7?w=266&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('c9d7334d-8d3a-55d7-99c0-6c00b87d68e4', 'Penne Pasta', 'Kerupuk & Makaroni', 1500.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.0nwjo5uz8t3s0F-Q4kqG2QHaE8?w=176&h=181&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('ed6c8e49-9f7c-5e45-abeb-40cf28087970', 'Tahu Kering Panjang', 'Kerupuk & Makaroni', 1500.00, 'Per 3 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.9dfPkND6dUYscDdiU9CqJwHaE8?w=268&h=185&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('33519d42-304c-5d07-b8ef-aea0642e053f', 'Dumpling Keju', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.5LSMNaZKZ-LKY6xk1o2sewHaFF?w=273&h=188&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('72111df3-e243-5aa0-afda-265d6f8d3dbd', 'Dumpling Ayam', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.3tHcQfUiegqv5q7iiSLOpwHaHa?w=198&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a9cc7275-67f2-5455-b6b8-57b846cc1f02', 'Chikuwa', 'Seafood & Olahan', 2000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.JuwDy6hNrJFhcy8rbiGhhQHaE7?w=248&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('26eef3aa-331a-5111-bef8-9d4a93dff3de', 'Fish Roll', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.ndENBF9cnS4pdiktvk_G2AHaGM?w=223&h=186&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('122f0fc4-5e52-549f-977f-33334435ad78', 'Crabstick', 'Seafood & Olahan', 2000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.gBq3eGk_83pRm9X3uc1pGwHaE6?w=239&h=185&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('26e303bd-19a4-55d6-abde-aaad8341d887', 'Bakso Sapi Polos', 'Seafood & Olahan', 2000.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.LdosO4SFSmYcRXYtpWBxigHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a77a582d-7624-5634-8948-c2337d4a96d3', 'Bakso Sapi Urat', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.OGxhWYBgkxOWR0e7olZFnQHaHa?w=161&h=187&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('7491dd3d-fd40-550d-a6ec-021c86a140c7', 'Sosis Sapi Jumbo', 'Seafood & Olahan', 3500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.tiwTfCWfnd0Iau6bJKllCQHaHa?w=202&h=202&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('bdc17ad7-e8e1-5b9b-8f63-9871bc119364', 'Sosis Ayam Standar', 'Seafood & Olahan', 2000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.TGlepCXPiPRou18LnDBpQwHaHa?w=172&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('be5d21f8-652f-509b-82bf-7fca2bba1aad', 'Sosis Cocktail Mini', 'Seafood & Olahan', 2500.00, 'Per 3 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.HMK-mKgEnL5DkEV0uWBYKwHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('8493b29a-5bfa-5049-86db-b6e5eb0540d7', 'Flowering Lobster Ball', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.oJVgc-M2hFW_6NPeJ92U9gHaE7?w=291&h=193&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('d72d628e-28de-5c0b-9023-966ec44fb5c8', 'Salmon Ball', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.niOdiZadi3CrEfvFbGVCEQHaIf?w=158&h=181&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('6e7aca65-8b20-5134-8682-6f6e599f8401', 'Shrimp Tail / Udang Olahan', 'Seafood & Olahan', 3000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.uK2MQdkUUjPm1kShAi5hEQHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('03762d1c-4557-509a-aad6-8c2e71ed95df', 'Scallop Imitasi', 'Seafood & Olahan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.7hhZqpPX6hYduENFA86BzgHaHa?w=162&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('2869cdc8-2dd9-52c8-81d0-a5a199f7e2bc', 'Bakso Ikan', 'Seafood & Olahan', 2000.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.qTMc_GS8d-kSf0CTJ3kYNwHaHa?w=211&h=211&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('c4327247-0199-5b8a-9484-9d1891bc7c80', 'Odeng Korea', 'Seafood & Olahan', 3500.00, 'Per 1 tusuk', 0, 'tusuk', 'aktif', 'https://th.bing.com/th/id/OIP.330PbHnuPYFzlgEXlxDaegHaE8?w=298&h=198&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('82c36541-f6b3-580f-abfc-222f3042754a', 'Ceker Ayam Empuk', 'Daging & Jeroan', 2500.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.fjvGAaqj-F8EpvTBBxohLwHaE8?w=238&h=190&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a6ae2c57-afab-5717-a32d-ffa1c38cd2c1', 'Kepala Ayam', 'Daging & Jeroan', 2500.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.2OTH5UB36KrWBxXoUYFVJwHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('1b3ae2dd-dc65-51c1-ac0d-37e9fed14aa7', 'Sayap Ayam', 'Daging & Jeroan', 4000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.XkNDA0mUksJaNb_NHJS9vAHaE8?w=291&h=194&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('fd5718d1-2b3f-5811-976a-ad6fb0a64507', 'Mie Kuning Keriting', 'Mie & Bihun', 1500.00, 'Per 1/2 keping', 0, 'keping', 'aktif', 'https://th.bing.com/th/id/OIP.6-tRAgJlis9pNMRNW3vjYwHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('62ad483e-d3a0-570b-9089-dceaf01b29af', 'Mie Instan (Indomie)', 'Mie & Bihun', 3500.00, 'Per 1 bungkus', 0, 'bungkus', 'aktif', 'https://th.bing.com/th/id/OIP.v0uib2yIj-kCY1G0b18UmAHaHa?w=171&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('c73577bb-eaaa-5f27-9e70-954f72a2dece', 'Bihun Jagung Halus', 'Mie & Bihun', 1500.00, 'Per 1 porsi', 0, 'porsi', 'aktif', 'https://th.bing.com/th/id/OIP.Q-j0k-BYzdnuWMN3jCs2KwHaDt?w=317&h=175&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('c235db34-dd83-578b-8071-78d8a489fcb7', 'Kwetiau Basah Putih', 'Mie & Bihun', 2000.00, 'Per 1 porsi', 0, 'porsi', 'aktif', 'https://th.bing.com/th/id/OIP.8hpb7qlheNK4F5O_K9ROyQHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a91e97e7-a3d0-594d-bfcd-c640b779e6a1', 'Mie Lidi / Shirataki', 'Mie & Bihun', 4000.00, 'Per 1 porsi', 0, 'porsi', 'aktif', 'https://th.bing.com/th/id/OIP.YR5MtEmz96uGAJxHAmUTagHaHa?w=173&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a898de93-4292-5ca4-902a-1feea3b12877', 'Pasta Fettuccine', 'Mie & Bihun', 2000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.9UJjH3K7-I-1S2s5wO7eTQHaE8?w=273&h=184&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('259bcd04-b589-52e4-ae1f-4df772483cba', 'Telur Ayam Negeri', 'Telur & Tahu', 3000.00, 'Per 1 butir', 0, 'butir', 'aktif', 'https://th.bing.com/th/id/OIP.BIuuciYqEndC1_Y6hWY7awHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('2ecd04c1-5f96-5fc2-96b6-aa9bcb96b746', 'Telur Bebek', 'Telur & Tahu', 5000.00, 'Per 1 butir', 0, 'butir', 'aktif', 'https://th.bing.com/th/id/OIP.FMvPNcUW3lrNDYNAPlKj7wHaE8?w=234&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('f9fa3633-aa91-56d4-98b2-5c2baf143980', 'Telur Puyuh Rebus', 'Telur & Tahu', 2500.00, 'Per 3 butir', 0, 'butir', 'aktif', 'https://th.bing.com/th/id/OIP.5h0buSg2q_2mN07K8gC6EAHaEK?w=314&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('96825716-b9e3-5e28-bc54-414a3fd6ced3', 'Tahu Putih Lembut', 'Telur & Tahu', 1000.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.NZ_BpoJG93WfXmu-1w7nagHaEK?w=314&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('5920ffbe-8b55-5630-892e-176bf226ed9d', 'Tahu Kuning', 'Telur & Tahu', 1000.00, 'Per 2 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.OjuiyjqRDSJbIIQv1zpX8gHaE8?w=240&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('483b9178-8c38-5f68-9537-fb820938977d', 'Tahu Bakso', 'Telur & Tahu', 2000.00, 'Per 1 pcs', 0, 'pcs', 'aktif', 'https://th.bing.com/th/id/OIP.hvEKtU3EzPLOk_6bEDZGxAHaEK?w=315&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('38c491f3-eefe-5779-ab3d-9c271c2cba1d', 'Telur Orak Arik (Scrambled)', 'Telur & Tahu', 3000.00, 'Per 1 butir', 0, 'butir', 'aktif', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=300&auto=format&fit=crop&q=80', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('0c13d383-f86f-55e8-9586-3429ece808be', 'Sawi Hijau (Caisim)', 'Sayur & Jamur', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.UrMvLnTVROxegowVd6H6EQHaHa?w=199&h=199&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('bb4f6901-2d21-5543-90de-2a18614e197b', 'Sawi Putih', 'Sayur & Jamur', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.3lIUeZb3DJUWL1zNzd3uGwHaE8?w=266&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('71c2cf25-522d-54ef-893b-6aa1ad542b8b', 'Kol / Kubis Segar', 'Sayur & Jamur', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.xphxA0j3UmOtdfTRdKhSfwHaHa?w=176&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('9004c785-54cc-5167-bc2f-cca75d882be3', 'Kangkung Pilihan', 'Sayur & Jamur', 1000.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.8fjTZqJDPh93TgBaYk81owHaHa?w=171&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('f8d6bd82-a420-5d7a-a8fd-a1d97810435e', 'Jamur Enoki Putih', 'Sayur & Jamur', 2500.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.Kz0RN72pH3ZzIZxgG3pYvQHaGK?w=220&h=184&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('297094f2-f26e-557b-a29b-3b223f404767', 'Jamur Kuping Hitam', 'Sayur & Jamur', 2000.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.flSWUOcJSkh6lk_CG6jh5wHaHa?w=185&h=185&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('a649a0dd-fab1-51ad-96b1-82d3bcb567b6', 'Jamur Shimeji Putih/Coklat', 'Sayur & Jamur', 3000.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.uR3g6rXE6TroBXuIyjkZRQHaHa?w=183&h=184&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('99cfe616-57e5-59ad-987e-30e08b6ac59d', 'Jamur Salju', 'Sayur & Jamur', 2500.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.MWQmK8JuN9WAwjgNzOLQMQHaEK?w=290&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('0a88e482-7542-50cf-b89a-1abe67a0db7e', 'Bunga Kol Putih', 'Sayur & Jamur', 2500.00, 'Per 50 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.PgSx9Q0p5LcodkPPpL_D4gHaHa?w=173&h=180&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('e144815c-2925-56ad-ba6b-eebcda2ab78d', 'Wortel Iris', 'Sayur & Jamur', 1000.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.hXdA3VUJcRcs7ACLWE-aagHaHa?w=183&h=183&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('35281279-8013-5456-a96d-7ee6f66445ae', 'Pakcoy / Bok Choy', 'Sayur & Jamur', 2000.00, 'Per 1 lembar besar', 0, 'lembar', 'aktif', 'https://th.bing.com/th/id/OIP.XlG0_i_j-bmwpXFgmBbQjQHaHa?w=215&h=215&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL),
	('51eadad8-068c-598d-9a85-8d9104ac36b4', 'Jagung Manis Pipil', 'Sayur & Jamur', 1500.00, 'Per 40 gr', 0, 'gr', 'aktif', 'https://th.bing.com/th/id/OIP.sCBlYE3wURo5Tzk3Yf32uAHaHa?w=195&h=195&c=7&r=0&o=7&dpr=2&pid=1.7&rm=3', '2026-09-30 17:00:00+00', '2026-09-30 17:00:00+00', NULL);

-- =====================================================================
-- SELESAI! Database Kedai Seblak siap digunakan 100%.
-- =====================================================================
