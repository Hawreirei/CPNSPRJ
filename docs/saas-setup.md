# Menjalankan SKORIN sebagai SaaS

Mode akun aktif bila aplikasi dibangun dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` (sudah diisi di `.github/workflows/deploy-pages.yml`). Tanpa keduanya, aplikasi berjalan seperti dulu: tanpa login, memakai API key milik pengguna. Uji e2e memakai mode ini.

## Cara kerjanya

| Bagian | Isi |
| --- | --- |
| Supabase project | `aehnismvyxgihmsftane` (Hawreirei's Project 2) |
| Tabel | `plans` (harga), `profiles` (status langganan), `payments` (Mayar), `ai_usage` (pemakaian AI), `bundles` (paket soal bawaan), `user_data` (data belajar tiap akun) |
| Edge Function `ai` | Memanggil Gemini dengan API key pemilik aplikasi, hanya untuk akun berlangganan, dengan batas wajar token per bulan |
| Edge Function `billing` | Membuat tagihan Mayar (`checkout`) dan mengecek tagihan yang sudah dibayar (`verify`) |
| Edge Function `mayar-webhook` | Dipanggil Mayar saat pembayaran lunas; isi webhook tidak dipercaya begitu saja, status selalu dicek ulang ke API Mayar |
| Migrasi | `supabase/migrations/` |

Pengguna hanya bisa membaca datanya sendiri (row-level security).

**Data belajar per akun** (`user_data`, migrasi `20261206120000_user_data_sync.sql`): set, bank soal, riwayat ujian dan latihan, Buku Kesalahan, Kartu Hafalan, dan pengaturan (termasuk rencana belajar) disimpan satu baris per catatan, sehingga ikut saat pengguna masuk di perangkat lain. Browser tetap menyimpan salinan lengkap untuk offline; perubahan dikirim beberapa detik kemudian, dan perubahan dari perangkat lain ditarik saat aplikasi dibuka, setiap menit, dan saat kembali ke tab. Penghapusan dikirim sebagai tanda hapus. API key, log galat, dan log permintaan tidak pernah dikirim. Kodenya di `src/sync/`. Setiap akun juga punya database browser sendiri (`src/db/account.ts`), jadi akun lain yang masuk di browser yang sama tidak melihat datanya. Tabel lama `sync_rows` di database tidak dipakai lagi dan boleh dihapus. Bila migrasi belum dijalankan, aplikasi tetap berjalan dengan data di browser saja. Status langganan hanya diubah oleh Edge Function lewat fungsi `apply_payment`, yang aman dipanggil berulang kali.

Alur pengguna:

1. Daftar atau masuk (Google atau email). Akun baru berstatus `trial` selama 2 hari (`profiles.trial_ends_at`) dan langsung mendapat paket `skd-trial-1` dan `skd-trial-2`: dua set SKD lengkap, siap untuk ujian dan latihan.
   - Selama trial semua fitur terbuka, tetapi hanya **1 set baru** yang boleh dibuat dengan AI. Server mencatat set itu di `profiles.trial_set_id` saat set mulai dibuat dan menolak set lain.
   - Pemakaian AI selama trial dibatasi `TRIAL_OUTPUT_TOKENS` token keluaran (bawaan 150.000, cukup untuk sekitar 3 set SKD lengkap; ubah lewat secret dengan nama itu).
   - Setelah 2 hari, aplikasi hanya menampilkan halaman Akun sampai pengguna berlangganan atau membeli akses selamanya. Server juga menolak permintaan AI.
2. Di menu **Akun**, pengguna memilih paket, mengisi nomor HP, lalu diarahkan ke halaman bayar Mayar.
3. Setelah bayar, Mayar mengembalikan pengguna ke `#/akun?payment=…`. Aplikasi meminta server mengecek tagihan itu, dan webhook Mayar melakukan hal yang sama di belakang. Mana pun yang lebih dulu akan mengaktifkan langganan.
4. Bulanan: setiap pembayaran menambah 30 hari (sisa hari tidak hilang). Selamanya: tanpa batas waktu.

## Langkah yang perlu dilakukan pemilik aplikasi (sekali saja)

### 1. Login Google

1. Buka [Google Cloud Console](https://console.cloud.google.com/) → buat project (gratis) → **APIs & Services → OAuth consent screen**. Pilih *External*, isi nama aplikasi, email dukungan, dan domain `hawreirei.github.io`. Scope cukup `email`, `profile`, dan `openid`. Setelah selesai, klik **Publish app** agar semua akun Google bisa masuk, bukan hanya akun uji.
2. **APIs & Services → Credentials → Create credentials → OAuth client ID**, tipe *Web application*.
   - Authorized JavaScript origins: `https://hawreirei.github.io`
   - Authorized redirect URIs: `https://aehnismvyxgihmsftane.supabase.co/auth/v1/callback`
3. Salin *Client ID* dan *Client secret* ke Supabase Dashboard → **Authentication → Sign In / Providers → Google**, aktifkan, lalu simpan.

### 2. Alamat aplikasi di Supabase

Supabase Dashboard → **Authentication → URL Configuration**:

- Site URL: `https://hawreirei.github.io/CPNSPRJ/`
- Redirect URLs: `https://hawreirei.github.io/CPNSPRJ/**` dan `http://localhost:5173/**` (untuk pengembangan)

Tanpa langkah ini, tautan konfirmasi email dan login Google akan kembali ke alamat yang salah.

Email konfirmasi bawaan Supabase dibatasi beberapa email per jam. Bila pendaftar mulai banyak, sambungkan SMTP sendiri di **Authentication → Emails → SMTP Settings** (misalnya Brevo atau Resend versi gratis).

Aturan kata sandi, di **Authentication → Sign In / Providers → Email**:

- **Minimum password length**: 8
- **Password requirements**: *Lowercase, uppercase letters and digits*

Aplikasi memeriksa aturan yang sama sebelum mendaftar atau mengganti kata sandi (`src/auth/password.ts`), jadi ubah keduanya bersamaan. Pemeriksaan kata sandi bocor (*Prevent use of leaked passwords*) baru tersedia di paket Pro.

### 3. Secret Edge Function

Supabase Dashboard → **Edge Functions → Secrets**:

| Nama | Isi | Wajib |
| --- | --- | --- |
| `GEMINI_API_KEY` | API key dari [Google AI Studio](https://aistudio.google.com/apikey) | Ya |
| `MAYAR_API_KEY` | API key dari dashboard Mayar (menu Integrasi / API Key) | Ya |
| `MAYAR_WEBHOOK_TOKEN` | Teks acak buatan sendiri, misalnya 32 huruf dan angka | Disarankan |
| `AI_MODEL` | Model Gemini; bawaan `gemini-flash-latest` | Tidak |
| `MAYAR_BASE_URL` | `https://api.mayar.io/hl/v2` untuk sandbox; bawaan `https://api.mayar.id/hl/v2` | Tidak |
| `APP_ORIGINS` | Alamat aplikasi yang boleh dituju setelah bayar, dipisah koma; bawaan `https://skorin.pages.dev,https://hawreirei.github.io,http://localhost:5173,http://localhost:4173` | Tidak |

Modal awal: API key Gemini versi gratis bisa dipakai untuk mulai (dengan batas permintaan per menit dan per hari). Setelah ada pelanggan yang membayar, aktifkan billing Gemini dari pendapatan itu agar batasnya naik. Satu set SKD lengkap memakai sekitar 50 ribu token keluaran. Batas per bulan untuk setiap paket diatur di kolom `plans.monthly_output_tokens`.

### 4. Webhook Mayar

Di dashboard Mayar, menu webhook, isi URL:

```
https://aehnismvyxgihmsftane.supabase.co/functions/v1/mayar-webhook?token=<MAYAR_WEBHOOK_TOKEN>
```

Coba dulu di sandbox Mayar (`web.mayar.io`) dengan `MAYAR_BASE_URL` sandbox dan API key sandbox: beli paket bulanan dari menu Akun, bayar dengan metode uji, lalu pastikan status di Akun berubah menjadi "Langganan aktif sampai …". Bila berhasil, ganti ke API key produksi dan hapus `MAYAR_BASE_URL`.

Bila pembayaran sudah lunas tetapi akses belum aktif, pengguna bisa menekan **Saya sudah bayar, cek sekarang** di menu Akun. Log Edge Function ada di Supabase Dashboard → **Edge Functions → Logs**.

## Mengubah harga dan paket soal

- **Harga**: Table Editor → `plans` → ubah `price` (rupiah) atau `days`. Langsung berlaku tanpa deploy ulang.
- **Memberi akses manual** (misalnya untuk penguji): SQL Editor →
  `update profiles set plan = 'lifetime' where email = '…';`
- **Paket soal trial**: sumbernya `scripts/starter/set{1,2}-{twk,tiu,tkp}.json`. Setelah diubah, bangun ulang dan periksa dengan
  `npx vitest run --config scripts/starter/vitest.config.ts`, yang menulis `scripts/starter/out/skd-starter-{1,2}.cpnsbundle.json`, lalu perbarui baris `skd-trial-1` dan `skd-trial-2` di tabel `bundles` (kolom `data`). Pembangunan gagal bila ada soal "perlu dicek", termasuk jawaban yang jauh lebih panjang dari pilihan lain, atau bila opsi TKP terbaik menjadi yang terpanjang di lebih dari seperempat soal. Paket dengan `access = 'paid'` hanya terlihat oleh pelanggan. Setiap edisi paket dimuat sekali per akun. Edisinya dikenali dari `exportedAt` set pertama, jadi baris yang diperbarui dengan hasil build baru menjadi edisi baru: akun yang sudah punya edisi lama mendapat set edisi baru di samping set lamanya (set yang semua soalnya sudah ada dilewati). Karena itu naikkan `EDITION` di `scripts/starter/build.ts` setiap kali soalnya diubah, agar nama setnya berbeda.

## Yang belum ada

- Data latihan, riwayat, dan set buatan pengguna masih tersimpan di browser masing-masing. Pindah perangkat memakai fitur cadangan (Pengaturan → Cadangan).
- Kunci setelah masa trial dijalankan di aplikasi (browser). Set yang sudah tersimpan di perangkat tidak dihapus, dan pengguna yang mengakali aplikasinya tetap tidak bisa memakai AI karena server ikut menolak.
