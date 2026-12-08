import { TopStripSlot } from './topStripSlot';
import { useEffect, useState, Suspense } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { NavLink, Outlet, useMatch } from 'react-router-dom';
import { Icon, type IconName } from './icons';
import { useUpdateWaiting } from '../lib/pwa';
import { useStudyReminder } from '../lib/reminder';
import { db, useSettings } from '../db';
import { isQuotaError, QUOTA_MESSAGE } from '../engine/storage';
import { dueQueue } from '../engine/srs';
import { SAAS } from '../lib/supabase';
import { Logo } from './Logo';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  end?: boolean;
  /** Shows today's review count next to the label. */
  due?: boolean;
  /** Shows how many sets or questions there are, quietly, next to the label. */
  count?: 'sets' | 'questions';
}

// Grouped by what the learner is doing: daily study first, rarely used settings last.
const NAV: { group?: string; items: NavItem[] }[] = [
  { items: [{ to: '/', label: 'Beranda', icon: 'home', end: true }] },
  {
    group: 'Belajar',
    items: [
      { to: '/simulation', label: 'Latihan Ujian', icon: 'exam' },
      { to: '/review', label: 'Buku Kesalahan', icon: 'notebook', due: true },
      { to: '/progress', label: 'Progres Belajar', icon: 'chart' },
    ],
  },
  {
    group: 'Soal',
    items: [
      { to: '/new', label: 'Buat Soal', icon: 'plus' },
      { to: '/sets', label: 'Set Saya', icon: 'folder', count: 'sets' },
      { to: '/bank', label: 'Bank Soal', icon: 'bank', count: 'questions' },
    ],
  },
  {
    group: 'Materi',
    items: [
      { to: '/kisi', label: 'Kisi-kisi SKD', icon: 'list' },
      { to: '/kartu', label: 'Kartu Hafalan TWK', icon: 'cards' },
      { to: '/kamus', label: 'Kamus Rumus TIU', icon: 'formula' },
      { to: '/lab', label: 'Lab Pola', icon: 'shapes' },
    ],
  },
  {
    group: 'Sistem',
    items: [
      SAAS ? { to: '/akun', label: 'Akun', icon: 'user' } : { to: '/keys', label: 'API Key', icon: 'key' },
      { to: '/settings', label: 'Pengaturan', icon: 'settings' },
      { to: '/help', label: 'Bantuan', icon: 'help' },
    ],
  },
];

// Phones: the four places a learner goes daily, in reach of the thumb; "Menu" opens the rest.
const QUICK: NavItem[] = [
  { to: '/', label: 'Beranda', icon: 'home', end: true },
  { to: '/simulation', label: 'Latihan', icon: 'exam' },
  { to: '/review', label: 'Kesalahan', icon: 'notebook', due: true },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  /** Where TopStrip notices go: the top of the content column, above the page. */
  const [stripSlot, setStripSlot] = useState<HTMLElement | null>(null);
  const home = !!useMatch('/');
  const [today] = useState(() => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }));
  const updateWaiting = useUpdateWaiting();
  const settings = useSettings();
  useStudyReminder(!!settings.studyPlan?.reminder?.enabled);
  const due = useLiveQuery(async () => dueQueue(await db.reviews.toArray(), Date.now(), settings.reviewDailyLimit).length, [settings.reviewDailyLimit]) ?? 0;
  const counts = useLiveQuery(async () => ({ sets: await db.sets.count(), questions: await db.questions.count() }), []);
  // A write that failed because storage is full, anywhere in the app: say so instead of failing silently.
  const [storageFull, setStorageFull] = useState(false);
  useEffect(() => {
    const onRejection = (e: PromiseRejectionEvent) => isQuotaError(e.reason) && setStorageFull(true);
    window.addEventListener('unhandledrejection', onRejection);
    return () => window.removeEventListener('unhandledrejection', onRejection);
  }, []);
  return (
    <div className="min-h-screen md:flex">
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
        <Brand />
        {home && <span className="text-sm text-slate-600 dark:text-slate-400">{today}</span>}
      </header>
      {/* Phones: the menu opens as a sheet above the bottom bar. Tablets and small laptops: icons
          only. From 1280 px: icons and labels. */}
      <aside
        id="menu-utama"
        className={`no-print border-r border-slate-200 bg-white max-md:fixed max-md:inset-x-0 max-md:top-[57px] max-md:bottom-16 max-md:z-30 max-md:overflow-y-auto max-md:border-r-0 md:sticky md:top-0 md:flex md:h-screen md:w-16 md:shrink-0 md:flex-col xl:w-60 dark:border-slate-800 dark:bg-slate-900 ${open ? 'flex flex-col' : 'hidden'}`}
      >
        <div className="hidden px-4 pt-6 pb-4 md:block md:max-xl:px-3">
          <Brand compact />
        </div>
        <nav className="flex flex-col gap-0.5 p-2 md:overflow-y-auto md:px-3 md:max-xl:px-2" aria-label="Menu utama">
          {NAV.map(({ group, items }, gi) => (
            <div key={gi} className="flex flex-col gap-0.5">
              {group && (
                <>
                  <div className="mt-4 mb-1 px-3 text-xs font-bold text-slate-500 md:max-xl:hidden dark:text-slate-400">{group}</div>
                  <div aria-hidden className="mx-2 my-2 hidden h-px bg-slate-200 md:max-xl:block dark:bg-slate-800" />
                </>
              )}
              {items.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  title={n.label}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm md:max-xl:justify-center md:max-xl:px-0 ${isActive ? 'bg-canvas font-bold text-navy before:absolute before:inset-y-1.5 before:-left-2 before:w-[3px] before:rounded-r before:bg-brand-600 md:before:-left-3 md:max-xl:before:-left-2 dark:bg-slate-800 dark:text-slate-50 dark:before:bg-brand-300' : 'font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`
                  }
                >
                  <Icon name={n.icon} />
                  <span className="md:max-xl:sr-only">{n.label}</span>
                  {n.due && due > 0 && <DueBadge due={due} />}
                  {n.count && counts && counts[n.count] > 0 && (
                    <span className="ml-auto text-xs font-semibold text-slate-500 tabular-nums md:max-xl:hidden dark:text-slate-400">
                      {counts[n.count]}
                      <span className="sr-only">{n.count === 'sets' ? ' set' : ' soal'}</span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="mt-auto px-5 py-3 text-[11px] text-slate-500 md:max-xl:hidden dark:text-slate-400" title={__BUILD_TIME__}>
          Versi {__APP_VERSION__}, {new Date(__BUILD_TIME__).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </aside>
      <nav
        aria-label="Navigasi cepat"
        className="no-print fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-4 border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-900"
      >
        {QUICK.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${isActive && !open ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300'}`
            }
          >
            <Icon name={n.icon} className="h-[22px] w-[22px]" />
            {n.label}
            {n.due && due > 0 && (
              <span className="absolute top-1.5 left-[calc(50%+4px)] rounded-full bg-kuning px-1 text-[10px] leading-4 font-extrabold text-navy tabular-nums">
                <span aria-hidden>{due > 99 ? '99+' : due}</span>
                <span className="sr-only">, {due} soal untuk diulang hari ini</span>
              </span>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="menu-utama"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${open ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300'}`}
        >
          <Icon name="menu" className="h-[22px] w-[22px]" />
          Lainnya
        </button>
      </nav>
      <main className="min-w-0 flex-1 max-md:pb-16">
        {storageFull && (
          <div role="alert" className="no-print flex items-center gap-3 border-b border-red-400 bg-red-50 px-4 py-2 text-xs text-red-800 dark:bg-red-950 dark:text-red-200">
            <span className="flex-1">{QUOTA_MESSAGE}</span>
            <button className="btn btn-sm" onClick={() => setStorageFull(false)}>
              Tutup
            </button>
          </div>
        )}
        {updateWaiting && (
          <div className="no-print flex items-center gap-3 border-b border-brand-500 bg-brand-50 px-4 py-2 text-xs text-brand-700 dark:bg-slate-800 dark:text-brand-100">
            <span className="flex-1">Versi baru aplikasi sudah tersedia. Muat ulang setelah proses yang sedang berjalan selesai.</span>
            <button className="btn btn-sm" onClick={() => location.reload()}>
              Muat ulang
            </button>
          </div>
        )}
        <div ref={setStripSlot} />
        <div className="mx-auto max-w-[1280px] p-4 md:px-8 md:py-7 xl:px-10">
          {/* Pages load on first visit; the menu stays put meanwhile. */}
          <TopStripSlot.Provider value={stripSlot}>
            <Suspense fallback={null}>
              <Outlet />
            </Suspense>
          </TopStripSlot.Provider>
        </div>
      </main>
    </div>
  );
}

/** The SKORIN logo; on the icon-only rail (tablets, small laptops) just the square mark. */
function Brand({ compact }: { compact?: boolean }) {
  return (
    <div className="flex md:max-xl:justify-center">
      {compact && <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="SKORIN" className="hidden h-9 w-9 md:max-xl:block" />}
      <div className={compact ? 'px-2 md:max-xl:hidden' : ''}>
        <Logo className="h-6 xl:h-7" />
      </div>
    </div>
  );
}

/** Today's review count: a yellow badge, on the icon's corner on the icon-only rail. */
function DueBadge({ due }: { due: number }) {
  return (
    <span className="ml-auto rounded-full bg-kuning px-1.5 text-[11px] leading-[18px] font-extrabold text-navy tabular-nums md:max-xl:absolute md:max-xl:top-0.5 md:max-xl:left-[calc(50%+5px)] md:max-xl:ml-0 md:max-xl:min-w-4 md:max-xl:px-1 md:max-xl:text-center md:max-xl:text-[10px] md:max-xl:leading-4 md:max-xl:ring-2 md:max-xl:ring-white dark:md:max-xl:ring-slate-900">
      <span aria-hidden>{due > 99 ? '99+' : due}</span>
      <span className="sr-only">{due} soal untuk diulang hari ini</span>
    </span>
  );
}
