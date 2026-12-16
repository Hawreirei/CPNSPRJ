# Proposal Tips & Trik TIU

Rancangan dan rencana untuk halaman materi baru **Tips & Trik TIU**: cara cepat mengerjakan setiap tipe soal TIU (16 tipe dari kisi-kisi terbaru, ±60 trik), strategi umum TIU, dan tempat trik muncul di pembahasan, Laporan Skor, Buku Kesalahan, Kisi-kisi, Tanya AI, serta Drill Kilat. Belum ada kode aplikasi yang diubah.

| Berkas | Isi |
|---|---|
| [Proposal-Tips-Trik-TIU.pdf](Proposal-Tips-Trik-TIU.pdf) | Proposal lengkap, 13 halaman A4 mendatar |
| `proposal.html` | Sumber PDF di atas |
| `mockup/*.html` | Mockup statis (1440 × 900), dengan `app.css`, `nav.js`, `topics.js` |
| `img/` | Gambar mockup (2×) dan tangkapan layar Kamus dan Pola Jawaban versi 1.32.0 |

Isi proposal: ringkasan, posisi di antara materi yang ada, cakupan 16 tipe soal, 5 mockup (halaman topik, Strategi umum, figural, integrasi, HP dan Drill Kilat), isi trik per tipe soal, rancangan teknis, rencana tiga fase (1.33.0–1.35.0), risiko, dan keputusan yang diminta.

PDF dibuat ulang dari `proposal.html` dengan Chromium (Playwright `page.pdf`, `preferCSSPageSize`).
