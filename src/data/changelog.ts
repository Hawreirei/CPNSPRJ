/*
 * What changed for the learner, per version, newest first (#71). The one source for the "Apa yang
 * baru" button on the dashboard, the history in Bantuan, and CHANGELOG.md (`npm run changelog`
 * writes it; a unit test fails when it is out of date). Only changes a learner notices, briefly.
 *
 * Releasing: raise `version` in package.json and add its entry here, in the same PR as the change.
 */

export interface Release {
  /** Semver, e.g. "1.2.0"; the newest must equal package.json's version (unit test). */
  version: string;
  /** YYYY-MM-DD. */
  date: string;
  /** One line each, as the learner would put it. */
  items: string[];
}

export const CHANGELOG: Release[] = [
  {
    version: '1.41.1',
    date: '2027-01-01',
    items: [
      'Halaman Syarat dan Ketentuan, Kebijakan Privasi, serta Paket dan Harga selalu menampilkan isi terbaru. Sebelumnya, perangkat yang lama tidak membuka SKORIN bisa menampilkan versi lama lebih dulu.',
    ],
  },
  {
    version: '1.41.0',
    date: '2026-12-30',
    items: [
      'Semua Tryout Perdana dan Premium diperbarui: 113 soal hafalan TWK yang tersisa diganti soal kasus. Temanya sama, tetapi kini Anda menerapkannya pada sebuah kejadian. Akun yang sudah punya set itu mendapat soal edisi baru di set yang sama, dan riwayat ujiannya tetap ada.',
      'Soal yang memakai aturan lama ikut diperbaiki. Di Tryout Premium 20, soal lama menyebut laporan harta kekayaan (LHKPN) disampaikan paling lambat tiga bulan; aturan yang berlaku adalah dua bulan. Di Tryout Premium 17, pembahasan batas hadiah pernikahan kini Rp1.500.000.',
    ],
  },
  {
    version: '1.40.1',
    date: '2026-12-28',
    items: [
      'Pembahasan soal gambar matriks tidak lagi menyebut "arah panah" pada soal yang gambarnya bukan panah. Kunci jawabannya sejak awal sudah benar.',
      'Tryout Premium 3, 6, 9, 14, 15, 17, dan 19 diperbarui karena masing-masing memuat satu soal seperti itu. Akun yang sudah punya set itu mendapat soal edisi baru di set yang sama, dan riwayat ujiannya tetap ada.',
    ],
  },
  {
    version: '1.40.0',
    date: '2026-12-28',
    items: [
      'Tujuan setiap materi di halaman Kisi-kisi SKD diperbarui mengikuti kisi-kisi SKD CPNS terbaru. TWK kini menekankan memahami dan menerapkan, bukan sekadar menghafal, dan soal baru buatan AI ikut memakai tujuan ini.',
      'Tryout Perdana 1 dan 2 serta 16 Tryout Premium diperbarui: 47 soal hafalan tentang UUD 1945 dan NKRI diganti soal kasus. Pengetahuan yang diuji sama, tetapi kini Anda menerapkannya pada sebuah kejadian. Akun yang sudah punya set itu mendapat soal edisi baru di set yang sama, dan riwayat ujiannya tetap ada.',
    ],
  },
  {
    version: '1.39.1',
    date: '2026-12-25',
    items: [
      'Kabar pembaruan di Beranda kini berupa tombol kecil "Apa yang baru" dengan tanda merah, tidak lagi kartu besar. Klik untuk membaca perubahannya; setelah ditutup, tombolnya hilang sampai ada versi baru.',
    ],
  },
  {
    version: '1.39.0',
    date: '2026-12-24',
    items: [
      'Video pembahasan di Tips & Trik TIU untuk ke-16 tipe soal TIU dan Strategi umum (masing-masing paling lama 2 menit). Videonya tanpa suara narasi: cara mengenali soal, urutan kerja, contoh soal, trik lain, dan jebakannya ditulis langsung di layar, jadi bisa ditonton tanpa suara.',
      'Tips & Trik Pasangan Bernilai Sama punya trik baru, akar digit: cara mencoret opsi saat angka satuannya sama semua, misalnya berakhiran 0 semua.',
      'Pola Jawaban TWK punya video pembahasan untuk kelima topiknya: ciri jawaban terbaik, contoh soal dibahas opsi demi opsi, dan jebakannya.',
      'Pola Jawaban TKP punya video pembahasan untuk keenam topiknya, dari Pelayanan Publik sampai Anti Radikalisme: setiap pilihan contoh soal diberi nilai 1 sampai 5 beserta alasannya, termasuk mengapa pilihan yang tampak baik bernilai lebih rendah.',
      'Contoh soal Pola Jawaban TWK dan TKP ditulis ulang agar lebih HOTS: soalnya memuat detail yang menentukan jawaban, dan kelima pilihan sama panjang serta sama-sama masuk akal, jadi jawaban tidak bisa ditebak dari pilihan yang paling panjang. Kelima videonya ikut diperbarui.',
      'Video baru diunduh saat Anda menekan putar, dan ukurannya tertulis di kartu. Klik bab untuk melompat ke bagian yang dibutuhkan, ubah kecepatan, atau buka "Baca naskah" bila video tidak bisa diputar.',
      'Di HP, tekan "Layar penuh" lalu miringkan HP supaya video memenuhi layar.',
      'Tryout Perdana 2 (Edisi 8) dan Tryout Premium 5, 9, 13, serta 14 diperbarui: pilihan jawaban TKP ditulis ulang agar sama panjang, jadi memilih yang paling panjang tidak lagi menaikkan nilai. Akun yang sudah punya set itu mendapat soal edisi baru di set yang sama, dan riwayat ujiannya tetap ada.',
    ],
  },
  {
    version: '1.38.0',
    date: '2026-12-24',
    items: [
      'Sepuluh jenis soal gambar baru yang lebih eksploratif untuk analogi, deret, dan matriks: helai rambut melengkung yang diputar, bulu, spiral, pusaran, cincin bercelah seperti labirin, gelombang, gumpalan berserat, ranting, dan mata.',
      'Bentuk baru juga dicampur: aturan dari rambut dipindahkan ke spiral (Analogi lintas bentuk), tiga bentuk dalam satu matriks, dan matriks yang kotak ketiganya hasil menumpuk dua kotak pertama.',
      'Semuanya bisa dicoba di Lab Pola pada tiga tingkat kesulitan dan otomatis ikut di set baru, gratis tanpa AI. Setiap soal diperiksa agar jawabannya tepat satu.',
    ],
  },
  {
    version: '1.37.0',
    date: '2026-12-21',
    items: [
      'Tiga Tryout Premium baru (Tryout Premium 19 sampai 21) untuk pelanggan, sehingga kini ada 21 set Tryout SKD: 2 Tryout Perdana dan 19 Tryout Premium. Setiap set berisi 110 soal tingkat sulit sesuai kisi-kisi terbaru, lengkap dengan kunci dan pembahasan.',
    ],
  },
  {
    version: '1.36.1',
    date: '2026-12-16',
    items: [
      'Soal Tryout Perdana 2 dan beberapa Tryout Premium dirapikan: soal Anti Radikalisme tidak lagi mengaitkan paham radikal dengan agama tertentu, dan soal penalaran induktif memakai bentuk "kesimpulan yang paling mungkin" sesuai kisi-kisi terbaru.',
    ],
  },
  {
    version: '1.36.0',
    date: '2026-12-16',
    items: [
      'Tiga Tryout Premium baru (Tryout Premium 16 sampai 18) untuk pelanggan, sehingga kini ada 18 set Tryout SKD: 2 Tryout Perdana dan 16 Tryout Premium. Setiap set berisi 110 soal tingkat sulit sesuai kisi-kisi terbaru, lengkap dengan kunci dan pembahasan.',
      'Soal di set baru memakai kasus dan konteks yang berbeda dari set sebelumnya, dan pilihan jawabannya tetap tidak bisa ditebak dari panjangnya.',
    ],
  },
  {
    version: '1.35.0',
    date: '2026-12-16',
    items: [
      'Drill Kilat: 5 soal satu tipe TIU dengan cincin waktu sesuai target dari Tips & Trik TIU. Lewat target, cincin menjadi kuning dan waktunya tetap dicatat, tanpa memaksa pindah soal.',
      'Hasil Drill Kilat di Laporan Skor: jumlah benar, rata-rata waktu dibanding target, berapa soal selesai dalam target, dan waktu setiap soal. Soal yang salah masuk Buku Kesalahan, dan drill dihitung untuk streak seperti latihan.',
      'Soal drill diambil dari Bank Soal dulu; soal gambar, Tabel Angka, dan Analisis Data dibuat langsung oleh aplikasi tanpa AI.',
      'Drill Kilat bisa dibuka dari halaman Tips & Trik TIU, kartu "Trik cepat" di pembahasan, dan tabel waktu per tipe soal di Laporan Skor.',
    ],
  },
  {
    version: '1.34.0',
    date: '2026-12-15',
    items: [
      'Kartu "Trik cepat" di pembahasan soal TIU yang Anda jawab salah atau lebih lama dari targetnya: trik utama tipe soal itu, waktu yang Anda pakai dibanding target, dan tautan ke semua triknya di Tips & Trik TIU.',
      'Laporan Skor kini menampilkan waktu rata-rata setiap tipe soal TIU dibanding targetnya, dengan tautan "Pelajari trik" untuk tipe yang terlalu lama.',
      'Di Buku Kesalahan, memilih alasan "Kehabisan waktu" atau "Salah hitung" pada soal TIU memunculkan saran trik untuk tipe soal itu.',
      'Tanya AI "Beri trik cepat" untuk soal TIU kini memakai trik tertulis di Tips & Trik TIU, sehingga penjelasannya sama dengan halaman trik dan tidak mengarang trik lain.',
      'Catatan bertanda Trik di Kamus Rumus TIU menautkan ke trik lengkapnya.',
    ],
  },
  {
    version: '1.33.0',
    date: '2026-12-15',
    items: [
      'Halaman baru Tips & Trik TIU di menu Materi: 16 tipe soal TIU dengan 61 trik. Setiap tipe menjelaskan cara mengenalinya dalam 5 detik, urutan kerja, cara biasa dibanding cara cepat dengan perkiraan waktunya, dan jebakan yang sering muncul.',
      'Setiap tipe soal punya target waktu (kilat 35, sedang 70, berat 120 detik per soal) dan satu soal untuk dicoba dengan penghitung waktu. Soal gambar, tabel angka, dan analisis data dibuat langsung oleh aplikasi, jadi bisa dicoba berkali-kali.',
      'Strategi umum: berapa soal TIU yang perlu benar untuk lolos ambang, saran pembagian waktu ujian sesuai Pengaturan, urutan mengerjakan tiga lintasan, dan lima jurus hitung cepat.',
      'Kisi-kisi SKD dan Kamus Rumus TIU kini menautkan ke tipe soal yang sama di Tips & Trik TIU.',
    ],
  },
  {
    version: '1.32.0',
    date: '2026-12-15',
    items: [
      'Lima Tryout Premium baru (Tryout Premium 11 sampai 15) untuk pelanggan, sehingga kini ada 15 set Tryout SKD: 2 Tryout Perdana dan 13 Tryout Premium. Setiap set berisi 110 soal tingkat sulit sesuai kisi-kisi terbaru, lengkap dengan kunci dan pembahasan.',
      'Pilihan jawaban di set baru tidak bisa ditebak dari panjangnya: jawaban benar dan jawaban TKP terbaik tidak selalu pilihan terpanjang atau terpendek.',
      'Perbaikan pemeriksaan soal hitungan yang memuat pecahan setelah tanda bagi, misalnya 1,25 : 5/6.',
    ],
  },
  {
    version: '1.31.0',
    date: '2026-12-15',
    items: [
      'Tryout Perdana dan Tryout Premium kini satu set per tryout: edisi baru langsung mengganti soal di set yang sama, tidak lagi ditambahkan di samping edisi lama. Salinan edisi lama yang sudah ada di Set Saya digabung menjadi satu set berisi soal terbaru.',
      'Riwayat ujian dari edisi lama pindah ke set tersebut dan tetap bisa dibuka dengan soal yang dulu dikerjakan. Soal edisi lama yang masih dipakai riwayat, Buku Kesalahan, atau diberi bintang tetap disimpan.',
    ],
  },
  {
    version: '1.30.1',
    date: '2026-12-15',
    items: [
      'Masuk dengan Google kini lebih andal bila SKORIN dibuka dari aplikasi lain, misalnya WhatsApp atau aplikasi Google. Bila proses masuk terputus karena pindah browser, aplikasi mencoba lagi sendiri, atau menjelaskan apa yang perlu diketuk, tidak lagi kembali ke halaman Masuk tanpa penjelasan.',
    ],
  },
  {
    version: '1.30.0',
    date: '2026-12-15',
    items: [
      'Pengecoh soal baru lebih sulit dibuang: setiap pilihan salah dibuat dari satu kesalahan berpikir yang khas, dan paling sedikit dua di antaranya hampir benar. Jawaban tidak lagi bisa dikenali dari ciri bahasanya, misalnya satu-satunya pilihan tanpa "asalkan" atau "kecuali", satu-satunya "tidak boleh", atau angka yang tepat di tengah pilihan.',
      'Pilihan TKP berskor rendah kini tindakan yang tampak masuk akal, bukan "membiarkannya" atau "diam saja", sehingga setiap pilihan perlu ditimbang.',
      'Pembahasan soal TWK dan TIU yang baru menjelaskan jebakan di balik setiap pilihan salah.',
      'Soal yang pengecohnya masih mudah dibuang ditandai "perlu dicek" dan diperbaiki otomatis setelah set dibuat.',
      'Tryout Perdana Edisi 7: pengecoh yang mudah ditebak di kedua set diganti. Akun yang sudah punya edisi lama mendapat Edisi 7 di sampingnya.',
      'Tryout Premium 3 sampai 10 diperbarui: pengecoh yang mudah dibuang diganti di semua set (set 3 sampai 6 menjadi Edisi 3, set 7 sampai 10 menjadi Edisi 2), dan muncul di samping edisi lama.',
    ],
  },
  {
    version: '1.29.0',
    date: '2026-12-13',
    items: [
      'Halaman depan baru sebelum masuk: memperkenalkan SKORIN, cara kerjanya, contoh tampilan simulasi CAT dan Laporan Skor, daftar lengkap semua fitur yang didapat, serta paket dan harga, dengan kotak Masuk tetap di halaman yang sama.',
      'Halaman baru Paket dan Harga yang bisa dibuka tanpa akun: semua paket dan harganya, isi fitur, contoh soal TWK, TIU, dan TKP, serta cara membeli. Tautannya ada di halaman depan dan layar Masuk.',
      'Halaman depan, Syarat, dan Kebijakan Privasi kini juga menyebut latihan SKD sekolah kedinasan, yang memakai sub-tes TWK, TIU, dan TKP yang sama.',
    ],
  },
  {
    version: '1.28.0',
    date: '2026-12-13',
    items: [
      'Laporan skor kini punya kotak nomor di bagian "Tinjau jawaban": hijau benar, merah salah, putih kosong, kuning untuk TKP yang bukan skor penuh, dan titik kuning untuk soal yang ditandai ragu-ragu. Ketuk satu nomor untuk langsung membuka pembahasannya, lalu pindah ke nomor sebelum atau sesudahnya dengan tombol di atas kartu.',
      'Buku Kesalahan kini menyebut nomor asli setiap soal, misalnya "No. 37 · Tryout SKD 3 · ujian 12 Des 2026". Di tab Semua catatan, nomor itu bisa diketuk untuk membuka pembahasannya di laporan skor ujian tersebut. Catatan lama ikut mendapat nomor dari riwayat ujian.',
    ],
  },
  {
    version: '1.27.0',
    date: '2026-12-12',
    items: [
      'Halaman baru Pola Jawaban TWK & TKP (menu Materi): ciri jawaban terbaik, jebakan, dan contoh soal untuk setiap bentuk soal Nasionalisme, Integritas, Bela Negara, Bhinneka Tunggal Ika, Bahasa Indonesia, dan keenam aspek TKP. Jawaban contoh dan nilai setiap pilihan TKP disembunyikan sampai diminta. Kisi-kisi SKD menautkan setiap sub-materi TWK dan TKP ke halaman ini.',
      'Kamus Rumus TIU punya topik baru Penalaran Induktif, serta rumus kecukupan data, biaya termurah, membaca tabel, pangkat dan akar, kesetaraan pecahan-desimal-persen, silogisme "tidak ada" dan tiga premis, duduk melingkar, dan tabel kemungkinan. Topik yang tidak ada lagi di kisi-kisi terbaru dikelompokkan tersendiri.',
      'Kartu Hafalan TWK: dek Presiden dan Wakil Presiden di tab Lembaga negara, serta dek nilai dasar bela negara dan nilai antikorupsi di tab Materi TWK.',
      'Lab Pola membuat matriks 2 × 2 dan 2 × 3 selain 3 × 3, sesuai kisi-kisi yang menyebut 4, 6, atau 9 kotak. Topik gambar yang tidak disebut kisi-kisi terbaru diberi tanda.',
      'Set yang memuat matriks 2 × 2 atau 2 × 3 hanya bisa dibuka di versi aplikasi ini atau yang lebih baru; versi lama akan meminta pembaruan.',
    ],
  },
  {
    version: '1.26.0',
    date: '2026-12-09',
    items: [
      'Dua set Tryout Perdana yang terbuka untuk semua akun diganti soal baru yang jauh lebih sulit (Edisi 6). Semua soal TWK, TIU, dan TKP kini tingkat sulit, termasuk soal bergambar dan tabel, dan pilihan pengecohnya sengaja dibuat mirip satu sama lain.',
      'Akun yang sudah punya Tryout Perdana mendapat Edisi 6 di samping edisi lama, sehingga riwayat pengerjaan edisi lama tetap ada.',
    ],
  },
  {
    version: '1.25.0',
    date: '2026-12-09',
    items: [
      'Set Tryout Premium 3 sampai 6 diganti soal baru yang jauh lebih sulit (Edisi 2). Pilihan pengecohnya sengaja dibuat mirip satu sama lain, dan banyak soal tidak bisa diselesaikan dengan trik cepat. Soal bergambar dan tabel di keempat set itu semuanya tingkat sulit.',
      'Pelanggan yang sudah punya set premium 3 sampai 6 mendapat Edisi 2 di samping set lama, sehingga riwayat pengerjaan set lama tetap ada.',
    ],
  },
  {
    version: '1.24.0',
    date: '2026-12-09',
    items: [
      'Kartu Hafalan TWK kini dibagi empat tab: Dasar negara (lima sila berjajar dan empat alinea Pembukaan), Pasal UUD 1945 (peta bab dengan pasal yang dibuka di sampingnya), Lembaga negara (dikelompokkan per cabang kekuasaan), dan Materi TWK. Di atasnya ada tumpukan "kartu untuk hari ini" dan kemajuan setiap kelompok.',
      'Ulangan kartu kini satu kartu besar per layar dengan bilah kemajuan, empat tombol nilai yang menyebut kapan kartu muncul lagi, dan tautan ke seluruh pasalnya.',
      'Kamus Rumus TIU kini menampilkan satu topik per halaman. Rumus ditulis di papan tersendiri, pola silogisme berupa premis dan kesimpulan, deret bertingkat digambar dengan selisihnya, dan jawaban contoh baru terlihat setelah menekan "Lihat jawaban". Setiap topik punya tombol "Latihan 10 soal".',
      'Lab Pola dibuka dengan galeri delapan jenis soal bergambar. Pilihan jawaban kini berupa ubin A sampai E, dan hasilnya langsung menyebut jawaban Anda dan jawaban yang benar di atas pembahasan.',
    ],
  },
  {
    version: '1.23.0',
    date: '2026-12-09',
    items: [
      'Kini ada 10 set Tryout SKD: 2 set trial terbuka untuk semua akun, dan 8 set Tryout Premium untuk pelanggan bulanan atau lifetime. Akun trial melihat 8 set premium itu sebagai kartu terkunci.',
      'Soal di set premium disusun agar jawaban tidak bisa ditebak dari panjang pilihannya, baik di TWK, TIU, maupun TKP.',
    ],
  },
  {
    version: '1.22.0',
    date: '2026-12-08',
    items: [
      'Set SKD baru mengikuti kisi-kisi SKD terbaru, termasuk jumlah soalnya: TWK 30 soal (Nasionalisme 6, Bela Negara 5, Integritas 6, 4 Konsensus Kebangsaan 8, Bahasa Indonesia 5) dan TIU 35 soal (misalnya Silogisme 3, Penalaran Induktif 3, Perbandingan Kuantitatif 4, Analogi Gambar 4). TKP dibagi sebanding per aspek.',
      'Topik yang tidak ada di kisi-kisi terbaru tidak dibuat lagi: Analogi Verbal, Pemahaman Bacaan, Jarak-Waktu-Kecepatan, Sejarah Indonesia, Figural Berbeda, dan Transformasi Figural. Set varian dan latihan ulang dari soal lama memakai topik penggantinya. Soal lama di Bank Soal tetap ada, dan soal gambar lama tetap bisa dicoba di Lab Pola.',
      'Topik baru Penalaran Induktif, perbandingan kuantitatif model kecukupan data, silogisme dua atau tiga premis, dan "operasi setara" (pasangan pecahan, desimal, dan persen yang bernilai sama) yang jawabannya diperiksa otomatis.',
      'Soal TWK mengikuti bentuk soal kisi-kisi: tantangan era digital untuk Nasionalisme, sembilan nilai antikorupsi dan teladan pahlawan untuk Integritas, wewenang lembaga negara untuk UUD 1945, serta ide pokok, kesimpulan, dan kalimat efektif untuk Bahasa Indonesia.',
      'Halaman Kisi-kisi SKD menampilkan jumlah soal dan bentuk soal setiap sub-materi.',
      'Tryout Perdana Edisi 5 otomatis ditambahkan ke setiap akun, dengan jumlah soal per sub-materi persis seperti kisi-kisi terbaru: soal Sejarah, Analogi Verbal, dan Jarak-Waktu-Kecepatan diganti soal era digital, nilai antikorupsi, ide pokok dan kesimpulan bacaan, penalaran induktif, kecukupan data, operasi setara, dan optimasi biaya. Set edisi sebelumnya tetap ada beserta riwayat ujiannya.',
    ],
  },
  {
    version: '1.21.1',
    date: '2026-12-08',
    items: [
      'Halaman ujian kini mirip CAT di lokasi tes: bilah atas biru tua dengan sisa waktu besar, soal tanpa kotak, pilihan jawaban berbentuk bulatan, dan tombol "Tandai ragu-ragu" berwarna kuning.',
      'Beranda: pengingat cadangan kini berupa pita tipis di atas layar, streak jadi baris kecil di samping "Target hari ini", dan set yang siap bisa langsung dikerjakan dari daftar "Set terbaru". Pengguna baru bisa langsung mencoba 10 soal TIU bergambar tanpa API key.',
      'Laporan skor: perbandingan dengan ujian sebelumnya kini berdampingan dengan satu batang "Perubahan per soal" (membaik, tetap benar, tetap salah, memburuk).',
      'Buat Soal: pilihan CPNS atau PPPK kini berupa dua tombol berdampingan, daftar paket lebih ringkas, dan tombol utama menyebut jumlah soalnya, misalnya "Buat 30 soal".',
      'Kisi-kisi SKD: setiap materi kini satu baris dengan batang penguasaan berwarna sub-tes dan tombol "Kartu hafalan".',
      'Di ponsel, Beranda langsung dibuka dengan skor, tanggal pindah ke bilah atas, dan tombol menu bawah kini bernama "Lainnya".',
    ],
  },
  {
    version: '1.21.0',
    date: '2026-12-08',
    items: [
      'Tampilan baru. Beranda dan Laporan Skor kini dibuka dengan papan skor: total besar, lalu satu batang per sub-tes dengan garis ambang batas, jadi jarak ke setiap ambang terlihat sekilas. Di Beranda juga ada "Target hari ini" dan kenaikan skor dari ujian sebelumnya.',
      'Mode gelap kini berwarna abu-abu arang yang lebih nyaman di mata, bukan biru tua.',
      'TWK, TIU, dan TKP punya warna sendiri di seluruh aplikasi: merah bata, teal, dan ungu.',
      'Saat ujian, bagian atas menunjukkan jumlah soal terjawab per sub-tes, dan nomor soal dikelompokkan per sub-tes: navy untuk terjawab, kuning untuk ragu-ragu.',
      'Perbandingan dengan ujian sebelumnya kini berupa tabel per sub-tes, ditambah jumlah soal yang membaik, tetap benar, tetap salah, dan memburuk.',
      'Di ponsel ada bilah navigasi di bawah layar: Beranda, Latihan, Kesalahan, dan Menu. Menu samping menampilkan jumlah set dan soal di bank.',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-12-08',
    items: [
      'Set SKD baru hanya memakai topik kisi-kisi SKD terbaru. Ruang dan Kubus serta Gabungan Gambar tidak lagi dimasukkan karena bukan sub-materi figural kisi-kisi (analogi, ketidaksamaan, serial). Keduanya tetap bisa dicoba di Lab Pola.',
      'Tryout Perdana Edisi 4 otomatis ditambahkan ke setiap akun. Soal TWK yang berupa hafalan tanggal, tokoh, atau letak pasal kini berupa studi kasus. Penalaran analitis berupa soal syarat berlapis, silogisme selalu dari dua pernyataan, dan soal Ruang dan Kubus diganti Matriks Figural. Jumlah soal per topik tetap sama, dan set edisi sebelumnya tetap ada beserta riwayat ujiannya.',
    ],
  },
  {
    version: '1.19.0',
    date: '2026-12-08',
    items: [
      'Berlangganan kini lewat Lynk.id: pilih paket bulanan atau akses selamanya, bayar dengan QRIS, e-wallet, atau transfer bank, dan paket aktif otomatis begitu pembayaran masuk. Isi email akun Anda saat checkout.',
      'Sudah bayar di Lynk.id dengan email lain? Aktifkan dari dialog bayar dengan nomor pesanan dan email yang dipakai saat membayar.',
    ],
  },
  {
    version: '1.18.1',
    date: '2026-12-08',
    items: [
      'Tryout Perdana Edisi 3 otomatis ditambahkan ke setiap akun. Soal nilai paling mendekati kini ditulis sebagai pecahan bersusun. Soal aljabar x + y dan soal tambahan pekerja diganti model terbaru: selisih dua kuadrat dalam kurung dan kerja bergantian. Set edisi sebelumnya tetap ada beserta riwayat ujiannya.',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-12-08',
    items: [
      'Semua soal yang dibuat AI kini bertipe HOTS: menganalisis, mengevaluasi, atau mencipta, bukan hafalan. Tingkat kesulitan kini mengatur kedalaman penalarannya: Mudah = HOTS dasar, Sedang = HOTS setara SKD terbaru, Sulit = HOTS tinggi.',
      'TWK selalu berupa studi kasus, bukan hafalan tanggal, tokoh, atau bunyi pasal. TIU memakai analogi tidak langsung, silogisme dua pernyataan dengan kuantor atau negasi yang menjebak, penalaran analitis dengan tiga syarat atau lebih, hitungan dua langkah atau lebih, dan deret berpola berlapis. Setiap soal TKP berupa dilema dengan beberapa kepentingan yang bertabrakan.',
      'Setiap permintaan soal SKD kini memuat seluruh sub-materi kisi-kisi SKD terbaru, dan setiap soal wajib menguji salah satunya. Topik lama yang sudah tidak ada di kisi-kisi (Sinonim, Antonim, dan lima aspek TKP lama) tidak dibuat lagi, juga saat membuat varian, ulang topik lemah, atau "soal serupa": soalnya dibuat dengan topik terbaru penggantinya.',
      'Model soal TIU kini persis mengikuti tabel model soal terbaru: Nilai Paling Mendekati hanya berbentuk perkalian lalu pembagian tanpa cerita, dengan pembagian ditulis sebagai pecahan bersusun (pembilang di atas, penyebut di bawah), Selisih Kuadrat berupa angka besar yang tidak mungkin dihitung langsung, Silogisme berpremis "semua" dan "sebagian" (termasuk "Budi bukan guru"), Pekerjaan & Kran berupa kerja bersama, bergantian, dan kran dengan saluran buang, serta Jarak, Waktu, Kecepatan dan Pasangan Bernilai Sama dengan trik utamanya di pembahasan. Bila bertentangan dengan aturan umum, bentuk model inilah yang dipakai.',
      'Soal bacaan menanyakan simpulan, asumsi, dan penilaian argumen, bukan informasi yang tinggal disalin dari wacana. Soal gambar yang dibuat aplikasi paling mudah kini setara tingkat sedang.',
    ],
  },
  {
    version: '1.17.2',
    date: '2026-12-07',
    items: [
      'Perbaikan: Tryout Perdana Edisi 2 di akun lama memakai pilihan jawaban TKP versi lama, sehingga jawaban terbaik selalu yang paling panjang. Set itu kini otomatis memakai soal Edisi 2 yang benar; riwayat ujian yang sudah ada tidak berubah.',
      'Mengimpor set kini hanya memakai ulang soal di bank yang isinya sama persis (pilihan, skor, kunci, pembahasan, dan gambar), bukan sekadar teks soalnya.',
    ],
  },
  {
    version: '1.17.1',
    date: '2026-12-06',
    items: ['Akun yang sudah punya Tryout Perdana kini otomatis mendapat Edisi 2 dengan semua perbaikan dan model soal TIU terbaru. Set lama tetap ada beserta riwayat ujiannya.'],
  },
  {
    version: '1.17.0',
    date: '2026-12-06',
    items: [
      'TIU kini memuat model soal yang sering muncul di SKD terbaru: Pasangan Bernilai Sama (a × b = c × d), Nilai Paling Mendekati, Selisih Kuadrat & Aljabar, Pekerjaan & Kran (termasuk kran dengan saluran buang), serta Jarak, Waktu, Kecepatan (kecepatan rata-rata, berpapasan, menyusul, kereta melewati terowongan). Setiap set SKD lengkap memuat semuanya.',
      'Dalam satu topik, bentuk soal kini bergiliran: Soal Cerita, Silogisme, dan topik-topik baru tidak lagi mengulang model yang sama. Silogisme kini juga memuat bentuk "semua dan sebagian" dan "Budi bukan guru".',
      'Kunci soal pasangan bernilai sama dan nilai paling mendekati diperiksa ulang otomatis: hanya satu persamaan yang boleh benar, dan kunci perkiraan harus opsi yang paling dekat dengan hasil persisnya.',
      'Kamus Rumus TIU punya topik baru dengan trik utamanya: faktor prima dan banding silang, pembulatan ke kelipatan pembagi, selisih kuadrat, KPK waktu untuk kran, kecepatan rata-rata, dan kereta melewati terowongan.',
      'Dua paket Tryout Perdana untuk akun baru kini juga memuat model-model ini: pasangan perkalian dan pembagian yang bernilai sama, nilai paling mendekati, selisih kuadrat dan bentuk aljabar, kran dengan saluran buang, tambahan pekerja, kereta melewati terowongan, serta silogisme "Budi bukan atlet".',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-12-06',
    items: [
      'Soal SKD buatan AI kini mengikuti kisi-kisi SKD terbaru. TKP memakai enam aspek terbaru, termasuk aspek baru Anti Radikalisme. Lima aspek TKP lama serta Sinonim dan Antonim di TIU tidak dibuat lagi; soal lama bertopik itu tetap ada di Bank Soal.',
      'Setiap topik kini disertai tujuan dan bentuk soalnya. TWK lebih banyak memuat studi kasus penerapan nilai. Bahasa Indonesia diuji sebagai bahasa negara dan bahasa persatuan.',
      'Perbandingan Kuantitatif kini berbentuk soal P dan Q ("Hubungan P dan Q yang tepat adalah ..."). Kuncinya diperiksa ulang otomatis dari selisih P dan Q.',
      'Halaman baru Kisi-kisi SKD di menu Materi: semua materi TWK, TIU (verbal, numerik, figural), dan TKP beserta tujuannya, topik latihannya, dan penguasaan Anda. Setiap materi punya tombol Latihan 10 soal dan tautan ke Kartu Hafalan, Kamus, atau Lab Pola.',
      'Kartu Hafalan TWK punya dek Materi TWK: pasal UUD 1945 tentang bela negara, NKRI, serta bahasa negara, bendera, lambang, dan lagu kebangsaan.',
      'Kamus Rumus TIU kini juga membahas Analogi Verbal (kalimat penghubung, jenis dan arah hubungan) dan Penalaran Analitis (syarat pasti, "pasti benar" dan "mungkin benar", kontraposisi).',
      'Pilihan jawaban buatan AI kini lebih sulit ditebak: kelima opsi dibuat setara panjang dan sama-sama masuk akal, dan jawaban terbaik tidak lagi selalu yang paling panjang. Soal yang jawabannya masih jauh lebih panjang dari opsi lain diperbaiki otomatis setelah dibuat, atau ditandai "perlu dicek".',
      'Pilihan jawaban di 2 set SKD trial ditulis ulang: opsi TKP kini setara panjang dan semuanya tampak baik, sehingga Anda perlu menimbang prioritas dan batas kewenangan, bukan memilih yang terpanjang.',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-12-06',
    items: [
      'Semua data belajar kini tersimpan otomatis di akun Anda: set soal, bank soal, riwayat ujian dan latihan, Buku Kesalahan, Kartu Hafalan, rencana belajar, dan pengaturan. Masuk dengan akun yang sama di HP, laptop, atau browser lain, dan semuanya langsung ada.',
      'Tetap bisa dipakai offline: perubahan disimpan di perangkat dan dikirim ke akun begitu tersambung lagi. Status sinkronisasinya ada di halaman Akun.',
      'Setiap akun punya datanya sendiri: bila beberapa orang masuk bergantian di browser yang sama, masing-masing hanya melihat set dan progresnya sendiri.',
      'Kata sandi akun baru (dan kata sandi yang diganti) kini minimal 8 karakter dengan huruf kecil, huruf besar, dan angka. Kata sandi lama tetap bisa dipakai untuk masuk.',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-12-06',
    items: [
      'Akun baru kini mendapat trial 2 hari dengan semua fitur terbuka: 2 set SKD lengkap, simulasi CAT, latihan, fitur AI, dan pembuatan 1 set soal baru dengan AI. Sisa masa trial terlihat di halaman Akun.',
      'Setelah masa trial berakhir, aplikasi hanya menampilkan halaman Akun sampai Anda berlangganan bulanan atau membeli akses selamanya. Set dan riwayat latihan tetap tersimpan di perangkat dan bisa dipakai lagi setelah akses aktif.',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-12-05',
    items: [
      'Aplikasi kini bernama SKORIN. Satu web, semua latihan: logo, ikon aplikasi di layar utama, warna, dan huruf (Plus Jakarta Sans) mengikuti tampilan SKORIN. Data, cadangan, dan set bersama lama tetap terbaca seperti biasa.',
      'Pita kuning pemberitahuan di atas setiap halaman sudah dihapus, sehingga ruang layar lebih lega.',
      'Catatan kaki berkas PDF, Word, dan cetakan kini berbunyi "Dibuat dengan SKORIN" beserta alamat webnya.',
    ],
  },
  {
    version: '1.12.0',
    date: '2026-12-04',
    items: [
      'Akun: masuk dengan Google atau email dan kata sandi. Akun baru langsung mendapat trial berupa 2 set SKD lengkap (TWK 30, TIU 35, TKP 45) beserta kunci dan pembahasan, siap untuk ujian simulasi CAT dan latihan.',
      'Berlangganan bulanan atau sekali bayar untuk akses selamanya membuka pembuatan set soal baru dengan AI tanpa perlu API key sendiri. Pembayaran lewat Mayar (QRIS, e-wallet, transfer bank), dan akses aktif otomatis setelah lunas.',
      'Menu API Key berganti menjadi Akun: status langganan, riwayat pembayaran, pemakaian AI bulan ini, dan ganti kata sandi.',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-10-16',
    items: [
      'Soal TIU gambar jauh lebih beragam: deret orbit (panah dan segitiga mengelilingi persegi), deret ruang, deret estafet, juring berputar, garis dan titik, matriks letak, putar dan cermin gambar, kertas dilipat lalu dilubangi, serta "bukan hasil putaran". Ada dua topik baru: Ruang dan Kubus (jaring-jaring kubus, sisi berhadapan) dan Gabungan Gambar.',
      'Jawaban soal gambar tidak bisa lagi ditebak dengan memilih gambar yang paling mirip dengan pilihan lain. Setiap soal diperiksa ulang agar hanya satu pilihan yang bisa dipertahankan, dan pembahasannya menjelaskan mengapa pilihan pengecoh tampak benar.',
      'Pembahasan soal gambar punya tombol "Telusuri pola" untuk mengikuti setiap aturan langkah demi langkah. Menu Materi punya Lab Pola: pilih jenis soal dan aturannya, coba contohnya, lalu jadikan latihan 10 soal. Laporan Skor menunjukkan jenis pola yang sering salah, dengan tombol latihan 5 soal jenis itu.',
      'Topik TIU baru Tabel Angka: tabel 3 × 3 yang setiap baris atau kolomnya memakai satu rumus, misalnya (a − b) × 4 atau a² + b. Dibuat aplikasi tanpa AI, jawabannya selalu tepat satu, dan pembahasannya menunjukkan rumus jebakan yang hanya cocok di baris pertama.',
      'Set dengan soal gambar atau tabel angka jenis baru hanya bisa dibuka oleh aplikasi versi ini atau yang lebih baru; versi lama akan meminta pembaruan.',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-10-13',
    items: [
      'Laporan Skor kini menawarkan "Unduh cadangan" setiap kali hasil latihan atau ujian belum dicadangkan, dan Beranda ikut mengingatkan, tidak lagi menunggu seminggu atau tiga set baru. Riwayat, progres, dan Buku Kesalahan paling berharga tepat setelah latihan.',
      'Di HP, tombol "Kirim cadangan ke…" mengirim berkas cadangan langsung ke Google Drive, WhatsApp, atau email, sehingga tetap ada walau data browser terhapus. Berkas .txt dari HP Android bisa dipulihkan seperti biasa.',
      'Bila browser menyatakan bisa menghapus data aplikasi sendiri, Beranda menyarankan memasang aplikasi ke layar utama, lengkap dengan tombol "Pasang aplikasi" atau cara memasangnya. Bantuan punya bagian baru "Agar data tidak hilang".',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-10-11',
    items: [
      'Kunci jawaban soal buatan AI kini tersebar acak dan merata di A sampai E, tanpa pola yang bisa ditebak dan tidak pernah sama tiga kali berturut-turut. Huruf yang disebut di pembahasan ikut menyesuaikan. Untuk TKP dan PPPK, posisi pilihan dengan skor tertinggi juga diacak.',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-10-11',
    items: [
      'Tombol baru "🔧 Perbaiki semua" di halaman set: semua soal yang perlu dicek diperbaiki sekaligus. Yang bisa diselaraskan tanpa AI (kunci, skor, dan pembahasan yang sebenarnya sudah sepakat) diperbaiki dulu secara gratis; sisanya ditulis ulang oleh AI, 10 soal per permintaan.',
      'Perbaikan PPPK Manajerial dan Sosial Kultural (juga TKP): skor tiap pilihan jawaban di Kunci Jawaban kini sama dengan yang disebut di pembahasan. Sebelumnya, bila AI hanya menulis skor di pembahasan, semua pilihan tercatat 0.',
      'Soal lama yang skornya tercatat 0 diperbaiki otomatis dari pembahasannya saat aplikasi dibuka. Bila pembahasannya tidak menyebut skor, soal ditandai "perlu dicek" dan bisa diperbaiki dengan tombol 🔧 Perbaiki.',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-10-10',
    items: [
      'Jauh lebih hemat kuota API key gratis: Latihan Singkat kini cukup 1 permintaan AI (sebelumnya 3) dan SKD Lengkap sekitar 5 (sebelumnya 8), karena soal TWK, TIU, dan TKP diminta sekaligus. Satu key Gemini gratis kini cukup untuk sekitar 20 latihan singkat sehari.',
      'Pembuatan soal dengan Gemini lebih cepat dan lebih jarang terpotong: mode "berpikir" Gemini dibatasi, sehingga tidak menghabiskan token.',
      'Soal muncul satu per satu begitu selesai ditulis AI, dan angka progres ikut naik per nomor. Bila sambungan terputus di tengah jalan, soal yang sudah jadi tetap tersimpan dan hanya soal yang kurang yang diminta lagi.',
      'Tombol Uji koneksi di halaman API Key tidak lagi memakai kuota.',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-10-10',
    items: [
      'Progres Belajar: pilih "5 terakhir" untuk melihat grafik, angka, dan tren dari lima ujian terakhir saja; tombol 1, 2, dan 3 menampilkan TWK, TIU, atau TKP sebagai grafik utama; Unduh CSV menyimpan riwayat skor untuk dibuka di Excel atau Google Sheets.',
      'Kartu Hafalan TWK: buka pasal UUD 1945 langsung dari kolom di atas halaman, misalnya "28I"; ulangan hari ini dan daftar materi kini berdampingan.',
      'Kamus Rumus TIU: pencarian di atas halaman, daftar topik tetap terlihat di samping, dan rumus tampil dua kolom di layar lebar.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-10-10',
    items: [
      'Tampilan baru yang lebih lega. Beranda kini muat satu layar di laptop: target hari ini, kesiapan per sub-tes, dan konsistensi di baris atas, lalu angka ringkas, set terbaru, dan pintasan. Pengingat cadangan dan penyimpanan tampil sebagai satu baris tipis.',
      'Progres Belajar: satu grafik besar dan dua grafik kecil. Klik grafik kecil untuk menukarnya jadi besar; skala fokus memperjelas naik-turun skor, Skala penuh menampilkan sumbu dari 0. Daftar topik dan riwayat skor pindah ke tab Topik dan Riwayat.',
      'Menu samping dikelompokkan (Belajar, Soal, Materi, Sistem) dengan ikon, dan Buku Kesalahan menampilkan jumlah soal yang perlu diulang hari ini.',
      'Latihan Ujian menampilkan pengaturan dan riwayat berdampingan; Set Saya bisa disaring menurut status; bilah filter Bank Soal tetap terlihat saat digulir; Pengaturan punya daftar isi di layar lebar.',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-10-10',
    items: [
      'Nama aplikasi kini CASN Set Builder, untuk dua jalur seleksi ASN: CPNS dan PPPK. Buat Soal dimulai dengan memilih salah satunya.',
      'Paket dan profil kini memakai nama singkat, misalnya "PPPK", tanpa nomor keputusan atau tahun.',
      'Profil kisi-kisi Sekolah Kedinasan dihapus. Bila Anda sedang memakainya, topik, jumlah soal, dan ambang batas kembali ke bawaan aplikasi.',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-10-10',
    items: [
      'Bundel soal: Set Saya → Ekspor bundel menggabungkan beberapa set jadi satu berkas (.cpnsbundle.json). Impor set menerimanya, atau beberapa berkas sekaligus, lalu semua set masuk ke Set Saya dan soalnya ke Bank Soal. Beranda yang masih kosong menautkan ke Impor set.',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-10-09',
    items: [
      'Profil kisi-kisi baru "SKD Sekolah Kedinasan": topik per sub-tes, 110 soal dalam 100 menit, dan ambang batas TWK 65, TIU 80, TKP 156. Pilih di Pengaturan → Profil kisi-kisi. Aturan afirmasi daerah tertentu tampil sebagai catatan.',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-10-09',
    items: [
      'Kartu Hafalan TWK: dek baru Lembaga negara untuk MPR, DPR, DPD, BPK, Mahkamah Agung, Komisi Yudisial, dan Mahkamah Konstitusi. Jawabannya kutipan ayat UUD 1945 tentang kedudukan, tugas, dan wewenangnya, dan setiap kartu menyebut pasal serta ayatnya.',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-10-09',
    items: [
      'Aplikasi kini punya nomor versi. Setelah pembaruan, Beranda menampilkan kartu "Apa yang baru" satu kali; riwayat lengkapnya ada di Bantuan.',
      'Buat set CPNS (SKD) dan PPPK dengan AI memakai API key Anda sendiri, lalu unduh sebagai PDF atau Word. Ujian lain bisa ditambahkan sebagai berkas paket ujian.',
      'Soal TIU bergambar, analisis data (tabel dan grafik), dan bacaan; soal hitungan diperiksa ulang otomatis, dan pemeriksa silang opsional meminta model AI lain menjawab tanpa melihat kunci.',
      'Simulasi CAT dengan timer, grid nomor, dan Mode CAT layar penuh, plus Mode Latihan yang langsung menampilkan kunci dan pembahasan.',
      'Laporan Skor dengan saran latihan, analisis waktu, dan perbandingan dengan ujian sebelumnya; Progres menampilkan tren dan penguasaan topik.',
      'Buku Kesalahan dengan ulangan terjadwal, Tanya AI per soal, Kartu Hafalan TWK dari teks resmi UUD 1945, dan Kamus Rumus TIU.',
      'Rencana belajar dengan hitung mundur dan target harian, pengingat dan jadwal kalender (.ics), serta streak dan lencana.',
      'Impor soal dari foto atau PDF, termasuk memotong gambar grafik dari halaman dengan jari, mouse, atau keyboard.',
      'Bagikan set lewat berkas, tautan, atau kode QR; cadangan data bisa disimpan otomatis ke berkas, dan Pengaturan menunjukkan ruang penyimpanan yang dipakai.',
      'Nyaman di ponsel: tidak ada halaman yang bergeser ke samping, tombol cukup besar untuk jari, dan halaman utama tetap cepat di ponsel lambat. Bisa dipasang dan dipakai offline.',
    ],
  },
];
