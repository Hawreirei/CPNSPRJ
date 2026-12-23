# Rencana: Video Pembahasan per Tipe Soal

Status: **rencana, belum ada kode aplikasi yang diubah.** Artstyle sudah diputuskan pemilik: **Sketchnote, 16:9 (1920×1080), tanpa voice-over**. Semua penjelasan ditulis di layar dan suaranya hanya bunyi pena serta musik ringan (lihat [§10](#10-keputusan-yang-diminta)). Pilot Deret Angka ada di `video/deret-angka/`.

## 1. Ringkasan

Setiap tipe soal SKD mendapat satu video pendek (±60–120 detik) yang membahas **cara mengenali, cara cepat, dan jebakan** tipe itu. Isinya tidak ditulis ulang dari nol: videonya adalah versi tonton dari data yang sudah ada dan sudah diperiksa unit test:

| Materi | Sumber data | Jumlah video |
|---|---|---|
| Tips & Trik TIU (16 tipe soal) | `src/data/trikTiu.ts` | 16 |
| Strategi umum TIU | `STRATEGI_TIU` di `src/data/trikTiu.ts` | 1 |
| Pola Jawaban TWK (5 topik) | `src/data/polaJawaban.ts` | 5 |
| Pola Jawaban TKP (6 aspek) | `src/data/polaJawaban.ts` | 6 |
| **Total** | | **28** |

Prinsip utama: **video tidak boleh berbeda dari halaman.** Angka, kunci, target waktu, dan nama trik di video diambil dari data yang sama dengan halaman Tips & Trik dan Pola Jawaban, dan test akan gagal bila data berubah setelah video dirender (lihat [§6](#6-menjaga-video-tetap-benar)).

## 2. Kenapa per tipe soal

- Satuannya sudah ada: halaman Trik dan Pola dibagi per tipe, Laporan Skor menghitung waktu per tipe, kartu "Trik cepat" muncul per tipe. Video per tipe langsung punya tempat di semua titik itu.
- Pendek dan bisa ditonton saat dibutuhkan: pengguna yang salah di Deret Angka cukup menonton video Deret Angka, bukan satu video 30 menit.
- Mudah diperbarui: bila satu trik berubah, cukup satu video yang dirender ulang.
- Satu video bisa dipakai dua kali: di aplikasi dan sebagai konten promosi (TikTok/Reels/Shorts) yang mengarah ke SKORIN.

## 3. Struktur satu video (template episode)

Semua video memakai urutan yang sama, supaya pengguna tahu harus menunggu bagian apa. Setiap bagian menjadi **bab** (chapter) yang bisa diklik di pemutar.

| # | Bab | Durasi | Isi | Sumber data |
|---|---|---|---|---|
| 1 | Hook | 0–5 dtk | Satu soal tipe ini di layar + jam: "Soal ini harusnya selesai dalam 35 detik." | `coba` / generator Lab Pola, `TEMPO` |
| 2 | Kenali | ±10 dtk | Ciri dan frasa kunci tipe soal ini | `kenali.teks`, `kenali.frasa` |
| 3 | Cara biasa vs cara cepat | ±30 dtk | Soal yang sama dikerjakan dua cara, jam berjalan di keduanya | `trik[].biasa`, `trik[].cepat` (detik) |
| 4 | Trik lain | ±20–40 dtk | 1–2 trik tambahan, paling banyak 3 trik per video; sisanya di halaman | `trik[]` |
| 5 | Jebakan | ±10–15 dtk | Pengecoh yang paling sering menjebak | `jebakan[]` |
| 6 | Penutup | ±5–10 dtk | Target waktu + ajakan: "Coba 5 soal di Drill Kilat" | `TEMPO`, `drillPath` |

Untuk TWK dan TKP, bab 3–4 menjadi "Ciri jawaban terbaik" dan bab 5 "Jebakan", dengan contoh soal dari Pola Jawaban. Untuk TKP, ditunjukkan mengapa satu pilihan bernilai 5 dan pilihan "tampak baik" lain bernilai lebih rendah.

Aturan isi:
- Batas 2 menit. Bila tidak muat, kurangi trik, bukan percepat narasi.
- Tanpa nomor dan tahun keputusan di layar (sama dengan aturan Kisi-kisi), supaya video tidak cepat usang.
- Soal figural, Tabel Angka, dan Analisis Data digambar dengan generator aplikasi sendiri (`src/domain/figural`, Lab Pola), sehingga gambar di video sama persis dengan yang dilihat di latihan.
- Tidak memakai logo atau nama BKN sebagai merek; tetap "bukan produk resmi BKN".

## 4. Di mana video muncul di aplikasi

Fase awal (wajib):
1. **Tips & Trik TIU** (`/trik?topik=…`): kartu video di bawah judul tipe soal, sebelum "Kenali". Strategi umum juga mendapat video.
2. **Pola Jawaban TWK & TKP** (`/pola`): kartu video di setiap topik.

Fase integrasi (menyusul, murah karena satuannya sama):
3. Kartu **"Trik cepat"** di pembahasan soal TIU: tautan "Tonton video (1:24)" langsung ke bab "Cara cepat".
4. **Laporan Skor**, tabel "TIU: waktu per tipe soal": ikon video di samping tipe yang terlalu lama.
5. **Hasil Drill Kilat**: bila rata-rata lewat target, sarankan video tipe itu.
6. **Buku Kesalahan**: saran trik setelah alasan "Kehabisan waktu"/"Salah hitung" ikut menautkan video.
7. **Kisi-kisi SKD**: tanda "Video" di sub-materi yang punya video.
8. Opsional: halaman indeks **Materi → Video Pembahasan** (`/video`) berisi semua video dengan tanda "sudah ditonton".

### Perilaku pemutar

- Elemen `<video>` bawaan browser (MP4 progresif). Tidak perlu HLS untuk video ≤ 2 menit; Safari/iOS, Android, dan desktop memutarnya tanpa pustaka tambahan.
- **Hemat kuota:** `preload="none"` dan poster gambar kecil. Video tidak diunduh sama sekali sampai tombol putar ditekan. Ukuran berkas ditampilkan di poster ("1:24 · 5,2 MB").
- Tidak pernah autoplay. Menghormati "kurangi gerakan".
- Tanpa voice-over, jadi tidak perlu subtitle. Semua penjelasan sudah tertulis di video dan setiap teks ditahan cukup lama untuk dibaca (diperiksa `readcheck`).
- Daftar bab di bawah video; klik bab untuk melompat.
- "Baca naskah" (bisa dilipat) untuk yang tidak bisa memutar video.
- Kecepatan putar 1×/1,25×/1,5×.
- Video 16:9 untuk layar laptop, lebarnya mengikuti kartu.
- **Tombol layar penuh (wajib untuk HP):**
  - Android/desktop: `requestFullscreen()` pada wadah video, lalu `screen.orientation.lock('landscape')` bila didukung. Kunci dilepas saat keluar dari layar penuh.
  - iOS Safari tidak mendukung `requestFullscreen` pada elemen biasa, jadi memakai `video.webkitEnterFullscreen()` (layar penuh bawaan iOS, ikut memutar saat HP dimiringkan).
  - Di HP yang sedang tegak, poster menampilkan petunjuk kecil "Miringkan HP untuk layar penuh". Dengan begitu video 16:9 tetap memenuhi layar HP.
- Tidak masuk precache PWA (pola `globPatterns` sekarang tidak mencakup `.mp4`, jadi sudah aman). Saat offline, kartu video menampilkan "Butuh koneksi internet" alih-alih pemutar rusak.

## 5. Rancangan teknis

### Data

Satu modul baru `src/data/videoMateri.ts`, dimuat bersama halaman (lazy, seperti `trikTiu.ts`), tidak menambah unduhan awal:

```ts
interface VideoMateri {
  id: string;               // 'tiu-deret-angka'
  subtest: 'TIU' | 'TWK' | 'TKP';
  topic: string;            // sama dengan TRIK_TOPICS / POLA_TOPICS, atau 'Strategi umum'
  src: string;              // URL MP4
  poster: string;           // path poster (di repo)
  captions: string;         // path .vtt (di repo)
  durationSec: number;
  bytes: number;            // untuk label "5,2 MB"
  chapters: { at: number; label: 'Hook' | 'Kenali' | 'Cara cepat' | 'Trik lain' | 'Jebakan' | 'Penutup' }[];
  dataHash: string;         // hash isi data trik/pola saat video dirender (§6)
  renderedAt: string;       // tanggal render
}
```

Modul kecil `src/domain/video.ts` (seperti `domain/trik.ts`): `hasVideo(subtest, topic)`, `videoFor(...)`, `videoPath(...)`, supaya titik integrasi tidak perlu memuat seluruh data.

Komponen baru `src/components/VideoCard.tsx`: poster, tombol putar, `<video>` dengan `<track>`, bab, naskah, status offline.

Kemajuan menonton (opsional, fase integrasi): tabel Dexie `videoViews` (`videoId`, detik terjauh, selesai pada) dan ikut sinkron akun lewat `src/sync/cloudSync.ts` seperti tabel lain.

### Penyimpanan berkas video

Perkiraan ukuran: 1920×1080, H.264 CRF ±26, AAC 96 kbps, grafis datar (kertas dan tinta) → ±3–6 MB per menit; diukur ulang dari pilot. 28 video ≈ **100–250 MB**. Poster (±30 KB) dan `.vtt` (±3 KB) kecil, jadi disimpan di repo (`public/video/`), satu asal dengan aplikasi.

**Keputusan (22 Desember 2026): Supabase Storage dulu**, di proyek yang sudah ada (`aehnismvyxgihmsftane`, paket Free).

| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| **A. Supabase Storage** (dipilih) | Sudah dipakai; tanpa domain atau akun baru; berjalan di Cloudflare Pages maupun GitHub Pages; video premium bisa dikunci sungguhan dengan bucket privat + `has_paid_access()` + signed URL | Egress paket Free kecil: 5 GB + 5 GB cached per bulan (±2.000 tonton penuh video 5 MB). Melewati kuota bisa membatasi **seluruh proyek**, termasuk login dan sinkron |
| B. Cloudflare R2 | Egress gratis | Produksi butuh domain sendiri (r2.dev dibatasi dan hanya untuk pengembangan), atau Pages Functions di skorin.pages.dev; video premium butuh Worker |
| C. Di repo (`public/`) | Tanpa infrastruktur baru, tanpa ubah CSP | Repo membengkak permanen (setiap render ulang menambah riwayat git); batas 25 MiB per berkas di Cloudflare Pages; tidak bisa dikunci premium |
| D. YouTube unlisted | Gratis, streaming adaptif | Iklan dan rekomendasi membawa pengguna keluar aplikasi, cookie pihak ketiga, tidak bisa dikunci premium, CSP `frame-src` |

Rancangan Supabase (dibangun di 1.38.0, `supabase/migrations/20261222000000_video_storage.sql`):
- Bucket **publik** `video` untuk video gratis: dibaca lewat URL publik dan CDN Supabase (kuota *cached egress* terpisah), bisa diputar di semua build, termasuk tanpa akun.
- Bucket **privat** `video-premium` untuk video premium: kebijakan `storage.objects` (select) hanya bila `public.has_paid_access()`. Klien meminta signed URL (`createSignedUrl`, berlaku 1 jam) saat tombol putar ditekan, bukan saat halaman dibuka; URL kedaluwarsa diminta ulang sekali dan video lanjut di detik yang sama. Build tanpa akun hanya menampilkan naskah video premium.
- Hanya MP4, paling besar 50 MB per berkas. Berkas diunggah lewat dashboard atau CLI (service role); tidak ada kebijakan yang mengizinkan pengguna menulis.
- Batas kuota Free: penyimpanan 1 GB (28 video versi aplikasi ±140 MB; master 1080p untuk media sosial tidak diunggah) dan 50 MB per berkas.
- **Pemantauan egress:** cek pemakaian di dashboard Supabase setiap minggu. Pada ±70% kuota bulanan, pilih: naik ke Pro ($25/bulan, 250 GB egress) atau pindahkan berkas ke R2. Pindah tidak mengubah komponen, karena URL hanya dibentuk di `domain/video.ts`.

Perubahan CSP (`vite.config.ts`): `media-src 'self' https://aehnismvyxgihmsftane.supabase.co`. Poster dan track keterangan suara (`public/video/tanpa-narasi.vtt`, "tanpa narasi") satu asal dengan aplikasi, jadi tidak perlu CORS untuk `<track>`.

Cache: nama berkas memuat versi (`tiu-deret-angka.v2.mp4`), sehingga video baru tidak tertahan cache CDN atau browser.

### Akses: gratis atau premium

Perlu diputuskan (lihat §10). Catatan jujur: menyembunyikan tombol saja **bukan** penguncian, karena URL video publik tetap bisa dibagikan. Penguncian sungguhan butuh URL bertanda tangan berumur pendek (Edge Function Supabase yang memeriksa `hasPaidAccess`, atau Worker R2). Usul: video Strategi umum dan 2–3 tipe soal gratis sebagai contoh (juga dipakai untuk promosi), sisanya premium.

## 6. Menjaga video tetap benar

Ini bagian terpenting, karena video lebih mahal diperbaiki daripada teks.

1. **Naskah disusun dari data.** Skrip `scripts/video/naskah.mjs` membuat draf naskah per tipe dari `trikTiu.ts`/`polaJawaban.ts` (kenali, trik terpilih, jebakan, target). Draf lalu disunting manual supaya enak didengar, tetapi angkanya tetap dari data.
2. **Angka diperiksa.** Setiap hitungan yang diucapkan di video harus berasal dari `trik[].check` atau `coba` yang sudah diperiksa mathjs di `src/__tests__/trikTiu.test.ts`. Unit test baru membaca naskah final dan gagal bila ada angka hasil hitungan yang tidak ada di data.
3. **Deteksi video usang.** `dataHash` di manifest = hash isi data tipe soal itu saat render. Unit test `video.test.ts` menghitung ulang hash dari data sekarang; bila berbeda, test gagal dengan pesan "Trik Deret Angka berubah setelah video dirender: render ulang video, atau perbarui dataHash bila perubahannya tidak menyentuh isi video." Jadi setiap perubahan trik memaksa keputusan sadar.
4. **Manifest diperiksa.** Test juga memastikan: setiap `topic` ada di `TRIK_TOPICS`/`POLA_TOPICS`; bab urut naik dan < durasi; setiap video punya poster dan `.vtt` yang ada di `public/video/`; `.vtt` valid dan berakhir sebelum durasi.
5. **Daftar periksa per video** (dicatat di `video/<slug>/QA.md`):
   - kunci dan angka sama dengan halaman;
   - durasi ≤ 2 menit, target waktu yang disebut sama dengan `TEMPO`;
   - teks terbaca di layar 360 px (tinggi huruf minimum ditetapkan di brief);
   - subtitle sinkron (selisih ≤ 0,3 dtk);
   - loudness ±−16 LUFS, tanpa clipping;
   - berkas `faststart` (moov di depan, supaya bisa mulai diputar sebelum selesai diunduh);
   - ukuran ≤ 8 MB untuk versi aplikasi;
   - contact sheet (satu gambar per bab) ditinjau sebelum dikirim.

## 7. Alur produksi (dikerjakan di sesi ini)

Video dibuat di sini dengan kode (render lewat Chromium/Playwright dan ffmpeg yang sudah tersedia di lingkungan), mengikuti artstyle dari brief.

```
video/
  <slug>/                 sumber satu video (masuk git)
    naskah.md             naskah final + pembagian bab
    film.*                adegan (format tergantung toolchain artstyle)
    QA.md                 daftar periksa yang sudah dicentang
  out/                    hasil render (di .gitignore)
scripts/video/
  naskah.mjs              draf naskah dari data trik/pola
  encode.sh               master 1920×1080 → versi aplikasi (1920×1080, CRF lebih tinggi) + poster + faststart
  manifest.mjs            tulis durasi, ukuran, bab, dataHash ke src/data/videoMateri.ts
  upload.mjs              unggah MP4 ke bucket Supabase `video` (§5)
```

Langkah per video:
1. Draf naskah dari data → sunting → **disetujui pemilik**.
2. Draf bisu (tanpa suara) + contact sheet → **dikoreksi pemilik**.
3. Suara: tanpa voice-over (keputusan pemilik). Hanya bunyi pena dan musik sintetis yang mengikuti kejadian di halaman (`mix.py`).
4. Render master 1920×1080, versi aplikasi, poster, dan daftar bab (`chapters` dari halaman).
5. QA (§6), unggah, perbarui manifest, commit.

Bila artstyle memakai toolchain yang sudah ada di repo `Hawreirei/Content` (gaya kertas `vmath` atau `toon3d`), sumber adegan dan alat render tetap di sana (`films/cpns-<slug>/`), dan repo ini hanya menyimpan naskah, manifest, poster, dan subtitle. Diputuskan setelah brief diterima.

## 8. Fase kerja

| Fase | Isi | Hasil |
|---|---|---|
| **0. Pilot** | Brief artstyle diterima. Satu video end-to-end: **Deret Angka** (tipe kilat, visual angka kuat, cocok untuk contoh). Bucket Supabase `video` dipasang. | 1 video disetujui; template episode dan toolchain terkunci |
| **1. Pemutar di aplikasi** | `VideoCard`, `videoMateri.ts`, `domain/video.ts`, CSP, kartu video di `/trik`, unit test manifest + dataHash, e2e (poster tampil, video tidak diunduh sebelum diputar, subtitle ada, layar 360 px, axe), README, Bantuan, changelog | Rilis kecil dengan 1 video pilot |
| **2. TIU** | 15 tipe sisanya + Strategi umum, dalam batch: Verbal (3), Numerik (10, dua batch), Figural (3) | 17 video TIU |
| **3. TWK & TKP** | Kartu video di `/pola`; 5 video TWK + 6 video TKP | 11 video |
| **4. Integrasi** | Trik cepat, Laporan Skor, Drill Kilat, Buku Kesalahan, Kisi-kisi, halaman `/video`, kemajuan menonton + sinkron akun | Video muncul di tempat pengguna butuh |

Setiap fase satu PR dengan kenaikan versi dan entri changelog, seperti Tips & Trik TIU (1.33.0–1.35.0).

Bujet unduhan awal (`scripts/check-bundle.mjs`, 210 KB) tidak berubah: data dan komponen video hanya dimuat oleh halaman yang memakainya.

## 9. Brief artstyle yang dibutuhkan

Supaya pilot bisa langsung dibuat, mohon brief mencakup:

1. **Rasio**: 9:16 (rekomendasi: satu render untuk aplikasi dan media sosial) atau 16:9.
2. **Gaya visual**: contoh/acuan (gaya kertas Hawreirei, Toon 3D, papan tulis, motion graphic datar, dll.), palet (ikut brand SKORIN di `docs/brand/panduan-brand-skorin.pdf`? warna TWK/TIU/TKP?), huruf (Plus Jakarta Sans seperti aplikasi?).
3. **Host/karakter**: ada pembawa acara atau hanya tangan/kursor/teks?
4. **Suara**: direkam sendiri atau suara sintetis; nada (santai, tegas, guru).
5. **Musik dan efek suara**: ada/tidak, seberapa keras.
6. **Elemen tetap**: intro (berapa detik), logo/watermark SKORIN (diputuskan: bilah biru di bawah layar, lihat §10 no. 8), penutup, ajakan di akhir.
7. **Teks di layar**: subtitle dibakar ke video (untuk media sosial) atau hanya subtitle terpisah (aplikasi), ukuran minimum.
8. **Contoh**: satu video atau gambar yang paling mendekati keinginan.

## 10. Keputusan yang diminta

| # | Keputusan | Usul |
|---|---|---|
| 1 | Rasio video | **Diputuskan:** 16:9, 1920×1080 (layar laptop); di HP lewat tombol layar penuh |
| 2 | Gratis atau premium | Strategi umum + 2–3 tipe gratis, sisanya premium (dengan URL bertanda tangan) |
| 3 | Penyimpanan | **Diputuskan:** Supabase Storage dulu; Pro atau R2 bila egress ±70% |
| 4 | Suara | **Diputuskan:** tanpa voice-over; penjelasan teknis ditulis di layar |
| 5 | Video pilot | Deret Angka |
| 6 | Urutan | TIU dulu (datanya paling lengkap dan ada target waktu), lalu TWK & TKP |
| 7 | Tempat sumber adegan | **Diputuskan:** repo ini, `video/<slug>/` (gaya Sketchnote, dirender dengan Chromium + ffmpeg) |
| 8 | Gaya visual | **Diputuskan:** Sketchnote, tampilan C "Bingkai biru": palet brand SKORIN (tinta navy, marker dan pita biru #2259BD, satu aksen kuning #FFC93C, kertas bertitik biru muda), dan bilah biru di bawah layar sebagai watermark (logo putih dan "Tips & Trik TIU · {topik}") |

## 11. Risiko

| Risiko | Penanganan |
|---|---|
| Video usang saat trik diubah | `dataHash` + test gagal (§6) |
| Angka di video salah | Angka hanya dari data yang diperiksa mathjs; test naskah |
| Kuota egress Supabase Free habis dan proyek dibatasi | `preload="none"`, signed URL hanya saat diputar, 720p/480p untuk aplikasi, pantau mingguan, ambang 70% untuk naik Pro atau pindah ke R2 |
| Kuota data pengguna | Tidak diunduh sebelum diputar; ukuran ditampilkan; naskah bisa dibaca |
| Video premium bocor | URL bertanda tangan, bukan sekadar menyembunyikan tombol |
| Produksi 28 video lama | Template episode tetap, naskah dari data, batch per kelompok, pilot dulu |
| Aturan SKD berubah | Tanpa nomor/tahun keputusan di layar; isi per tipe soal, bukan per regulasi |
