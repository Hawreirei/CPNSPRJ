import type { ReactNode } from 'react';
import { Icon, type IconName } from '../components/icons';
import { PROMO, promoActive } from '../domain/promo';

/*
 * The front page for visitors without a session (accounts mode): what SKORIN is, what it looks like,
 * what it costs, with the sign-in card in the first screen. Prices mirror the `plans` table and
 * public/harga.html (the sale: src/domain/promo.ts); change them together. Screenshots in public/landing/ are labelled as examples.
 */

const base = import.meta.env.BASE_URL;

const steps = [
  {
    n: '1',
    title: 'Buat soal sesuai kebutuhan',
    text: 'Pilih SKD Lengkap 110 soal, Latihan Singkat, atau satu sub-tes saja. AI menyusun soal, kunci, dan pembahasannya.',
  },
  {
    n: '2',
    title: 'Kerjakan seperti CAT',
    text: 'Timer, grid nomor, tanda ragu-ragu, dan layar penuh. Atau Mode Latihan dengan pembahasan langsung.',
  },
  {
    n: '3',
    title: 'Tahu harus belajar apa',
    text: 'Laporan Skor per sub-tes dibanding ambang batas, topik lemah, dan soal salah yang diulang terjadwal.',
  },
];

/** Shown beside the Laporan Skor screenshot. */
const reportPoints = [
  ['Skor per sub-tes', 'TWK, TIU, dan TKP dibanding ambang batas, lengkap dengan status lulus.'],
  ['Topik lemah', 'Topik dengan jawaban salah terbanyak, dan tombol untuk melatihnya ulang.'],
  ['Analisis waktu', 'Rata-rata waktu per soal di tiap sub-tes dan soal yang paling lama, supaya tahu di mana waktumu habis.'],
  ['Ujian ulang dibandingkan', 'Soal yang membaik, memburuk, dan tetap salah dibanding ujian sebelumnya.'],
];

/** Every feature a paying account gets, grouped as in the app menu. Keep in step with Help.tsx. */
const featureGroups: { icon: IconName; title: string; items: [string, string][] }[] = [
  {
    icon: 'exam',
    title: 'Latihan ujian',
    items: [
      ['21 set Tryout SKD', '2 Tryout Perdana untuk semua akun dan 19 Tryout Premium untuk pelanggan, semuanya soal tingkat sulit.'],
      ['Simulasi CAT', 'Timer, grid nomor, tanda ragu-ragu, layar penuh, dan jawaban terkirim otomatis saat waktu habis.'],
      ['Mode Latihan', 'Kunci dan pembahasan tampil langsung setelah menjawab, untuk topik yang kamu pilih.'],
      ['Penilaian SKD', 'TWK dan TIU benar 5, TKP 1 sampai 5 per pilihan, ambang batas per sub-tes.'],
    ],
  },
  {
    icon: 'chart',
    title: 'Hasil dan evaluasi',
    items: [
      ['Laporan Skor', 'Skor per sub-tes, topik lemah dengan tombol latih ulang, analisis waktu, dan saran latihan.'],
      ['Pembahasan per nomor', 'Kotak nomor hijau, merah, dan kuning. Ketuk satu nomor untuk langsung membuka pembahasannya.'],
      ['Buku Kesalahan', 'Soal salah, kosong, atau ragu-ragu masuk otomatis dan diulang terjadwal sampai diingat.'],
      ['Progres Belajar', 'Grafik skor ujian dari waktu ke waktu dan penguasaan setiap topik.'],
    ],
  },
  {
    icon: 'plus',
    title: 'Buat soal',
    items: [
      ['Buat Soal dengan AI', 'Set baru mengikuti jumlah dan bentuk soal kisi-kisi SKD terbaru: lengkap, singkat, per sub-tes, atau per topik.'],
      ['CPNS, kedinasan, PPPK', 'Soal PPPK teknis dibuat dari nama jabatanmu, plus manajerial, sosial kultural, dan wawancara.'],
      ['Soal gambar dan data', 'Soal bergambar, Tabel Angka, serta tabel dan grafik analisis data dibuat aplikasi dengan kunci pasti.'],
      ['Tanya AI', 'Tutor per soal: penjelasan lain, kenapa jawabanmu salah, trik cepat, dan soal serupa.'],
    ],
  },
  {
    icon: 'bank',
    title: 'Kelola soal',
    items: [
      ['Set Saya dan Bank Soal', 'Semua soal tersimpan, bisa diedit, dibintangi, dan dipakai ulang tanpa AI.'],
      ['Impor dari foto atau PDF', 'Potret halaman soal milikmu, lalu periksa salinannya sebelum disimpan.'],
      ['Unduh PDF dan Word', 'Soal saja, soal dengan kunci, atau lengkap dengan pembahasan, siap dicetak.'],
      ['Bagikan set', 'Lewat berkas, tautan, atau kode QR. Penerima tidak perlu akun.'],
    ],
  },
  {
    icon: 'cards',
    title: 'Materi belajar',
    items: [
      ['Kisi-kisi SKD terbaru', 'Jumlah dan bentuk soal setiap sub-materi TWK, TIU, dan TKP, penguasaanmu, dan latihan 10 soal.'],
      ['Pola Jawaban TWK & TKP', 'Ciri jawaban terbaik, jebakan, dan contoh untuk setiap bentuk soal TWK dan keenam aspek TKP.'],
      ['Kartu Hafalan TWK', 'Pancasila, Pembukaan, pasal UUD 1945 dari naskah resmi MPR, lembaga negara, dan nilai antikorupsi.'],
      ['Kamus Rumus TIU', 'Rumus dan pola setiap topik TIU, dengan contoh soal dan latihan 10 soal.'],
      ['Lab Pola', 'Delapan jenis soal bergambar, termasuk matriks 4, 6, dan 9 kotak, lalu jadikan latihan 10 soal.'],
    ],
  },
  {
    icon: 'user',
    title: 'Rencana dan perangkat',
    items: [
      ['Rencana belajar', 'Hitung mundur ke tanggal ujian, target harian, dan kesiapan dibanding skor target.'],
      ['Kalender dan streak', 'Jadwal simulasi mingguan ke kalender, pengingat harian, dan streak belajar.'],
      ['Satu akun, semua perangkat', 'Data tersimpan di akun, ikut di HP dan laptop, dan tetap jalan offline.'],
      ['Nyaman dipakai', 'Mode gelap, teks besar, dan ujian bisa dikerjakan penuh dengan keyboard.'],
    ],
  },
];

const trust = [
  ['Dihitung ulang', 'Kunci soal TIU hitungan diperiksa ulang oleh aplikasi, bukan hanya oleh AI.'],
  ['Soal gambar buatan aplikasi', 'Soal bergambar, Tabel Angka, dan grafik data dibuat aplikasi; setiap soal dipastikan jawabannya tepat satu.'],
  ['Tidak mudah ditebak', 'Kelima pilihan setara panjang, jadi jawaban bukan selalu yang terpanjang.'],
  ['Jujur soal keraguan', 'Soal yang meragukan ditandai "perlu dicek", bukan disembunyikan.'],
];

const plans = [
  {
    name: 'Trial',
    price: 'Gratis',
    per: '2 hari sejak daftar',
    items: ['Semua fitur terbuka', '2 set Tryout Perdana lengkap dengan pembahasan', 'Buat 1 set soal baru dengan AI'],
  },
  {
    name: 'Langganan 1 bulan',
    price: 'Rp60.000',
    promo: PROMO.monthly,
    per: 'per 30 hari',
    items: ['Semua fitur', '21 set Tryout SKD, termasuk 19 Tryout Premium', 'Buat soal dengan AI tanpa API key', 'Tidak diperpanjang otomatis'],
  },
  {
    name: 'Akses selamanya',
    price: 'Rp99.000',
    promo: PROMO.lifetime,
    per: 'sekali bayar',
    items: ['Semua fitur tanpa batas waktu', '21 set Tryout SKD, termasuk 19 Tryout Premium', 'Buat soal dengan AI tanpa API key', 'Paling hemat'],
    best: true,
  },
];

function Shot({ src, alt, w, h, eager = false }: { src: string; alt: string; w: number; h: number; eager?: boolean }) {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-2xl border-2 border-brand-100 bg-white shadow-[0_24px_60px_rgba(11,27,69,0.18)] dark:border-slate-700">
        <div className="flex items-center gap-1.5 border-b border-brand-100 bg-canvas px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-brand-100 dark:bg-slate-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand-100 dark:bg-slate-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-kuning" />
          <span className="ml-3 truncate text-xs text-slate-500 dark:text-slate-400">skorin.pages.dev</span>
        </div>
        <img src={`${base}landing/${src}`} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} className="block h-auto w-full" />
      </div>
      <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">Contoh tampilan</figcaption>
    </figure>
  );
}

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

export default function Landing({ loginCard }: { loginCard: ReactNode }) {
  const onSale = promoActive();
  return (
    <div className="min-h-screen bg-white text-navy dark:bg-slate-950 dark:text-slate-100">
      <header className="relative overflow-hidden bg-brand-600 text-white">
        <div aria-hidden className="pointer-events-none absolute -top-28 -right-24 h-48 w-48 rounded-full bg-kuning sm:-top-48 sm:-right-24 sm:h-[26rem] sm:w-[26rem]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full border-[48px] border-white/10" />
        <nav className={`${wrap} relative flex items-center justify-between gap-4 py-5`} aria-label="Halaman depan">
          <img src={`${base}logo-skorin-putih.svg`} alt="SKORIN" width={257} height={56} className="h-8 w-auto sm:h-9" />
          <div className="flex items-center gap-1 rounded-full text-sm font-bold sm:bg-brand-700 sm:p-1 sm:shadow-lg sm:shadow-navy/20">
            <a href="#fitur" className="hidden rounded-full px-3 py-2 hover:bg-white/10 sm:inline">
              Fitur
            </a>
            <a href="#harga" className="hidden rounded-full px-3 py-2 hover:bg-white/10 sm:inline">
              Harga
            </a>
            <a href={`${base}harga.html#contoh`} className="hidden rounded-full px-3 py-2 hover:bg-white/10 md:inline">
              Contoh soal
            </a>
            <a href="#masuk" className="rounded-full bg-white px-4 py-2 text-brand-700">
              Masuk
            </a>
          </div>
        </nav>

        <div className={`${wrap} relative grid gap-10 pt-6 pb-28 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center lg:pt-10 lg:pb-36`}>
          <div>
            <h1 className="text-[2.4rem] leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">
              Latihan SKD yang terukur, dari soal sampai skor.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-50">
              Buat soal CPNS, sekolah kedinasan, dan PPPK dengan AI. Kerjakan di simulasi CAT, lalu lihat kunci, pembahasan, dan laporan skor per sub-tes.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Cakupan">
              {['TWK', 'TIU', 'TKP', 'Kedinasan', 'PPPK'].map((t) => (
                <li key={t} className="rounded-full border-2 border-brand-500 bg-brand-700 px-4 py-1.5 text-sm font-bold">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#masuk" className="rounded-full bg-kuning px-6 py-3 font-extrabold text-navy hover:brightness-95">
                Coba gratis 2 hari
              </a>
              <a href="#harga" className="rounded-full border-2 border-white/60 px-6 py-3 font-bold hover:bg-white/10">
                Lihat harga
              </a>
            </div>
            <p className="mt-4 text-sm text-brand-100">Trial berisi 2 set SKD lengkap (110 soal per set) dan semua fitur.</p>
          </div>
          <div id="masuk" className="scroll-mt-6 text-navy dark:text-slate-100">
            {loginCard}
          </div>
        </div>
      </header>

      <section className={`${wrap} relative -mt-20 lg:-mt-28`} aria-label="Tampilan aplikasi">
        <Shot src="simulasi-cat.jpg" alt="Simulasi CAT SKORIN: soal TIU silogisme, pilihan A sampai E, timer, dan grid nomor soal" w={1920} h={1035} eager />
      </section>

      <section className={`${wrap} py-16 sm:py-20`} aria-label="Cara kerja">
        <h2 className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">Tiga langkah, satu web.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-3xl border-2 border-brand-100 bg-canvas p-6 dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-[6px] border-brand-600 dark:border-brand-300" aria-hidden>
                <span className="h-3 w-3 rounded-full bg-kuning" />
              </span>
              <h3 className="mt-4 text-lg font-extrabold">
                <span className="sr-only">Langkah {s.n}: </span>
                {s.title}
              </h3>
              <p className="mt-2 text-slate-600 dark:text-slate-300">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="fitur" className="scroll-mt-6 bg-canvas py-16 sm:py-20 dark:bg-slate-900" aria-labelledby="semua-fitur">
        <div className={wrap}>
          <h2 id="semua-fitur" className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
            Semua yang kamu dapatkan.
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
            Satu akun membuka semua fitur ini, dari membuat soal sampai mengukur kesiapan. Trial 2 hari juga membuka semuanya.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featureGroups.map((g) => (
              <section key={g.title} className="rounded-3xl border-2 border-brand-100 bg-white p-6 dark:border-slate-800 dark:bg-slate-950" aria-label={g.title}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white" aria-hidden>
                    <Icon name={g.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-extrabold">{g.title}</h3>
                </div>
                <ul className="mt-5 space-y-4">
                  {g.items.map(([t, d]) => (
                    <li key={t} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-2 w-2 flex-none rounded-full bg-kuning" />
                      <div>
                        <h4 className="font-bold">{t}</h4>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="fitur-skor">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center`}>
          <div>
            <h2 id="fitur-skor" className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
              Bukan cuma skor, tapi arah belajar berikutnya.
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {reportPoints.map(([t, d]) => (
                <li key={t}>
                  <h3 className="font-extrabold">{t}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{d}</p>
                </li>
              ))}
            </ul>
          </div>
          <Shot
            src="laporan-skor.jpg"
            alt="Laporan Skor SKORIN: skor total, skor TWK, TIU, TKP dibanding ambang batas, saran latihan, topik lemah, dan analisis waktu"
            w={1920}
            h={1200}
          />
        </div>
      </section>

      <section className="bg-canvas py-16 sm:py-20 dark:bg-slate-900" aria-labelledby="kunci">
        <div className={wrap}>
          <h2 id="kunci" className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
            Kunci jawaban yang bisa dipercaya.
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Soal buatan AI sering salah kunci. Karena itu SKORIN tidak menyerahkan kunci sepenuhnya kepada AI.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map(([t, d]) => (
              <li key={t} className="rounded-3xl border-2 border-brand-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                <span className="inline-block rounded-full bg-kuning px-3 py-1 text-xs font-extrabold text-navy">{t}</span>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="harga" className="scroll-mt-6 py-16 sm:py-20" aria-labelledby="harga-judul">
        <div className={wrap}>
          <h2 id="harga-judul" className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
            Mulai gratis, lanjut sesuai kebutuhan.
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">Bayar lewat Lynk.id dengan QRIS, e-wallet, atau transfer bank. Paket aktif otomatis setelah pembayaran masuk.</p>
          {onSale && <p className="mt-4 inline-block rounded-2xl bg-kuning px-4 py-2 text-sm font-bold text-navy">{PROMO.label}</p>}
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <li
                key={p.name}
                className={`flex flex-col rounded-3xl border-2 bg-white p-6 dark:bg-slate-950 ${p.best ? 'border-brand-600 dark:border-brand-300' : 'border-brand-100 dark:border-slate-800'}`}
              >
                <span
                  className={`self-start rounded-full px-3 py-1 text-xs font-extrabold ${p.best ? 'bg-kuning text-navy' : 'bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-100'}`}
                >
                  {p.name}
                </span>
                <p className="mt-4 text-4xl font-extrabold tracking-tight whitespace-nowrap">
                  {onSale && p.promo ? (
                    <>
                      {p.promo} <s className="text-lg font-semibold tracking-normal text-slate-500 dark:text-slate-400">{p.price}</s>
                    </>
                  ) : (
                    p.price
                  )}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{p.per}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {p.items.map((i) => (
                    <li key={i} className="flex gap-2">
                      <span aria-hidden className="mt-1.5 h-2 w-2 flex-none rounded-full bg-brand-600 dark:bg-brand-300" />
                      {i}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Lihat rincian paket dan contoh soal di halaman{' '}
            <a className="underline" href={`${base}harga.html`}>
              Paket dan Harga
            </a>
            .
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-600 py-16 text-white sm:py-20" aria-labelledby="ajakan">
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-32 h-72 w-72 rounded-full bg-kuning" />
        <div className={`${wrap} relative`}>
          <h2 id="ajakan" className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
            Satu web, semua latihan.
          </h2>
          <p className="mt-3 max-w-xl text-brand-50">Daftar dengan Google atau email, dan dua set SKD lengkap langsung siap dikerjakan.</p>
          <a href="#masuk" className="mt-6 inline-block rounded-full bg-kuning px-6 py-3 font-extrabold text-navy hover:brightness-95">
            Coba gratis 2 hari
          </a>
        </div>
      </section>

      <footer className={`${wrap} flex flex-col gap-3 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400`}>
        <p className="m-0">SKORIN adalah aplikasi latihan, bukan produk resmi BKN, dan tidak memuat soal asli atau bocoran ujian.</p>
        <p className="m-0 flex flex-wrap gap-4">
          <a className="underline" href={`${base}harga.html`}>
            Paket dan Harga
          </a>
          <a className="underline" href={`${base}syarat.html`}>
            Syarat
          </a>
          <a className="underline" href={`${base}privasi.html`}>
            Privasi
          </a>
        </p>
      </footer>
    </div>
  );
}
