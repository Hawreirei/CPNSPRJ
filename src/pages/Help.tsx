import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CHANGELOG } from '../data/changelog';
import { SAAS } from '../lib/supabase';

export default function Help() {
  const [params] = useSearchParams();
  const changes = useRef<HTMLElement>(null);
  const keep = useRef<HTMLElement>(null);
  // "Riwayat perubahan" links here from the dashboard card and Pengaturan; "Cara memasang" from the storage tip.
  useEffect(() => {
    const target = { perubahan: changes, pasang: keep }[params.get('bagian') ?? ''];
    target?.current?.scrollIntoView({ block: 'start' });
  }, [params]);

  return (
    <div className="max-w-3xl space-y-6 text-sm leading-relaxed">
      <h1>Bantuan</h1>

      <section className="card space-y-2">
        <h2>Cara kerja</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <b>API key</b>: tempel key Gemini, OpenAI, Claude, atau penyedia OpenAI-compatible (misal OpenRouter). Aplikasi membaca daftar model akun Anda, memilih model stabil
            terbaru, dan otomatis pindah ke model pengganti bila model lama dihentikan penyedia.
          </li>
          <li>
            <b>Buat Soal</b>: pilih seleksi, CPNS atau PPPK, lalu paket (misalnya Latihan Singkat atau SKD Lengkap) dan tingkat kesulitan, lalu klik tombol Buat. Topik dan jumlah
            soal bisa diatur lewat "Atur nama set, waktu, topik, dan nilai minimal".
          </li>
          <li>
            <b>Tinjau</b>: tab Soal, Kunci & Skor, Pembahasan. Soal bertanda "perlu dicek" sebaiknya diperiksa. Tiap soal bisa diedit, ditulis ulang, dikunci, dibintangi, dipindah,
            dihapus, atau dijadikan dasar "Serupa+".
          </li>
          <li>
            <b>Tanya AI</b>: tombol di kartu soal yang menampilkan pembahasan (Detail Set, Bank Soal, Latihan, Laporan Skor, Buku Kesalahan), tidak saat ujian. Tutor menjelaskan
            soal dengan cara lain, mengapa jawaban Anda salah, atau trik cepatnya, menjawab pertanyaan Anda sendiri, dan bisa membuat 2 soal serupa yang lebih mudah. Tutor
            menjelaskan dari kunci dan pembahasan yang ada dan berterus terang bila kuncinya tampak keliru. Jawabannya bisa disimpan sebagai catatan soal. Setiap pertanyaan memakai
            satu permintaan AI dengan key Anda.
          </li>
          <li>
            <b>Nilai atau laporkan soal</b>: beri bintang 1–5, atau laporkan soal yang kuncinya salah, ambigu, usang, atau salah ketik. Soal yang dilaporkan ditandai "perlu dicek"
            dan tidak diambil untuk set baru kecuali Anda memilihnya; laporan bisa ditarik kembali.
          </li>
          <li>
            <b>Simulasi CAT</b>: timer, grid nomor, ragu-ragu, kirim otomatis. Laporan menampilkan skor per sub-tes terhadap ambang batas dan topik lemah. Bila set yang sama sudah
            pernah diujikan, laporan membandingkannya dengan ujian sebelumnya: soal yang membaik, memburuk, dan tetap salah, lalu yang memburuk atau tetap salah bisa langsung
            dilatih ulang.
          </li>
          <li>
            <b>PPPK dan paket ujian lain</b>: di Buat Soal, pilih seleksi "PPPK" (kompetensi teknis, manajerial, sosial kultural, dan wawancara, tanpa ambang batas) lalu isi nama
            jabatan Anda untuk soal kompetensi teknis. Ujian lain bisa ditambahkan di Pengaturan → Paket ujian dengan mengimpor berkas paket.
          </li>
          <li>
            <b>Mode CAT</b>: centang saat memulai ujian. Ujian dibuka layar penuh bila perangkat mendukung (tombol "Keluar layar penuh" selalu ada), dan setiap kali Anda
            meninggalkan tab ujian dicatat di Laporan Skor tanpa pengurangan nilai. Opsi "Kunci urutan sub-tes" melatih pembagian waktu (TWK → TIU → TKP tanpa kembali); ini bukan
            aturan resmi yang sudah kami pastikan.
          </li>
          <li>
            <b>Mode Latihan</b>: di halaman Latihan Ujian pilih "Latihan". Kunci dan pembahasan tampil langsung setelah menjawab, jawaban tidak bisa diubah, dan Anda bisa memilih
            topik tertentu. Hasil latihan tidak masuk grafik skor ujian di Progres. Dari Laporan Skor, klik "Latih ulang topik ini".
          </li>
          <li>
            <b>Rencana belajar</b>: di Pengaturan, isi waktu belajar per hari dan, bila sudah ada, tanggal ujian. Beranda lalu menampilkan hitung mundur, target hari ini, dan
            kesiapan Anda dibanding skor target. Jadwal simulasi mingguan bisa diunduh ke kalender (.ics). Di rencana ada juga pengingat harian lewat notifikasi browser; pengingat
            ini hanya bisa muncul saat aplikasi terbuka, jadi kalender (.ics) tetap cara yang paling andal.
          </li>
          <li>
            <b>Streak dan lencana</b>: Beranda menghitung hari berturut-turut Anda menyelesaikan latihan, ujian, atau ulangan Buku Kesalahan. Hari di luar hari belajar yang dipilih
            di rencana tidak memutus streak; saat sakit atau libur, tekan "Jeda streak". Semuanya bisa dimatikan di Pengaturan.
          </li>
          <li>
            <b>Buku Kesalahan</b>: soal yang salah, kosong, atau ditandai ragu-ragu masuk otomatis. Setiap hari buka "Ulangan hari ini", jawab soalnya, lihat pembahasan, lalu nilai
            seberapa ingat Anda (Lupa, Sulit, Baik, Mudah). Soal yang mudah diingat makin jarang muncul; yang terlupa muncul lagi besok. Batas ulangan per hari bisa diubah di
            Pengaturan.
          </li>
          <li>
            <b>Kartu Hafalan TWK</b>: Pancasila, Pembukaan, dan setiap ayat UUD 1945 sebagai kartu, dari teks resmi "UUD NRI Tahun 1945 Dalam Satu Naskah" (Sekretariat Jenderal
            MPR), bukan buatan AI. Ada juga dek Lembaga negara (MPR, Presiden, DPR, DPD, BPK, MA, KY, MK) yang mengutip ayat UUD tentang tugas dan wewenangnya, dengan pasal di
            setiap kartu, serta dek nilai dasar bela negara dan nilai antikorupsi yang menyebut undang-undang sumbernya. Pilih bab atau lembaga yang ingin dihafal; kartu diulang
            terjadwal seperti Buku Kesalahan (paling banyak 20 kartu baru per hari). Rujukan soal TWK yang menyebut pasal UUD menautkan ke teks resmi pasal itu.
          </li>
          <li>
            <b>Kamus Rumus TIU</b>: rumus dan pola deret, persen, perbandingan, kecukupan data, silogisme, penalaran induktif, dan penalaran analitis, masing-masing dengan contoh.
            Satu topik per halaman, jawaban contoh disembunyikan sampai Anda menekan "Lihat jawaban", dan pencarian mencakup semua topik. Disusun manual; pembahasan soal TIU dengan
            topik yang cocok menautkan ke topik kamusnya.
          </li>
          <li>
            <b>Tips &amp; Trik TIU</b>: untuk 16 tipe soal TIU, cara mengenalinya, urutan kerja, trik yang menghemat waktu (cara biasa dibanding cara cepat), jebakan, dan target
            waktu per soal. Mulai dari Strategi umum untuk pembagian waktu dan urutan mengerjakan. Setiap tipe punya satu soal untuk dicoba dengan penghitung waktu; soal gambar,
            tabel angka, dan analisis data dibuat langsung oleh aplikasi dan bisa diganti dengan "Soal lain". Target waktu hanya saran, bukan aturan resmi BKN. Triknya juga muncul
            di pembahasan soal TIU yang salah atau lebih lambat dari target (kartu "Trik cepat"), di Laporan Skor (waktu per tipe soal dibanding target), di Buku Kesalahan setelah
            Anda memilih "Kehabisan waktu" atau "Salah hitung", dan di Tanya AI saat Anda meminta "Beri trik cepat". <b>Drill Kilat</b> melatih kecepatan: 5 soal satu tipe dengan
            cincin waktu sesuai target. Lewat target, cincin menjadi kuning tetapi soal tidak berpindah sendiri. Hasilnya menunjukkan jumlah benar, rata-rata waktu dibanding
            target, dan waktu setiap soal; soal yang salah masuk Buku Kesalahan.
          </li>
          <li>
            <b>Video pembahasan</b>: setiap tipe soal TIU di Tips &amp; Trik TIU punya video di atas "Kenali", dan Strategi umum punya videonya sendiri. Di Pola Jawaban TWK &amp;
            TKP, setiap topik juga punya video. Videonya tanpa suara narasi: semua penjelasan ditulis di layar, jadi bisa ditonton tanpa suara. Video baru diunduh saat Anda menekan
            putar, dan ukurannya tertulis di kartu. Klik bab untuk melompat, ubah kecepatan, atau buka "Baca naskah" bila video tidak bisa diputar. Di HP, tekan <b>Layar penuh</b>{' '}
            lalu miringkan HP supaya video memenuhi layar. Video butuh koneksi internet. Semua video terdaftar di menu Materi → <b>Video Pembahasan</b>, lengkap dengan tanda "Sudah
            ditonton". Tautan ke videonya juga ada di kartu "Trik cepat", Laporan Skor, hasil Drill Kilat, dan Buku Kesalahan (langsung ke bab "Cara cepat"), serta di Kisi-kisi
            SKD.
          </li>
          <li>
            <b>Pola Jawaban TWK &amp; TKP</b>: untuk setiap bentuk soal di kisi-kisi, ciri jawaban terbaik, jebakan yang sering muncul, dan satu contoh. Jawaban contoh TWK dan
            nilai 1 sampai 5 setiap pilihan TKP disembunyikan sampai Anda menekan "Lihat jawaban". Disusun manual, bukan materi resmi BKN.
          </li>
          <li>
            <b>Bank Soal</b>: semua soal tersimpan dan bisa dipakai ulang untuk set baru tanpa AI. Centang soal lalu klik Unduh untuk mendapatkan file PDF/Word.
          </li>
          <li>
            <b>Impor dari foto/PDF</b>: di Bank Soal, klik "Impor dari foto/PDF", potret halaman soal atau pilih gambar/PDF. Setiap halaman dikirim sebagai satu request ke penyedia
            AI pada API key Anda (perkiraan biaya tampil sebelum mengirim). AI menyalin soal dan opsinya; kunci dan pembahasan diusulkan AI bila halaman tidak memuatnya. Tinjau dan
            perbaiki setiap soal di samping gambar aslinya sebelum menyimpan; soal tersimpan bertanda "perlu dicek". Soal yang memakai gambar (grafik, diagram) bisa diberi gambar:
            seret kotak di atas halaman aslinya (atau Tab ke "Area potong" lalu atur dengan tombol panah) dan tempelkan ke soalnya; soal yang pilihan jawabannya berupa gambar masih
            dilewati. Hanya untuk materi milik Anda sendiri atau yang lisensinya membolehkan disalin; soal hasil impor tidak ikut dibagikan kecuali Anda memilihnya.
          </li>
          <li>
            <b>Bagikan set</b>: di halaman set, klik Bagikan untuk mendapatkan berkas, tautan, atau kode QR. Penerima mengimpornya tanpa akun. API key, riwayat ujian, Buku
            Kesalahan, nilai, dan laporan tidak ikut; catatan dan soal hasil impor foto/PDF hanya ikut bila Anda memilihnya.
          </li>
          <li>
            <b>Profil kisi-kisi</b>: di Pengaturan, atur topik per sub-tes SKD (dengan bobot bila perlu), jumlah soal, durasi, dan ambang batas sebagai profil. Profil bisa diimpor
            dan diekspor, jadi bila kisi-kisi berubah Anda tidak perlu menunggu aplikasi diperbarui.
          </li>
          <li>
            <b>Unduh PDF / Word</b>: di halaman set atau Bank Soal, klik Unduh, pilih format (PDF atau Word) dan isinya (soal saja, soal + kunci, atau lengkap dengan pembahasan).
          </li>
        </ol>
      </section>

      <section className="card space-y-2">
        <h2>Pemeriksaan keandalan</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <b>TIU numerik</b>: AI menyertakan ekspresi hitung yang dihitung ulang dengan mathjs. Bila kunci keliru tetapi tepat satu opsi cocok, kunci dikoreksi otomatis dan
            ditandai. Bila tidak ada yang cocok, soal ditandai.
          </li>
          <li>
            <b>TIU figural</b>: soal gambar dibuat oleh aplikasi sendiri, gratis dan tanpa AI: deret (bangun, orbit, ruang, estafet, juring, garis dan titik), analogi, matriks,
            putar dan cermin, kertas lipat, figural berbeda, kubus (jaring, sisi berhadapan), dan gabungan gambar. Setiap soal diperiksa ulang agar hanya satu pilihan yang bisa
            dipertahankan, dan pengecohnya disusun agar jawaban tidak bisa ditebak tanpa memecahkan pola. Di pembahasan, "Telusuri pola" menunjukkan setiap aturan langkah demi
            langkah. Di menu Materi, <b>Lab Pola</b> membuat contoh soal per jenis dan aturan, lalu menjadikannya latihan 10 soal.
          </li>
          <li>
            <b>Tabel Angka</b>: tabel 3 × 3 yang setiap baris atau kolomnya mengubah dua angka menjadi angka ketiga dengan satu rumus (misalnya (a − b) × 4 atau a² + b). Dibuat
            aplikasi tanpa AI; setiap tabel dibaca per baris dan per kolom dengan puluhan rumus, dan hanya dipakai bila jawabannya tepat satu. Pembahasan menyebut rumus jebakan
            yang cocok di baris pertama tetapi gagal di baris kedua.
          </li>
          <li>
            <b>TIU analisis data</b>: tabel dan grafik dibuat aplikasi dari angka acak dengan konteks rekaan (bukan statistik sungguhan), dan kuncinya dihitung dari angka itu, jadi
            gratis dan selalu benar.
          </li>
          <li>
            <b>TKP</b>: setiap opsi wajib berskor 1–5, tidak boleh ada dua opsi berbagi skor tertinggi.
          </li>
          <li>
            <b>Pemeriksa silang (opsional, di Pengaturan)</b>: model AI lain menjawab soal tanpa melihat kunci. Bila berbeda, soal ditandai "perlu dicek" dengan alasannya. Dua
            model bisa sama-sama keliru, jadi ini menambah kepercayaan, bukan jaminan.
          </li>
          <li>
            <b>TWK</b>: setiap soal harus memiliki rujukan (sila, pasal UUD, fakta sejarah). Soal tanpa rujukan atau yang ditandai AI "kurang yakin" diberi tanda untuk dicek ke
            sumber resmi.
          </li>
        </ul>
      </section>

      <section className="card space-y-2">
        <h2>Penilaian</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>TWK & TIU: jawaban benar 5, salah atau kosong 0.</li>
          <li>TKP: setiap opsi bernilai 1–5, tidak ada jawaban "salah".</li>
          <li>Lulus bila setiap sub-tes mencapai ambang batasnya. Untuk set yang lebih pendek dari standar, ambang batas diskalakan proporsional.</li>
        </ul>
      </section>

      <section className="card space-y-2">
        <h2>Aksesibilitas</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Ujian, latihan, dan ulangan bisa dikerjakan hanya dengan keyboard: A–E memilih jawaban, ← → pindah soal, Tab ke tombol lain.</li>
          <li>Ukuran teks bisa diperbesar di Pengaturan → Tampilan (Besar atau Sangat besar).</li>
          <li>Bila "kurangi gerakan" aktif di sistem Anda, animasi dan transisi dimatikan.</li>
        </ul>
      </section>

      <section className="card space-y-2">
        <h2>Data & privasi</h2>
        <ul className="list-disc space-y-1 pl-5">
          {SAAS ? (
            <li>
              Set, bank soal, riwayat, Buku Kesalahan, catatan, rencana belajar, dan pengaturan tersimpan di akun Anda dan di browser ini (untuk offline). Masuk dengan akun yang
              sama di perangkat lain dan semuanya ikut. Akun lain yang masuk di browser ini tidak bisa melihatnya.
            </li>
          ) : (
            <li>Tidak ada server dan tidak ada login. Set, bank soal, riwayat, dan key hanya tersimpan di browser ini (IndexedDB).</li>
          )}
          <li>
            Teks soal yang Anda minta, dan gambar halaman yang Anda kirim saat impor dari foto/PDF, dikirim langsung ke penyedia AI pilihan Anda dan tunduk pada kebijakan privasi
            penyedia tersebut. Gambar halaman itu tidak disimpan. Riwayat, Buku Kesalahan, dan catatan Anda tidak pernah dikirim.
          </li>
          <li>
            Ekstensi browser yang diizinkan membaca halaman bisa melihat API key Anda, juga key yang hanya untuk sesi; aplikasi tidak bisa mendeteksinya. Pakai profil browser tanpa
            ekstensi yang tidak Anda percayai, dan batasi key di dasbor penyedia (misalnya batas pengeluaran, atau hanya untuk Gemini API). Panduan per penyedia ada di halaman API
            Key.
          </li>
          <li>Aplikasi bisa dipasang (Install / Add to Home Screen) dan set tersimpan serta simulasi bisa dipakai offline. Pembuatan soal baru butuh internet.</li>
        </ul>
      </section>

      <section id="pasang" ref={keep} className="card scroll-mt-4 space-y-2">
        <h2>Agar data tidak hilang</h2>
        {SAAS && (
          <p>
            <b>Data Anda tersimpan otomatis di akun</b>, jadi tetap ada walau data browser terhapus atau Anda berganti HP: cukup masuk lagi dengan akun yang sama. Status
            sinkronisasinya ada di menu Akun. Cadangan berkas di bawah ini tetap bisa dipakai sebagai salinan tambahan.
          </p>
        )}
        {!SAAS && (
          <>
            <p>
              Set, bank soal, riwayat latihan, dan Buku Kesalahan hanya tersimpan di browser ini. Browser bisa menghapusnya bila Anda membersihkan data situs, bila ruang HP hampir
              penuh, atau (Safari di iPhone/iPad) bila aplikasi tidak dibuka sekitar seminggu. Tiga kebiasaan ini menjaganya:
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <b>Pasang aplikasi ke layar utama</b> dan buka selalu dari ikonnya. Android (Chrome): menu ⋮ → <i>Instal aplikasi</i> atau <i>Tambahkan ke layar utama</i>.
                iPhone/iPad (Safari): tombol Bagikan → <i>Tambahkan ke Layar Utama</i>. Laptop (Chrome/Edge): ikon pasang di ujung kanan kolom alamat. Aplikasi yang terpasang lebih
                jarang dibersihkan browser, dan Safari tidak menghapusnya setelah seminggu.
              </li>
              <li>
                <b>Cadangkan setelah latihan.</b> Laporan Skor dan Beranda mengingatkan setiap ada hasil latihan yang belum dicadangkan. Di HP, <i>Kirim cadangan ke…</i> mengirim
                berkasnya langsung ke Google Drive, WhatsApp (misalnya ke chat diri sendiri), atau email, sehingga tetap ada walau HP direset.
              </li>
              <li>
                <b>Di laptop Chrome/Edge</b>, pilih <i>Simpan otomatis ke berkas</i> di Pengaturan: cadangan diperbarui sendiri setiap ada perubahan.
              </li>
            </ol>
          </>
        )}
        <p>
          Memulihkan: Pengaturan → <i>Pulihkan dari file</i>, lalu pilih berkas cadangan terakhir (berakhiran .json, atau .txt bila dikirim dari HP Android). Set, soal, riwayat,
          progres, streak, dan Buku Kesalahan kembali seperti saat dicadangkan; API key perlu dimasukkan lagi.
        </p>
      </section>

      <section className="card space-y-2 border-amber-300 dark:border-amber-800">
        <h2>Penting</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Konten TWK buatan AI bisa keliru. Periksa ke sumber resmi (teks UUD 1945, peraturan perundang-undangan, buku sejarah resmi).</li>
          <li>Skor TKP adalah rasional berbasis nilai pelayanan publik, bukan kunci resmi.</li>
          <li>Jumlah soal, waktu, dan ambang batas dapat berubah. Sesuaikan di Pengaturan sesuai pengumuman resmi terbaru.</li>
        </ul>
      </section>

      <section className="card space-y-2">
        <h2>Masalah umum</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <b>401/403</b>: key salah atau belum aktif. <b>429</b>: kuota habis atau terlalu cepat; kurangi "permintaan paralel" di Pengaturan.
          </li>
          <li>
            <b>Gagal menghubungi (CORS)</b>: beberapa endpoint OpenAI-compatible menolak akses dari browser. Gunakan penyedia yang mendukung CORS (misal OpenRouter).
          </li>
          <li>
            <b>Respons terpotong / JSON tidak valid</b>: soal yang lengkap tetap disimpan dan sisanya diminta ulang otomatis. Bila sering terjadi, kecilkan "soal per request" di
            Pengaturan.
          </li>
          <li>
            <b>Kuota free tier habis</b>: atur batas kuota key di halaman API Key → Lainnya (preset "Gemini free tier"). Aplikasi menunggu sendiri saat batas per menit tercapai dan
            berhenti saat kuota harian habis; buka set lalu klik Lanjutkan setelah kuota direset. Soal dari bank soal dan soal figural tidak memakai kuota.
          </li>
        </ul>
      </section>

      <section ref={changes} className="card space-y-3" aria-labelledby="riwayat-perubahan">
        <h2 id="riwayat-perubahan">Riwayat perubahan</h2>
        <p className="muted">Versi yang Anda pakai: {__APP_VERSION__}.</p>
        {CHANGELOG.map((r) => (
          <div key={r.version} className="space-y-1">
            <h3>
              Versi {r.version}{' '}
              <span className="muted text-xs font-normal">{new Date(`${r.date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              {r.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
