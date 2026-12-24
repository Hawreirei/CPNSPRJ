# Video iklan SKORIN

Proyek Remotion untuk video iklan vertikal 1080 × 1920 (Reels dan TikTok), 30 fps, sekitar 90 detik. Terpisah dari aplikasi: punya `package.json` sendiri dan tidak ikut dibangun atau dipasang bersama web.

Naskah dan storyboard ada di [docs/video-iklan](../docs/video-iklan/README.md). Nomor adegan mengikuti storyboard; adegan 10, 11, dan 14 tidak dipakai.

## Menjalankan

```bash
cd video
npm install
npm run studio   # pratinjau dan ubah di Remotion Studio
npm run render   # hasilnya di video/out/iklan-skorin.mp4
```

## Isi folder

- `src/adegan/`: satu berkas per adegan. Tiap adegan juga punya komposisi sendiri di Studio, folder "Adegan".
- `src/lib/jadwal.ts`: lama tiap adegan dan kapan narasinya mulai. Potongannya jatuh di ketukan musik 105 bpm.
- `src/lib/rute.ts`: jalur kamera, yaitu titik fokus dan zoom di layar web 1280 × 800.
- `src/lib/Panggung.tsx`: laptop 3D, lantai bulatan, sorotan kuning, dan kursor.
- `src/lib/Teks.tsx`: judul dan subtitle. `src/naskah.ts`: waktu tiap kata dari narasi.
- `public/layar/`: tangkapan layar aplikasi (versi 1.38.0) dengan akun contoh, tiga kali ukuran asli.
- `public/suara/`: narasi (suara Leon), musik, dan efek suara dari ElevenLabs.

## Mengubah

- **Teks judul:** ubah `baris` di berkas adegannya.
- **Harga atau jumlah set:** tabel ada di `Adegan15.tsx`, angka hitungan di `Adegan13.tsx`. Tangkapan layar `harga.webp` dan narasinya juga perlu diperbarui.
- **Narator:** ganti `public/suara/vo-*.mp3`, lalu sesuaikan `LAMA_SUARA` di `jadwal.ts` dan waktu kata di `naskah.ts`.
- **Lama adegan:** ubah `LAMA` di `jadwal.ts`. Musik (`musik.mp3`) dipotong untuk jadwal sekarang, dengan drop di detik 5,4 dan 65,4.
