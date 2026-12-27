import type { Difficulty, OptionLabel, Subtest } from '../../src/domain/types';

/*
 * The questions of the printed Mini SKD (docs/mini-set-skd): 10 per sub-test, the size of the app's
 * "Latihan Singkat", spread over the newest SKD grid (src/data/materiSkd.ts). Written by hand for this
 * set; none of them is in Tryout Perdana or Tryout Premium. The three picture questions are drawn by
 * the app (build.ts). Every option carries its reason: the trap behind a wrong one, or why a TKP
 * option gets its score.
 */

export interface Tabel {
  head: string[];
  rows: string[][];
}

/** TWK and TIU: the key first, then the four wrong options with their traps. */
export interface SoalKunci {
  sub: Extract<Subtest, 'TWK' | 'TIU'>;
  topik: string;
  tingkat: Difficulty;
  soal: string;
  tabel?: Tabel;
  /** The question itself when the stem has a table in between. */
  tanya?: string;
  kunci: string;
  pengecoh: [string, string][];
  /** The letter the key gets. */
  huruf: OptionLabel;
  /** Options already in order (numbers, kecukupan data): written A to E, key included, never moved. */
  urut?: string[];
  bahas: string;
  rujukan?: string;
  /** mathjs expression of the answer, recomputed by the app's validator. */
  hitung?: string;
}

/** TKP: options from score 5 down to 1, each with its reason. */
export interface SoalSkor {
  sub: 'TKP';
  topik: string;
  tingkat: Difficulty;
  soal: string;
  opsi: [string, string][];
  /** The letters of the options scored 5, 4, 3, 2 and 1. */
  letak: string;
}

export const TWK: SoalKunci[] = [
  {
    sub: 'TWK',
    topik: 'Nasionalisme',
    tingkat: 'sulit',
    soal: 'Sebuah lembaga riset asing menawari desa pesisir Anda pemetaan gratis memakai drone milik mereka. Syaratnya, semua foto dan koordinat pantai disimpan di server mereka dan boleh dipakai untuk kepentingan apa pun. Desa memang belum punya peta. Sebagai perangkat desa, sikap Anda yang paling mencerminkan nasionalisme adalah ….',
    kunci: 'Menunda persetujuan, lalu meminta pemerintah menilai izin dan pengelolaan datanya.',
    pengecoh: [
      ['Menerima tawaran itu, asalkan desa mendapat salinan lengkap dari semua data pemetaan.', 'Memegang salinan tidak mencegah data dipakai pihak lain.'],
      ['Menolak tawaran itu, karena kerja sama dengan pihak asing melemahkan bangsa sendiri.', 'Menolak semua yang asing adalah chauvinisme, bukan nasionalisme.'],
      ['Menerima tawaran itu, karena peta pesisir berguna bagi rencana pembangunan desa.', 'Manfaatnya benar, tetapi syarat pemakaian datanya diabaikan.'],
      ['Menunda persetujuan, lalu meminta bagi hasil atas pemakaian data pantai itu.', 'Kedaulatan data ditukar dengan keuntungan.'],
    ],
    huruf: 'C',
    bahas:
      'Peta itu berguna, tetapi data pantai adalah data wilayah negara. Pengumpulan data geospasial dengan tenaga dan wahana asing memerlukan persetujuan pemerintah, sehingga izin dan pengelolaan datanya dinilai dulu. Tawaran itu tidak ditolak hanya karena datang dari pihak asing.',
    rujukan: 'UU No. 4 Tahun 2011 tentang Informasi Geospasial, Pasal 28',
  },
  {
    sub: 'TWK',
    topik: 'Nasionalisme',
    tingkat: 'sulit',
    soal: 'Sambal kemasan buatan Anda mulai laku di lokapasar luar negeri. Sebuah distributor asing bersedia membeli 5.000 botol per bulan dengan syarat tulisan "Produk Indonesia" dihapus dan diganti merek mereka tanpa keterangan asal. Sikap yang paling mencerminkan nasionalisme adalah ….',
    kunci: 'Menawarkan merek bersama yang tetap mencantumkan asal Indonesia di labelnya.',
    pengecoh: [
      ['Menerima syarat itu, karena pesanan besar akan menambah devisa bagi negara.', 'Devisanya masuk, tetapi identitas produknya hilang.'],
      ['Menerima syarat itu, asalkan label asal tetap dipasang untuk pasar dalam negeri.', 'Di luar negeri, asal produk tetap tidak dikenal.'],
      ['Menawarkan harga yang lebih tinggi sebagai ganti dihapusnya label asal Indonesia.', 'Identitas nasional dijual, hanya harganya yang naik.'],
      ['Menolak kerja sama itu, lalu menjual sambal hanya kepada pembeli di Indonesia.', 'Menutup diri dan melepas peluang memperkenalkan produk bangsa.'],
    ],
    huruf: 'A',
    bahas:
      'Nasionalisme tidak menutup diri dari kerja sama dengan bangsa lain, tetapi tetap mempertahankan identitas nasional. Merek bersama membuat penjualan berjalan dan asal Indonesia tetap dikenal pembeli.',
    rujukan: 'Gerakan Nasional Bangga Buatan Indonesia (Keppres No. 15 Tahun 2021)',
  },
  {
    sub: 'TWK',
    topik: 'Bela Negara',
    tingkat: 'sulit',
    soal: 'Seorang nelayan di perairan perbatasan rutin melatih fisiknya, mengikuti pelatihan penyelamatan di laut, dan belajar memakai radio komunikasi. Suatu hari ia melihat kapal asing mencuri ikan, lalu melaporkan posisinya kepada petugas. Nilai dasar bela negara yang paling tercermin dari kebiasaannya sebelum kejadian itu adalah ….',
    kunci: 'kemampuan awal bela negara, karena ia menyiapkan fisik dan keterampilan',
    pengecoh: [
      ['cinta tanah air, karena ia ikut menjaga laut Indonesia dari pencurian ikan', 'Tercermin dari laporannya, bukan dari kebiasaan sebelumnya.'],
      ['sadar berbangsa dan bernegara, karena ia melapor kepada petugas berwenang', 'Tercermin dari laporannya, bukan dari kebiasaan sebelumnya.'],
      ['setia pada Pancasila, karena ia mendahulukan kepentingan bersama di laut', 'Terlalu umum dan tidak menunjuk pada latihan yang ia jalani.'],
      ['rela berkorban, karena ia merelakan waktu melautnya untuk mengikuti latihan', 'Soal tidak menyebut ia kehilangan waktu melaut.'],
    ],
    huruf: 'D',
    bahas:
      'Yang ditanyakan adalah kebiasaannya sebelum kejadian: melatih fisik, belajar penyelamatan, dan menguasai radio. Semuanya kesiapan diri, yaitu kemampuan awal bela negara. Laporan tentang kapal asing terjadi sesudahnya, jadi bukan dasar jawaban.',
    rujukan: 'UU No. 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, Pasal 7 ayat (3)',
  },
  {
    sub: 'TWK',
    topik: 'Integritas',
    tingkat: 'sulit',
    soal: 'Sehari sebelum ujian sertifikasi pegawai, panitia keliru mengirim berkas berisi kunci jawaban ke surel Anda. Anda juga peserta ujian itu. Tindakan yang paling mencerminkan integritas adalah ….',
    kunci: 'Segera melaporkannya kepada panitia walaupun jadwal ujian bisa berubah.',
    pengecoh: [
      ['Menghapus berkas itu tanpa membacanya, lalu mengikuti ujian seperti biasa.', 'Jujur untuk diri sendiri, tetapi panitia tidak tahu soalnya bocor.'],
      ['Membagikannya kepada semua peserta agar tidak ada yang lebih diuntungkan.', 'Semua peserta sama-sama curang; ujiannya tetap tidak sah.'],
      ['Melaporkannya setelah ujian selesai agar peserta lain tidak terganggu.', 'Terlambat: ujian sudah berjalan dengan soal yang bocor.'],
      ['Menyimpan berkas itu sebagai bukti, lalu menunggu panitia menyadarinya.', 'Menunggu orang lain bertindak atas hal yang sudah Anda ketahui.'],
    ],
    huruf: 'B',
    bahas:
      'Tidak membaca kunci jawaban saja belum cukup, karena soal yang bocor mungkin juga sampai ke orang lain. Melapor sebelum ujian memberi panitia waktu untuk mengganti soal, walaupun Anda ikut terdampak bila jadwal berubah.',
    rujukan: 'KPK: sembilan nilai antikorupsi (jujur, peduli, mandiri, disiplin, tanggung jawab, kerja keras, sederhana, berani, adil)',
  },
  {
    sub: 'TWK',
    topik: 'Integritas',
    tingkat: 'sulit',
    soal: 'Pada 1950 pemerintah memotong nilai uang. Rahmi, istri Mohammad Hatta, kecewa karena tabungannya untuk membeli mesin jahit menyusut, dan bertanya mengapa suaminya tidak memberi tahu lebih dulu. Hatta menjawab bahwa itu rahasia negara. Pegawai masa kini yang paling meneladani sikap itu adalah pegawai yang ….',
    kunci: 'merahasiakan rencana lokasi proyek dari keluarganya sampai diumumkan resmi',
    pengecoh: [
      ['memberi tahu keluarganya rencana proyek, tetapi melarang mereka membeli tanah di sana', 'Rahasianya tetap bocor, walaupun tidak ada yang mengambil untung.'],
      ['menolak hadiah dari rekanan walaupun proyek yang ia awasi sudah selesai', 'Sikap yang benar, tetapi tentang gratifikasi, bukan rahasia jabatan.'],
      ['tidak membeli barang mewah walaupun penghasilannya baru saja dinaikkan', 'Teladan sederhana dari kisah Hatta yang lain.'],
      ['mengumumkan rencana proyek kepada semua warga agar keluarganya tidak diuntungkan', 'Tampak adil, tetapi tetap membuka rahasia sebelum waktunya.'],
    ],
    huruf: 'E',
    bahas:
      'Inti kisah itu adalah memegang rahasia jabatan meskipun keluarga sendiri ikut dirugikan. Teladannya kini adalah menjaga informasi yang belum boleh dibuka, termasuk dari orang terdekat.',
    rujukan: 'Kisah Mohammad Hatta saat pemotongan uang ("Gunting Syafruddin"), Maret 1950; nilai tanggung jawab dalam sembilan nilai antikorupsi KPK',
  },
  {
    sub: 'TWK',
    topik: 'Pancasila',
    tingkat: 'sulit',
    soal: 'Desa menerima 40 pompa air, sedangkan 65 keluarga mengajukan permintaan. Kepala desa mengusulkan undian agar peluangnya sama. Dalam musyawarah, warga menyepakati kriteria: keluarga dengan lahan paling sempit dan tanpa saluran irigasi didahulukan, sisanya bergiliran. Dilihat dari isi kriterianya, bukan cara menyusunnya, keputusan itu paling mencerminkan ….',
    kunci: 'sila kelima, karena bantuan dibagi menurut kebutuhan, bukan peluang yang sama',
    pengecoh: [
      ['sila kelima, karena setiap keluarga mendapat jumlah bantuan yang sama rata', 'Adil tidak berarti sama rata; pompanya pun hanya 40.'],
      ['sila keempat, karena kriteria itu lahir dari musyawarah, bukan dari undian', 'Ini cara menyusunnya, yang sudah dikecualikan di soal.'],
      ['sila ketiga, karena kriteria yang jelas mencegah perselisihan antarwarga desa', 'Akibat sampingan, bukan isi kriterianya.'],
      ['sila kedua, karena warga menunjukkan belas kasihan kepada petani berlahan kecil', 'Dasarnya kebutuhan yang terukur, bukan belas kasihan.'],
    ],
    huruf: 'A',
    bahas:
      'Isi kriterianya mendahulukan keluarga yang paling membutuhkan. Itu keadilan sosial: setiap orang mendapat sesuai kebutuhannya, bukan sekadar peluang atau jumlah yang sama. Musyawarahnya memang mencerminkan sila keempat, tetapi soal menanyakan isi, bukan cara.',
    rujukan: 'Sila ke-5 Pancasila: Keadilan sosial bagi seluruh rakyat Indonesia',
  },
  {
    sub: 'TWK',
    topik: 'UUD 1945',
    tingkat: 'sulit',
    soal: 'Setelah kalah di tingkat banding, seorang warga menyampaikan dua hal. Pertama, salah satu hakim banding bertemu diam-diam dengan pihak lawan. Kedua, menurutnya putusan banding keliru menerapkan hukum. Menurut UUD 1945, lembaga yang berwenang atas kedua hal itu berturut-turut adalah ….',
    kunci: 'Komisi Yudisial dan Mahkamah Agung',
    pengecoh: [
      ['Mahkamah Agung dan Komisi Yudisial', 'Urutannya terbalik: Komisi Yudisial tidak mengubah putusan.'],
      ['Komisi Yudisial dan Mahkamah Konstitusi', 'MK menguji undang-undang, bukan putusan pengadilan banding.'],
      ['Mahkamah Konstitusi dan Mahkamah Agung', 'MK tidak mengawasi perilaku hakim banding.'],
      ['Mahkamah Agung dan Mahkamah Konstitusi', 'Kasasi diperiksa Mahkamah Agung, bukan Mahkamah Konstitusi.'],
    ],
    huruf: 'C',
    bahas:
      'Hal pertama menyangkut perilaku hakim, dan UUD 1945 memberi Komisi Yudisial wewenang menjaga kehormatan serta perilaku hakim. Hal kedua menyangkut penerapan hukum dalam putusan banding, yang diperiksa lewat kasasi di Mahkamah Agung.',
    rujukan: 'UUD 1945 Pasal 24A ayat (1) dan Pasal 24B ayat (1)',
  },
  {
    sub: 'TWK',
    topik: 'Bhinneka Tunggal Ika',
    tingkat: 'sulit',
    soal: 'Pengelola asrama mahasiswa mengelompokkan kamar menurut daerah asal supaya penghuni baru cepat betah. Setahun kemudian, para penghuni jarang bergaul di luar kelompok daerahnya. Kebijakan baru yang paling mencerminkan Bhinneka Tunggal Ika adalah ….',
    kunci: 'mencampur penghuni kamar dan tetap memberi ruang bagi kegiatan budaya daerah',
    pengecoh: [
      ['mencampur penghuni kamar dan meniadakan kegiatan yang bercirikan suatu daerah', 'Bersatu dengan menghapus perbedaan adalah penyeragaman.'],
      ['mempertahankan kamar per daerah dan mengadakan lomba antardaerah setiap bulan', 'Lomba antardaerah justru menebalkan sekat kelompok.'],
      ['mempertahankan kamar per daerah dan mewajibkan penghuni untuk saling menyapa', 'Sekatnya tetap ada; sapaan wajib belum tentu mengakrabkan.'],
      ['membebaskan penghuni memilih teman sekamar agar tidak ada yang merasa dipaksa', 'Tampak bebas, tetapi penghuni cenderung kembali ke kelompoknya.'],
    ],
    huruf: 'E',
    bahas:
      'Bhinneka Tunggal Ika memuat dua hal: tetap beragam dan tetap satu. Kamar campuran membuat penghuni bergaul lintas daerah, dan ruang untuk kegiatan budaya menjaga keragamannya. Pilihan lain hanya memenuhi salah satunya atau tidak keduanya.',
    rujukan: 'UUD 1945 Pasal 32 ayat (1) dan Pasal 36A',
  },
  {
    sub: 'TWK',
    topik: 'Bahasa Indonesia',
    tingkat: 'sulit',
    soal: 'Bacalah paragraf berikut.\n\nSejak kapal sekolah beroperasi di Pulau Lumba, murid yang dulu sering terlambat kini tiba sebelum bel berbunyi. Pada siang hari, kapal yang sama mengangkut hasil tangkapan nelayan ke pasar kota sehingga ikan tidak lagi dijual murah kepada tengkulak. Beberapa orang tua bahkan ikut menumpang untuk berobat. Satu kapal ternyata menjawab lebih dari satu kebutuhan warga pulau itu.\n\nIde pokok paragraf tersebut adalah ….',
    kunci: 'Kapal sekolah memenuhi beberapa kebutuhan warga Pulau Lumba sekaligus.',
    pengecoh: [
      ['Murid di Pulau Lumba tidak lagi terlambat sejak kapal sekolah beroperasi.', 'Rincian yang benar, tetapi baru satu dari beberapa manfaat.'],
      ['Kapal sekolah disediakan agar nelayan Pulau Lumba bisa berjualan ke kota.', 'Tujuan penyediaan kapal tidak disebut di paragraf.'],
      ['Warga Pulau Lumba kini selalu berobat ke kota dengan kapal sekolah.', 'Paragraf menyebut beberapa orang tua, bukan semua warga.'],
      ['Setiap pulau kecil perlu memiliki kapal sekolah untuk melayani warganya.', 'Saran yang tidak ada di paragraf.'],
    ],
    huruf: 'B',
    bahas:
      'Kalimat utamanya di akhir: "Satu kapal ternyata menjawab lebih dari satu kebutuhan". Kalimat sebelumnya adalah buktinya: murid tiba tepat waktu, ikan sampai ke pasar kota, dan beberapa orang tua bisa berobat.',
    rujukan: 'Pedoman membaca pemahaman: ide pokok dan simpulan paragraf',
  },
  {
    sub: 'TWK',
    topik: 'Bahasa Indonesia',
    tingkat: 'sedang',
    soal: 'Petugas akan memasang satu kalimat pengumuman di loket pengambilan dokumen. Kalimat yang paling efektif adalah ….',
    kunci: 'Pemohon harus membawa kartu identitas asli saat mengambil dokumen.',
    pengecoh: [
      ['Bagi pemohon yang mengambil dokumen harus membawa kartu identitas asli.', 'Kata depan "bagi" membuat kalimat kehilangan subjek.'],
      ['Saat mengambil dokumen, kartu identitas asli harus dibawa ke loket.', 'Seolah-olah kartu identitas yang mengambil dokumen.'],
      ['Pemohon diminta agar supaya membawa kartu identitas asli ke loket.', '"Agar" dan "supaya" bermakna sama, cukup salah satu.'],
      ['Para pemohon-pemohon harus membawa kartu identitas asli ke loket.', '"Para" sudah jamak, sehingga "pemohon" tidak diulang.'],
    ],
    huruf: 'D',
    bahas:
      'Kalimat efektif bersubjek jelas dan hemat kata. "Pemohon" menjadi subjek untuk dua tindakan sekaligus, membawa kartu dan mengambil dokumen, sehingga keterangan "saat mengambil dokumen" tidak menggantung.',
    rujukan: 'Pedoman kalimat efektif; Ejaan Bahasa Indonesia yang Disempurnakan (EYD) Edisi V',
  },
];

export const TIU: SoalKunci[] = [
  {
    sub: 'TIU',
    topik: 'Silogisme',
    tingkat: 'sulit',
    soal: '(1) Jika sebuah puskesmas berakreditasi paripurna, puskesmas itu menjadi tempat magang.\n(2) Semua puskesmas tempat magang memiliki dokter pembimbing.\n(3) Puskesmas Melati tidak memiliki dokter pembimbing.\nKesimpulan yang pasti benar adalah ….',
    kunci: 'Puskesmas Melati tidak berakreditasi paripurna.',
    pengecoh: [
      ['Puskesmas Melati tidak memiliki akreditasi apa pun.', 'Premis hanya menyebut paripurna; tingkat lain masih mungkin.'],
      ['Semua puskesmas yang memiliki dokter pembimbing berakreditasi paripurna.', 'Membalik arah kedua premis.'],
      ['Puskesmas Melati akan menjadi tempat magang bila memiliki dokter pembimbing.', 'Dokter pembimbing itu syarat perlu, belum tentu cukup.'],
      ['Semua puskesmas yang bukan tempat magang tidak memiliki dokter pembimbing.', 'Menyangkal premis (2) dari sisi yang salah.'],
    ],
    huruf: 'E',
    bahas:
      'Rangkai premisnya: paripurna → tempat magang → punya dokter pembimbing. Melati tidak punya dokter pembimbing, jadi telusuri mundur: bukan tempat magang, maka tidak berakreditasi paripurna. Hanya arah mundur dari akibat yang tidak terpenuhi ini yang pasti.',
  },
  {
    sub: 'TIU',
    topik: 'Penalaran Induktif',
    tingkat: 'sulit',
    soal: 'Listrik di gudang arsip kadang padam. Petugas mencatat alat yang menyala selama empat hari.',
    tabel: {
      head: ['Hari', 'AC', 'Pemindai', 'Dispenser', 'Listrik'],
      rows: [
        ['Senin', 'nyala', 'nyala', 'nyala', 'padam'],
        ['Selasa', 'nyala', 'mati', 'nyala', 'aman'],
        ['Rabu', 'nyala', 'nyala', 'mati', 'padam'],
        ['Kamis', 'mati', 'nyala', 'nyala', 'aman'],
      ],
    },
    tanya: 'Kesimpulan yang paling mungkin adalah ….',
    kunci: 'Listrik cenderung padam bila AC dan pemindai menyala bersamaan.',
    pengecoh: [
      ['Listrik kemungkinan padam karena pemindai memakai daya terbesar.', 'Pada Kamis pemindai menyala, tetapi listrik aman.'],
      ['Listrik cenderung padam bila ketiga alat itu menyala bersamaan.', 'Hanya menjelaskan Senin; Rabu padam dengan dua alat.'],
      ['Listrik kemungkinan padam bila dispenser menyala bersama alat lain.', 'Selasa dan Kamis memenuhi syarat ini, tetapi listrik aman.'],
      ['Listrik tampaknya padam karena AC menyala sejak kantor dibuka.', 'Pada Selasa AC menyala, tetapi listrik aman.'],
    ],
    huruf: 'B',
    bahas:
      'Bandingkan hari padam dan hari aman. Yang selalu ada saat padam (Senin, Rabu) dan tidak pernah lengkap saat aman (Selasa, Kamis) adalah pasangan AC dan pemindai. Dispenser mati pun listrik tetap padam pada Rabu, jadi dispenser bukan penentunya.',
  },
  {
    sub: 'TIU',
    topik: 'Penalaran Analitis',
    tingkat: 'sulit',
    soal: 'Tim survei mengunjungi lima desa, satu desa per hari dari Senin sampai Jumat.\n(1) Desa Wangi dikunjungi tepat sehari setelah Desa Sari.\n(2) Desa Tirta tidak dikunjungi pada hari Senin atau Jumat.\n(3) Desa Utama dikunjungi setelah Desa Tirta.\n(4) Desa Rawa dan Desa Utama tidak dikunjungi pada dua hari yang berurutan.\nPernyataan yang pasti benar adalah ….',
    kunci: 'Desa Rawa dikunjungi sebelum Desa Tirta.',
    pengecoh: [
      ['Desa Rawa dikunjungi pada hari Senin.', 'Benar di tiga susunan, tetapi tidak di susunan keempat.'],
      ['Desa Sari dikunjungi sebelum Desa Tirta.', 'Benar di dua susunan saja.'],
      ['Desa Utama dikunjungi pada hari Jumat.', 'Desa Utama juga bisa dikunjungi pada hari Rabu.'],
      ['Desa Wangi dikunjungi sebelum Desa Utama.', 'Tidak berlaku bila Desa Utama dikunjungi hari Rabu.'],
    ],
    huruf: 'A',
    bahas:
      'Ada empat susunan yang memenuhi semua syarat: Rawa, Sari, Wangi, Tirta, Utama; Rawa, Tirta, Sari, Wangi, Utama; Rawa, Tirta, Utama, Sari, Wangi; dan Sari, Wangi, Rawa, Tirta, Utama. Hanya "Rawa sebelum Tirta" yang benar di keempatnya.',
  },
  {
    sub: 'TIU',
    topik: 'Pasangan Bernilai Sama',
    tingkat: 'sulit',
    soal: 'Pasangan yang menghasilkan nilai yang sama adalah ….',
    kunci: '$\\frac{3}{8}$ + 22,5% dan 0,85 − $\\frac{1}{4}$',
    pengecoh: [
      ['0,45 + $\\frac{1}{5}$ dan 90% − $\\frac{3}{10}$', 'Nilainya 0,65 dan 0,6.'],
      ['$\\frac{5}{8}$ − 12,5% dan 0,3 + $\\frac{1}{4}$', 'Nilainya 0,5 dan 0,55.'],
      ['0,28 + $\\frac{3}{25}$ dan 65% − $\\frac{1}{5}$', 'Nilainya 0,4 dan 0,45.'],
      ['$\\frac{7}{20}$ + 0,4 dan 95% − $\\frac{1}{4}$', 'Nilainya 0,75 dan 0,7.'],
    ],
    huruf: 'C',
    bahas:
      'Ubah semuanya ke desimal: $\\frac{3}{8}$ = 0,375 dan 22,5% = 0,225, jumlahnya 0,6. Di sisi lain, 0,85 − 0,25 = 0,6. Pada keempat pasangan lain, kedua nilainya berselisih 0,05.',
  },
  {
    sub: 'TIU',
    topik: 'Deret Angka',
    tingkat: 'sedang',
    soal: '4, 7, 12, 21, 38, …',
    kunci: '71',
    urut: ['55', '70', '71', '72', '76'],
    pengecoh: [
      ['55', 'Mengulang selisih 17, padahal selisihnya terus membesar.'],
      ['70', 'Mengira selisih berikutnya 32, padahal 33.'],
      ['72', 'Mengurangi 4 lagi, padahal pengurangnya sudah 5.'],
      ['76', 'Hanya mengalikan 2 tanpa mengurangi.'],
    ],
    huruf: 'C',
    bahas: 'Setiap suku dikali 2 lalu dikurangi 1, 2, 3, 4, dan seterusnya: 4 × 2 − 1 = 7, 7 × 2 − 2 = 12, 12 × 2 − 3 = 21, 21 × 2 − 4 = 38. Suku berikutnya 38 × 2 − 5 = 71.',
    hitung: '38*2-5',
  },
  {
    sub: 'TIU',
    topik: 'Perbandingan Kuantitatif',
    tingkat: 'sulit',
    soal: 'Berapa persen kenaikan harga beras dari Januari sampai Maret?\n(1) Harga naik 10% dari Januari ke Februari, lalu naik 20% dari Februari ke Maret.\n(2) Harga pada Januari Rp12.000, dan harga pada Maret Rp3.840 lebih tinggi.\nPernyataan yang tepat adalah ….',
    kunci: 'Pernyataan (1) saja cukup dan (2) saja juga cukup.',
    urut: [
      'Pernyataan (1) saja cukup, (2) saja tidak cukup.',
      'Pernyataan (2) saja cukup, (1) saja tidak cukup.',
      'Pernyataan (1) dan (2) bersama-sama cukup, tetapi satu pernyataan saja tidak cukup.',
      'Pernyataan (1) saja cukup dan (2) saja juga cukup.',
      'Pernyataan (1) dan (2) tidak cukup.',
    ],
    pengecoh: [
      ['Pernyataan (1) saja cukup, (2) saja tidak cukup.', 'Selisih dan harga awal di (2) sudah memberi persentasenya.'],
      ['Pernyataan (2) saja cukup, (1) saja tidak cukup.', 'Mengira persentase di (1) memerlukan harga awal.'],
      ['Pernyataan (1) dan (2) bersama-sama cukup, tetapi satu pernyataan saja tidak cukup.', 'Padahal masing-masing sudah memberi jawaban 32%.'],
      ['Pernyataan (1) dan (2) tidak cukup.', 'Yang ditanya persentase, bukan harga setiap bulan.'],
    ],
    huruf: 'D',
    bahas:
      'Dari (1): 1,1 × 1,2 = 1,32, jadi harga naik 32% berapa pun harga awalnya. Dari (2): 3.840 : 12.000 = 32%. Masing-masing cukup. Kenaikan bertingkat 10% lalu 20% bukan 30%, tetapi itu tidak mengubah cukup atau tidaknya data.',
  },
  {
    sub: 'TIU',
    topik: 'Soal Cerita',
    tingkat: 'sulit',
    soal: 'Panitia memerlukan paling sedikit 130 porsi makanan. Kelebihan porsi tidak menjadi masalah. Pembelian tiga paket besar atau lebih mendapat potongan 12% dari harga paket besar.',
    tabel: {
      head: ['Paket', 'Isi', 'Harga'],
      rows: [
        ['Kecil', '10 porsi', 'Rp260.000'],
        ['Sedang', '20 porsi', 'Rp480.000'],
        ['Besar', '50 porsi', 'Rp1.100.000'],
      ],
    },
    tanya: 'Biaya paling sedikit yang harus dikeluarkan panitia adalah ….',
    kunci: 'Rp2.904.000',
    urut: ['Rp2.860.000', 'Rp2.904.000', 'Rp2.940.000', 'Rp2.980.000', 'Rp3.300.000'],
    pengecoh: [
      ['Rp2.860.000', 'Dihitung 130 × Rp22.000, padahal paket tidak bisa dibeli per porsi.'],
      ['Rp2.940.000', 'Termurah untuk tepat 130 porsi, tetapi potongannya terlewat.'],
      ['Rp2.980.000', 'Dua paket besar dan tiga kecil; masih ada yang lebih murah.'],
      ['Rp3.300.000', 'Tiga paket besar, tetapi potongan 12% belum dihitung.'],
    ],
    huruf: 'B',
    bahas:
      'Untuk tepat 130 porsi, pilihan termurah adalah 2 besar + 1 sedang + 1 kecil = Rp2.940.000. Bandingkan dengan 3 paket besar (150 porsi): 3 × Rp1.100.000 = Rp3.300.000, dipotong 12% menjadi Rp2.904.000. Porsinya lebih banyak, biayanya lebih sedikit.',
    hitung: '3*1100000*0.88',
  },
];

export const TKP: SoalSkor[] = [
  {
    sub: 'TKP',
    topik: 'Pelayanan Publik',
    tingkat: 'sulit',
    soal: 'Anda bertugas membagikan air bersih saat kekeringan. Air di tangki terakhir hanya cukup untuk separuh kebutuhan warga dusun yang sedang antre, dan tangki berikutnya baru datang besok pagi. Anda ….',
    opsi: [
      ['Membagi jatah malam ini untuk semua keluarga, lalu memastikan jadwal tangki besok.', 'Semua keluarga tercukupi malam ini dan tahu kapan dilayani lagi.'],
      ['Mendahulukan keluarga dengan bayi dan lansia, lalu meminta yang lain kembali besok.', 'Yang rentan aman, tetapi keluarga lain pulang tanpa air.'],
      ['Membagikan air sesuai urutan antrean, lalu mencatat keluarga yang belum kebagian.', 'Tertib, tetapi keluarga yang rentan bisa tidak kebagian.'],
      ['Meminta kepala dusun membagikannya karena ia lebih mengenal kebutuhan warganya.', 'Tugas Anda dan risiko keluhannya dipindahkan ke kepala dusun.'],
      ['Menunda pembagian sampai besok agar setiap keluarga menerima jumlah yang sama.', 'Tampak adil, tetapi semua warga bermalam tanpa air.'],
    ],
    letak: 'BDAEC',
  },
  {
    sub: 'TKP',
    topik: 'Pelayanan Publik',
    tingkat: 'sulit',
    soal: 'Seorang warga menemukan salah ketik namanya pada surat keterangan yang kantor Anda terbitkan kemarin. Surat itu harus ia serahkan ke bank sebelum pukul 15.00. Pejabat yang menandatangani sedang rapat di lantai atas sampai pukul 14.30. Anda ….',
    opsi: [
      ['Mencetak perbaikannya, lalu memintakan tanda tangan di sela rapat lewat sekretaris.', 'Kesalahan kantor dibetulkan tepat waktu lewat jalur yang sah.'],
      ['Mencetak perbaikannya, lalu meminta warga menunggu sampai rapat selesai pukul 14.30.', 'Sah dan sigap, tetapi waktu ke bank menjadi sangat sempit.'],
      ['Meminta warga mengisi formulir perbaikan lebih dulu agar kesalahannya tercatat resmi.', 'Tertib, tetapi warga dibebani atas kesalahan kantor.'],
      ['Memberinya surat pengantar agar pihak bank memaklumi salah ketik pada nama itu.', 'Surat yang salah tetap dipakai; risikonya pindah ke warga.'],
      ['Membetulkan namanya dengan pena dan membubuhkan paraf Anda agar langsung dipakai.', 'Cepat, tetapi Anda tidak berwenang mengubah surat resmi.'],
    ],
    letak: 'EACBD',
  },
  {
    sub: 'TKP',
    topik: 'Profesionalisme',
    tingkat: 'sulit',
    soal: 'Anda petugas uji kelaikan kendaraan. Menjelang libur panjang, alat uji rem rusak, sedangkan dua belas bus harus berangkat sore ini. Atasan lapangan meminta Anda menandatangani hasil ujinya. Anda ….',
    opsi: [
      ['Menunda tanda tangan, lalu mengupayakan pinjaman alat dari unit uji terdekat hari itu.', 'Keselamatan dijaga dan bus masih bisa berangkat.'],
      ['Menunda tanda tangan sampai alat diperbaiki, lalu menjelaskan risikonya kepada atasan.', 'Taat SOP dan terbuka, tetapi belum mencari jalan keluar.'],
      ['Menandatangani bus yang lulus uji rem bulan lalu, lalu menunda bus yang lainnya.', 'Sebagian hati-hati, tetapi hasil lama bukan hasil uji hari ini.'],
      ['Menandatangani semua berkas dengan catatan bahwa uji rem menyusul setelah liburan.', 'Catatannya jujur, tetapi bus tetap jalan tanpa uji rem.'],
      ['Menandatangani semua berkas karena perintah dan tanggung jawabnya ada pada atasan.', 'Hasil uji dipalsukan, tanggung jawab dilempar ke atasan.'],
    ],
    letak: 'CEBDA',
  },
  {
    sub: 'TKP',
    topik: 'Profesionalisme',
    tingkat: 'sulit',
    soal: 'Laporan yang Anda susun sudah disetujui atasan dan akan dicetak besok pagi. Sore ini Anda mengetahui bahwa peraturan yang menjadi dasar salah satu babnya baru saja diubah. Anda ….',
    opsi: [
      ['Memberi tahu atasan, lalu menyesuaikan bab yang terdampak sebelum laporan dicetak.', 'Terbuka dan menuntaskan perbaikan sebelum tenggat.'],
      ['Memberi tahu atasan, lalu mengusulkan pencetakan ditunda sampai semua bab diperiksa.', 'Teliti dan terbuka, tetapi menunda lebih lama dari yang perlu.'],
      ['Menambahkan lembar catatan tentang peraturan baru itu tanpa mengubah isi laporan.', 'Pembaca diberi tahu, tetapi isi babnya tetap keliru.'],
      ['Mencetak laporan sesuai jadwal, lalu memuat perubahannya di laporan tahun depan.', 'Jadwal terjaga, tetapi laporan yang keliru sengaja diedarkan.'],
      ['Mengganti isi bab itu sebelum dicetak, lalu memberi tahu atasan setelah diedarkan.', 'Naskah yang sudah disetujui diubah tanpa izin.'],
    ],
    letak: 'ACEBD',
  },
  {
    sub: 'TKP',
    topik: 'Jejaring Kerja',
    tingkat: 'sulit',
    soal: 'Dinas Anda dan dinas lain ternyata menjadwalkan kegiatan di balai desa pada hari yang sama, dengan sasaran warga yang sama. Surat peminjaman kedua dinas sudah disetujui. Anda penanggung jawab kegiatan. Anda ….',
    opsi: [
      ['Mengajak dinas itu menggabungkan kegiatan dalam satu hari dengan pembagian sesi.', 'Kedua kegiatan jalan dan warga cukup datang sekali.'],
      ['Menghubungi dinas itu untuk menyepakati jadwal baru agar kegiatannya tidak bentrok.', 'Berkoordinasi langsung, tetapi warga harus datang dua kali.'],
      ['Memindahkan kegiatan Anda ke minggu berikutnya agar dinas itu bisa memakai balai.', 'Mengalah tanpa berunding; kegiatan Anda ikut tertunda.'],
      ['Meminta kepala desa menentukan dinas yang lebih berhak memakai balai pada hari itu.', 'Urusan kedua dinas dibebankan kepada kepala desa.'],
      ['Menunjukkan bahwa surat Anda terbit lebih dulu sehingga kegiatan Anda didahulukan.', 'Mementingkan dinas sendiri dan merusak hubungan kerja.'],
    ],
    letak: 'DBACE',
  },
  {
    sub: 'TKP',
    topik: 'Jejaring Kerja',
    tingkat: 'sulit',
    soal: 'Anda ditunjuk menjadi ketua panitia. Seorang anggota yang jauh lebih berpengalaman beberapa kali mengubah hasil rapat lewat pesan pribadi kepada anggota lain, sehingga pembagian tugas menjadi kacau. Anda ….',
    opsi: [
      ['Menemuinya untuk mendengar alasannya, lalu sepakat membahas perubahan di rapat.', 'Menghormati pengalamannya dan memperbaiki cara kerja panitia.'],
      ['Mengingatkan semua anggota di rapat bahwa perubahan harus diputuskan bersama-sama.', 'Aturannya jelas, tetapi alasannya tidak pernah didengar.'],
      ['Meminta atasan menegurnya karena ia lebih menghargai pendapat dari pimpinan.', 'Hal yang masih wewenang ketua diserahkan ke atasan.'],
      ['Mengikuti perubahan yang ia buat karena pengalamannya jauh lebih banyak dari Anda.', 'Menghargai pengalaman, tetapi melepas peran ketua.'],
      ['Mengirim hasil rapat hanya kepada anggota lain agar tidak ada lagi yang diubah.', 'Ia dikucilkan, dan kerja sama panitia pecah.'],
    ],
    letak: 'BECDA',
  },
  {
    sub: 'TKP',
    topik: 'Sosial Budaya',
    tingkat: 'sulit',
    soal: 'Anda memimpin pendataan di sebuah kampung yang terbiasa menjamu setiap tamu dengan kopi dan obrolan panjang. Akibatnya, tim Anda hanya menyelesaikan lima dari dua belas rumah sehari. Anda ….',
    opsi: [
      ['Mengikuti jamuan sambil memasukkan pertanyaan pendataan ke dalam obrolan warga.', 'Adat dihormati dan pendataan tetap berjalan.'],
      ['Mengikuti jamuan di setiap rumah, lalu menambah jam pendataan sampai malam hari.', 'Adat dihormati, tetapi tim lelah dan warga terganggu malam hari.'],
      ['Meminta kepala kampung mengumumkan bahwa tim pendataan tidak perlu dijamu.', 'Sopan lewat tokoh setempat, tetapi warga yang diminta berubah.'],
      ['Membagi tim menjadi perorangan agar jamuan di satu rumah tidak menahan yang lain.', 'Mengejar target; kebersamaan yang diharapkan warga diabaikan.'],
      ['Menjelaskan di setiap rumah bahwa aturan dinas melarang petugas menerima jamuan.', 'Kebiasaan warga ditolak dengan alasan yang tidak pas.'],
    ],
    letak: 'EBDCA',
  },
  {
    sub: 'TKP',
    topik: 'Teknologi Informasi & Komunikasi',
    tingkat: 'sulit',
    soal: 'Kantor Anda rapat daring setiap minggu dengan lima kantor cabang. Cabang di kepulauan sering terputus karena sinyalnya lemah, sehingga keputusan rapat kerap terlewat. Anda notulis rapat. Anda ….',
    opsi: [
      ['Membuat dokumen bersama yang bisa dibaca dan diisi cabang saat sinyalnya membaik.', 'Cabang tahu keputusannya dan tetap bisa memberi masukan.'],
      ['Merekam rapat, lalu mengirim rekaman berukuran kecil kepada cabang yang terputus.', 'Informasinya sampai, tetapi cabang hanya menjadi penonton.'],
      ['Mengusulkan kepada pimpinan agar jaringan internet di cabang itu segera diperkuat.', 'Berguna jangka panjang, tetapi rapat minggu depan tetap terputus.'],
      ['Meminta cabang itu mencari tempat bersinyal kuat setiap kali rapat akan dimulai.', 'Beban mengatasi masalah dipindahkan ke cabang.'],
      ['Mengganti rapat daring dengan surat edaran agar semua cabang menerima isi yang sama.', 'Teknologi ditinggalkan, dan semua cabang kehilangan diskusi.'],
    ],
    letak: 'ADBEC',
  },
  {
    sub: 'TKP',
    topik: 'Teknologi Informasi & Komunikasi',
    tingkat: 'sulit',
    soal: 'Warga sering melaporkan jalan rusak secara lisan ke kelurahan. Lokasinya kerap tidak jelas, sehingga tim perbaikan beberapa kali datang ke tempat yang salah. Anda petugas penerima laporan. Anda ….',
    opsi: [
      ['Membuat formulir daring dengan foto dan titik lokasi, lalu membantu pengisiannya.', 'Lokasi pasti, dan warga tanpa ponsel tetap terlayani.'],
      ['Membuat formulir daring dengan foto dan titik lokasi untuk dipakai oleh semua pelapor.', 'Tepat guna, tetapi warga yang tidak biasa memakai ponsel tertinggal.'],
      ['Meminta setiap pelapor menggambar denah lokasi pada buku laporan di kelurahan.', 'Lebih jelas dari lisan, tetapi masih manual dan mudah keliru.'],
      ['Mengusulkan agar tim perbaikan menelepon pelapor lebih dulu sebelum berangkat.', 'Masalahnya hanya dipindahkan ke tim perbaikan.'],
      ['Menerima laporan jalan rusak hanya dari ketua RT agar keterangannya lebih jelas.', 'Hak warga untuk melapor langsung dibatasi.'],
    ],
    letak: 'CDBAE',
  },
  {
    sub: 'TKP',
    topik: 'Anti Radikalisme',
    tingkat: 'sulit',
    soal: 'Anda mengelola aula milik pemerintah daerah. Sebuah kelompok menyewanya untuk "pelatihan motivasi". Dua jam sebelum acara, Anda menemukan selebaran mereka yang mengajak peserta mengganti Pancasila. Anda ….',
    opsi: [
      ['Memotret selebaran itu, melapor kepada atasan, dan menahan kunci sampai ada keputusan.', 'Bukti aman, jalur resmi ditempuh, dan acara tidak telanjur mulai.'],
      ['Melapor kepada atasan saat itu juga, lalu menunggu arahannya sambil menyiapkan aula.', 'Jalurnya benar, tetapi bukti tidak diamankan dan aula tetap siap.'],
      ['Meminta panitia menarik semua selebaran sebagai syarat agar aula tetap bisa dipakai.', 'Selebarannya hilang, tetapi ajakannya tetap bisa disampaikan.'],
      ['Membatalkan sewa dan meminta kelompok itu pergi tanpa menunggu keputusan atasan.', 'Tegas, tetapi bertindak sendiri di luar wewenang.'],
      ['Membuka aula sesuai perjanjian sewa, lalu mencatat isi acaranya untuk laporan besok.', 'Ajakan itu telanjur tersebar kepada peserta.'],
    ],
    letak: 'DCABE',
  },
];
