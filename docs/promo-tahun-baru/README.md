# Diskon Tahun Baru 50%: tutorial setting

**Periode:** Senin, 28 Desember 2026 pukul 00.00 WIB sampai Minggu, 3 Januari 2027 pukul 23.59 WIB.

| Paket | Harga normal | Harga promo |
| --- | --- | --- |
| Akses selamanya | Rp99.000 | **Rp49.500** |
| Langganan 1 bulan | Rp60.000 | **Rp30.000** |

Teks promo ada di [materi.md](materi.md), gambarnya di [gambar/](gambar/).

## 1. Sebelum promo: amankan aktivasi otomatis

**Kerjakan ini dulu, sebelum mengubah harga di Lynk.id.** Pesanan Akses selamanya sekarang dikenali dari harganya (Rp99.000), bukan dari nama produknya. Begitu harganya menjadi Rp49.500, pembeli membayar tetapi aksesnya tidak aktif.

Buka Supabase → **SQL Editor**, jalankan:

```sql
update public.plans set lynk_title = 'Akses Selamanya' where id = 'lifetime';
```

Cukup sekali dan tidak perlu dikembalikan setelah promo. Langganan 1 bulan sudah dikenali dari namanya.

## 2. Pasang diskon di Lynk.id

Lakukan untuk kedua produk, dimulai dari Akses selamanya.

1. Masuk ke dashboard Lynk.id, lalu buka produknya untuk diedit.
2. Di bagian harga, isi dua kolom ini:

   | Produk | Price (harga normal) | Sale Price (harga diskon) |
   | --- | --- | --- |
   | SKORIN Akses Selamanya | 99000 | 49500 |
   | SKORIN Langganan 1 Bulan | 60000 | 30000 |

   Jangan menurunkan **Price**. Harga coret muncul karena Price tetap harga normal dan **Sale Price** berisi harga diskon.
3. **Jangan mengubah judul produk.** Aktivasi otomatis mencari kata `Akses Selamanya` dan `Langganan 1 Bulan` di judul.
4. Ganti sampul dengan `gambar/lynk-selamanya.png` atau `gambar/lynk-1-bulan.png`. Simpan sampul lama untuk dipasang lagi setelah promo.
5. Tempel teks promo dari [materi.md](materi.md) di baris paling atas deskripsi. Di produk 1 bulan, ganti juga kalimat "Ambil Akses Selamanya seharga Rp99.000" menjadi Rp49.500.
6. Simpan.

**Flash Sale (opsional).** Banyak halaman produk Lynk.id menampilkan hitung mundur "Flash Sale End". Bila pilihan itu ada di dashboard kamu, isi waktu berakhir 3 Januari 2027 pukul 23.59 WIB. Bila tidak ada, pakai Sale Price saja dan matikan sendiri sesuai langkah 5.

**Tidak perlu voucher.** Diskon ini untuk semua orang, dan voucher menambah satu langkah saat checkout. Bila ada voucher lama yang masih aktif, periksa dulu supaya tidak memotong harga promo lagi.

Sumber kolom Price dan Sale Price: [FAQ Lynk.id tentang produk digital](https://lynk.id/faq/detail/685bb04cc61e91dc4490934e-5175-85009). Nama menu di dashboard bisa sedikit berbeda.

## 3. Samakan harga di aplikasi SKORIN

Menu **Akun** dan layar "trial berakhir" mengambil harga dari Supabase, bukan dari Lynk.id. Jalankan di **SQL Editor** saat promo mulai:

```sql
update public.plans set price = 49500, list_price = 99000 where id = 'lifetime';
update public.plans set price = 30000, list_price = 60000 where id = 'monthly';
```

Harga coret langsung tampil tanpa deploy ulang. Halaman depan dan `harga.html` tidak ikut berubah: harganya tertulis di kode, jadi masih Rp99.000 dan Rp60.000.

## 4. Cek sebelum menyebar promo

- [ ] Buka kedua produk di jendela penyamaran: harga coret dan harga promo tampil benar.
- [ ] Lanjut sampai halaman bayar: totalnya Rp49.500 dan Rp30.000, di luar biaya pembayaran kecil yang ditambahkan Lynk.id.
- [ ] Masuk ke SKORIN dengan akun trial, buka **Akun**: harga promo dan harga coret tampil.
- [ ] Setelah pesanan pertama masuk, jalankan:

```sql
select ref, plan, amount, claimed_at, received_at
from public.lynk_orders
where amount > 0
order by received_at desc
limit 10;
```

`plan` harus berisi `lifetime` atau `monthly`. `claimed_at` kosong berarti pembeli belum mendaftar atau belum mengonfirmasi email itu di SKORIN; aksesnya aktif setelah itu.

**Bila `plan` kosong**, isi paketnya, lalu minta pembeli membuka **Akun**, memilih paketnya, dan menekan **Saya sudah bayar, cek status**:

```sql
update public.lynk_orders set plan = 'lifetime'
where ref = 'NOMOR-PESANAN' and plan is null;
```

## 5. Setelah promo: kembalikan harga

Kerjakan begitu masuk Senin, 4 Januari 2027 pukul 00.00 WIB. Bila terlambat, harga promo masih berlaku padahal materi menyebut sudah selesai.

1. Di Lynk.id, kosongkan **Sale Price** di kedua produk (dan matikan Flash Sale bila dipakai).
2. Pasang kembali sampul lama, hapus teks promo dari deskripsi, dan kembalikan kalimat Rp99.000 di produk 1 bulan.
3. Di Supabase, jalankan:

```sql
update public.plans set price = 99000, list_price = null where id = 'lifetime';
update public.plans set price = 60000, list_price = null where id = 'monthly';
```

4. Hapus sorotan dan sematan promo di media sosial.

## Berkas gambar

| Berkas | Ukuran | Dipakai untuk |
| --- | --- | --- |
| `feed-1-promo` sampai `feed-5-ajakan` | 1080 × 1350 | Carousel Instagram atau slide foto TikTok; gambar 1 bisa berdiri sendiri |
| `feed-hari-terakhir` | 1080 × 1350 | Feed 3 Januari |
| `story-1-promo` | 1080 × 1920 | Story dan status WhatsApp, 28 Desember |
| `story-2-tahun-baru` | 1080 × 1920 | Story dan status WhatsApp, 1 Januari |
| `story-3-hari-terakhir` | 1080 × 1920 | Story dan status WhatsApp, 3 Januari |
| `lynk-selamanya`, `lynk-1-bulan` | 1080 × 1080 | Sampul produk Lynk.id |

Mengubah teks atau harga di gambar: edit `sumber/gambar.html`, lalu jalankan `node docs/promo-tahun-baru/sumber/render.mjs` (butuh Playwright).
