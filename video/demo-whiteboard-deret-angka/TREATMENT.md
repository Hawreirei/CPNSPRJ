# Deret Angka · Whiteboard Explainer · demo 10 detik

Untuk SKORIN, video pembahasan per tipe soal. 1080×1920, 24 fps, **tanpa suara narasi dan tanpa subtitle**: semua dipahami dari papan. Bahasa di layar: Indonesia.

Isi diambil dari `src/data/trikTiu.ts`, tipe Deret Angka, soal coba (diperiksa mathjs di unit test):
3, 4, 7, 12, 19, 28, … → selisih 1, 3, 5, 7, 9 (naik 2) → selisih berikutnya 11 → **39**.

## Tiga struktur kandidat
1. **Bukti turun ke bawah**: deret di atas, setiap baris di bawahnya satu tingkat selisih, lalu jawabannya naik kembali ke atas. Seperti tangga.
2. **Dua pena**: satu pena menulis deret, pena kedua langsung menulis selisihnya; berpacu.
3. **Tebak salah dulu**: tulis 37 (selisih 9 lagi), dicoret, lalu cara benar. Terlalu banyak untuk 10 detik.

Dipilih **1**: pola "turun dua tingkat, naik lagi" adalah triknya sendiri, dan papan bisa menunjukkannya tanpa kata. Gerak turun-naik kamera = alur berpikir.

## Logline dan arc
Satu tanda tanya di ujung deret; papan menuruni selisih sampai menemukan pola yang tetap (+2), lalu membawanya naik lagi sampai tanda tanya berubah menjadi 39.
Setup: deret + "?" → turn: baris +2 yang tetap → ending: penghapus menghapus "?", 39 ditulis dan dilingkari.

## Benchmark
- Pelajari: minutephysics (satu kalimat = satu gambar, geometri paling sederhana); papan yang dibaca dari atas ke bawah seperti catatan guru.
- Jangan ambil: gambar, tangan, musik, atau tata letak mereka.

## Warna (tiga spidol)
- Hitam `#23262c`: deret, struktur.
- Biru `#2259BD` (biru SKORIN): proses, selisih.
- Oranye `#d97757`: hal terpenting di tiap wilayah: "?", baris +2, +11, 39.

## Shot list (satu papan, tanpa potong)
| # | Waktu | Framing | Gerak | Alasan |
|---|---|---|---|---|
| 1 | 0.0–1.3 | close pada "?" | tahan, lalu pull back | hook: pertanyaan dulu |
| 2 | 1.3–3.6 | full deret | track kiri→kanan mengikuti pena biru | selisih ditulis satu per satu |
| 3 | 3.6–5.6 | medium baris selisih | tilt turun + push sedikit | turun satu tingkat: +2 tetap |
| 4 | 5.6–7.4 | medium kanan | naik mengikuti panah +11 | membawa pola naik kembali |
| 5 | 7.4–10.0 | full papan | pull back, tahan | penghapus, 39, lingkaran; papan dibaca utuh |

## Beat sheet
- 0.0 judul "DERET ANGKA" sudah tertulis kecil di atas? Tidak: 0.0 "?" ditulis oranye, besar, dekat.
- 0.4–1.3 deret 3, 4, 7, 12, 19, 28 ditulis cepat (kamera mundur).
- 1.3–3.6 lima busur biru + "+1 +3 +5 +7 +9".
- 3.6–5.6 empat busur kecil oranye + "+2" (tingkat dua), kotak oranye mengelilingi baris +2.
- 5.6–6.6 "+2" baru diteruskan → "+11" oranye.
- 6.6–7.4 panah dari +11 naik ke "?".
- 7.4–8.2 penghapus menghapus "?" (sisa bayangan tetap).
- 8.2–9.0 "39" ditulis oranye, dilingkari dua kali.
- 9.0–10.0 tahan papan penuh; label "selisih → selisih lagi" sudah tertulis sejak 3.6 di kiri.

## Cue map
Tanpa musik penuh: 96 bpm (0,625 dtk per ketuk). Setiap selisih biru = satu nada marimba yang naik (C, D, E, G, A); +2 = ketukan woodblock; +11 = nada B; 39 = akor C mayor (marimba + glockenspiel). Satu jeda hening 7,2–7,4 sebelum penghapus.

## Desain suara
| Bagian | Latar | Foley | Musik |
|---|---|---|---|
| 0–1.3 | room tone pelan | spidol di papan, decit pada "?" | – |
| 1.3–3.6 | room tone | spidol biru per busur | marimba naik per selisih |
| 3.6–5.6 | room tone | spidol oranye, tick | woodblock per +2 |
| 5.6–7.4 | room tone | spidol, decit panjang di panah | nada B |
| 7.2–7.4 | hening | – | – |
| 7.4–10 | room tone | penghapus felt, spidol, tutup spidol | akor penutup |

## Teks
Tulisan tangan satu garis dari engine papan, ditulis sesuai urutan goresan. Tanpa subtitle (tidak ada narasi). Label kecil: "DERET ANGKA" (judul, atas), "selisih" dan "selisih lagi" (kiri baris).
