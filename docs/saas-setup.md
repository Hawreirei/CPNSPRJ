# Menjalankan SKORIN sebagai SaaS

Mode akun aktif bila aplikasi dibangun dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` (sudah diisi di `.github/workflows/deploy-pages.yml`). Tanpa keduanya, aplikasi berjalan seperti dulu: tanpa login, memakai API key milik pengguna. Uji e2e memakai mode ini.

## Cara kerjanya

| Bagian | Isi |
| --- | --- |
| Supabase project | `aehnismvyxgihmsftane` (Hawreirei's Project 2) |
| Tabel | `plans` (harga dan produk Lynk.id), `profiles` (status langganan), `payments` (riwayat pembayaran), `lynk_orders` (pesanan Lynk.id), `ai_usage` (pemakaian AI), `bundles` (paket soal bawaan), `user_data` (data belajar tiap akun) |
| Edge Function `ai` | Memanggil Gemini dengan API key pemilik aplikasi, hanya untuk akun berlangganan, dengan batas wajar token per bulan |
| Edge Function `lynk-webhook` | Dipanggil Lynk.id untuk setiap pesanan selesai: mencatat pesanan dan mengaktifkan paket untuk akun dengan email pembeli |
| Edge Function `billing` | `claim`: memberikan pesanan Lynk.id ke akun yang memanggil, baik yang dibayar dengan emailnya maupun dengan email lain (nomor pesanan dan email) |
| Migrasi | `supabase/migrations/` |

Pengguna hanya bisa membaca datanya sendiri (row-level security).

**Data belajar per akun** (`user_data`, migrasi `20261206120000_user_data_sync.sql`): set, bank soal, riwayat ujian dan latihan, Buku Kesalahan, Kartu Hafalan, pengaturan (termasuk rencana belajar), dan kemajuan menonton video (baris `meta` dengan id `videoViews:…`, jadi tanpa migrasi) disimpan satu baris per catatan, sehingga ikut saat pengguna masuk di perangkat lain. Browser tetap menyimpan salinan lengkap untuk offline; perubahan dikirim beberapa detik kemudian, dan perubahan dari perangkat lain ditarik saat aplikasi dibuka, setiap menit, dan saat kembali ke tab. Penghapusan dikirim sebagai tanda hapus. API key, log galat, dan log permintaan tidak pernah dikirim. Kodenya di `src/sync/`. Setiap akun juga punya database browser sendiri (`src/db/account.ts`), jadi akun lain yang masuk di browser yang sama tidak melihat datanya. Tabel lama `sync_rows` di database tidak dipakai lagi dan boleh dihapus. Bila migrasi belum dijalankan, aplikasi tetap berjalan dengan data di browser saja. Status langganan hanya diubah oleh Edge Function lewat fungsi `apply_payment`, yang aman dipanggil berulang kali.

Alur pengguna:

1. Daftar atau masuk (Google atau email). Akun baru berstatus `trial` selama 2 hari (`profiles.trial_ends_at`) dan langsung mendapat paket `skd-trial-1` dan `skd-trial-2`: dua set SKD lengkap, siap untuk ujian dan latihan.
   - Selama trial semua fitur terbuka, tetapi hanya **1 set baru** yang boleh dibuat dengan AI. Server mencatat set itu di `profiles.trial_set_id` saat set mulai dibuat dan menolak set lain.
   - Pemakaian AI selama trial dibatasi `TRIAL_OUTPUT_TOKENS` token keluaran (bawaan 150.000, cukup untuk sekitar 3 set SKD lengkap; ubah lewat secret dengan nama itu).
   - Setelah 2 hari, aplikasi hanya menampilkan halaman Akun sampai pengguna berlangganan atau membeli akses selamanya. Server juga menolak permintaan AI.
2. Di menu **Akun** (atau layar "trial berakhir"), pengguna memilih paket, lalu menekan **Bayar otomatis via Lynk.id**, yang membuka halaman produk Lynk.id. Pengguna diminta mengisi email akunnya saat checkout.
3. Setelah lunas, Lynk.id memanggil `lynk-webhook`. Pesanan dicatat di `lynk_orders` dan paket langsung aktif untuk akun dengan email itu (fungsi `claim_lynk_order`, lalu `apply_payment`). Dialog bayar di aplikasi memeriksa akun setiap beberapa detik dan menampilkan "Pembayaran diterima" begitu aktif.
   - Membayar sebelum punya akun: pesanan menunggu dan diberikan otomatis saat email itu mendaftar.
   - Membayar dengan email lain: pengguna membuka **Sudah bayar di Lynk.id pakai email lain?** di dialog bayar, lalu mengisi nomor pesanan (Ref ID) dan email saat membayar.
   - Pesanan hanya diberikan ke akun yang emailnya sudah terverifikasi (Google, atau email yang sudah dikonfirmasi).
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
| `LYNK_WEBHOOK_TOKEN` | Teks acak buatan sendiri, misalnya 32 huruf dan angka. Tanpa ini webhook Lynk.id ditolak. | Ya |
| `LYNK_MERCHANT_KEY` | Merchant Key dari dashboard Lynk.id. Hanya dipakai untuk mencatat di log apakah tanda tangan pesanan cocok. | Tidak |
| `AI_MODEL` | Model Gemini; bawaan `gemini-flash-latest` | Tidak |
| `TRIAL_OUTPUT_TOKENS` | Batas token keluaran AI selama trial; bawaan 150.000 | Tidak |

Modal awal: API key Gemini versi gratis bisa dipakai untuk mulai (dengan batas permintaan per menit dan per hari). Setelah ada pelanggan yang membayar, aktifkan billing Gemini dari pendapatan itu agar batasnya naik. Satu set SKD lengkap memakai sekitar 50 ribu token keluaran. Batas per bulan untuk setiap paket diatur di kolom `plans.monthly_output_tokens`.

### 4. Produk dan webhook Lynk.id

1. Di Lynk.id, buat dua produk digital: misalnya **SKORIN Langganan Bulanan** dan **SKORIN Akses Selamanya**, dengan harga yang sama seperti di tabel `plans`.
2. Isi kolom di tabel `plans` (Table Editor) untuk tiap paket:
   - `lynk_url`: tautan produk di Lynk.id (halaman yang dibuka pembeli)
   - `lynk_title`: potongan nama produk yang khas, misalnya `Langganan Bulanan` dan `Akses Selamanya`. Pesanan dikenali dari nama produknya; bila tidak cocok, dari nominal yang dibayar.
   - `list_price` (opsional): harga coret yang ditampilkan di samping harga
   - `active` = `true` agar paket tampil di aplikasi
3. Di Lynk.id, buka **Settings → Integrations → Webhooks**, isi URL berikut, klik **Save URL**, lalu **Test URL**:

```
https://aehnismvyxgihmsftane.supabase.co/functions/v1/lynk-webhook?token=<LYNK_WEBHOOK_TOKEN>
```

Menu webhook ada di pengaturan akun Lynk.id, bukan di tab *Integrations* milik produk, dan mungkin hanya ada di paket Lynk.id tertentu. Bentuk yang dikirim Lynk.id (dari **Test URL**): `event` `payment.received`, pesanan di `data.message_data` dengan `refId`, `customer.email`, `items[].title` dan `items[].price`, serta `totals` (`totalPrice`, `convenienceFee`, `grandTotal`). Aplikasi juga mencari tiap kolom dengan nama lain. Kiriman **Test URL** dikenali dari judulnya dan tidak disimpan. Paket dikenali dari nama produk (`lynk_title`), lalu dari harga barang, sehingga biaya layanan yang dibebankan ke pembeli tidak mengganggu. Setiap pesanan yang masuk tersimpan apa adanya di `lynk_orders.payload`, jadi setelah pembelian uji pertama, periksa tabel itu dan log **Edge Functions → lynk-webhook → Logs**. Pesanan yang paketnya tidak dikenali tetap tersimpan dengan `plan` kosong: isi `plan` lalu jalankan `select claim_lynk_order('<ref>', '<id akun>');` di SQL Editor.

Uji coba: beli produk termurah dengan akun Google lain (atau beri kupon 100% di Lynk.id), lalu pastikan dialog bayar berubah menjadi "Pembayaran diterima" dan status di Akun ikut berubah.

## Mengubah harga dan paket soal

- **Harga**: ubah harga produk di Lynk.id, lalu samakan `price` di Table Editor → `plans` (dipakai untuk tampilan dan untuk mengenali pesanan dari nominalnya). Langsung berlaku tanpa deploy ulang.
- **Memberi akses manual** (misalnya untuk penguji): SQL Editor →
  `update profiles set plan = 'lifetime' where email = '…';`
- **Paket soal trial**: sumbernya `scripts/starter/set{1,2}-{twk,tiu,tkp}.json`. Setelah diubah, bangun ulang dan periksa dengan
  `npx vitest run --config scripts/starter/vitest.config.ts`, yang menulis `scripts/starter/out/skd-starter-{1,2}.cpnsbundle.json`, lalu perbarui baris `skd-trial-1` dan `skd-trial-2` di tabel `bundles` (kolom `data`). Pembangunan gagal bila ada soal "perlu dicek", termasuk jawaban yang jauh lebih panjang dari pilihan lain, atau bila opsi TKP terbaik menjadi yang terpanjang di lebih dari seperempat soal. Paket dengan `access = 'paid'` hanya terlihat oleh pelanggan. Setiap edisi paket dimuat sekali per akun. Edisinya dikenali dari `exportedAt` set pertama, jadi baris yang diperbarui dengan hasil build baru menjadi edisi baru: akun yang sudah punya edisi lama mendapat soal edisi baru di set yang sama, dan nama setnya ikut berganti. Salinan edisi lama di akun itu digabung ke set tersebut, dan riwayat ujiannya ikut pindah. Set dikenali dari namanya tanpa "(Edisi N)", jadi set yang diganti namanya oleh pengguna tidak disentuh. Naikkan nomor edisi set itu di `EDITION` (`scripts/starter/build.ts`) setiap kali soalnya diubah, agar nama set menunjukkan edisinya.

## Mengunggah video pembahasan

Setelah video baru dirender dan dicatat (`node scripts/video/manifest.mjs …`), unggah semua berkas yang belum ada di bucket dengan satu perintah:

```sh
SUPABASE_SECRET_KEY=sb_secret_… node scripts/video/upload.mjs              # semua yang belum ada
SUPABASE_SECRET_KEY=sb_secret_… node scripts/video/upload.mjs tkp-tik      # hanya video ini
node scripts/video/upload.mjs --dry-run                                    # lihat daftarnya saja
```

- **Kuncinya:** Dashboard Supabase → proyek ini → **Project Settings → API Keys → Secret keys** (diawali `sb_secret_`; bila belum ada, buat dengan **Add new secret key**). Kunci lama `service_role` juga bisa. Jangan simpan kunci ini di repo atau di build aplikasi.
- **Bucketnya** mengikuti `access` di `src/data/videoMateri.ts`: video gratis ke `video`, video premium ke `video-premium`. Berkasnya `video/<slug>/<slug>-app.mp4`, dan namanya di bucket diambil dari `src/data/videoRender.json` (misalnya `tkp-tik.v1.mp4`).
- **Berkas lama tidak ditimpa.** Video yang diubah mendapat nomor versi baru dari `manifest.mjs` (`….v2.mp4`). Skrip lalu mengunggah nama baru itu. Karena namanya berbeda, pengguna langsung mendapat video baru walaupun berkas lama masih tersimpan di cache browser. Versi lama boleh dihapus dari bucket setelah build baru terpasang.
- **Pemeriksaan:** di akhir, skrip mencocokkan isi bucket dengan semua video di `videoRender.json`, termasuk ukurannya, dan gagal bila ada yang hilang.
- **Tanpa terminal:** Dashboard → **Storage** → bucket `video` → **Upload file**, lalu beri nama persis seperti kolom `file` di `videoRender.json`.

## Yang belum ada

- Data latihan, riwayat, dan set buatan pengguna masih tersimpan di browser masing-masing. Pindah perangkat memakai fitur cadangan (Pengaturan → Cadangan).
- Kunci setelah masa trial dijalankan di aplikasi (browser). Set yang sudah tersimpan di perangkat tidak dihapus, dan pengguna yang mengakali aplikasinya tetap tidak bisa memakai AI karena server ikut menolak.
