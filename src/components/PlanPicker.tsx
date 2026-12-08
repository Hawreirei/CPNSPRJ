import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../auth/context';
import { claimOrders } from '../auth/offers';
import { planLabel, rupiah, type PlanOffer, type Profile } from '../auth/plan';
import { importStarterBundles } from '../auth/starter';
import { Modal } from './ui';

const PERKS = [
  'Membuat set soal baru tanpa batas jumlah set, tanpa API key',
  'Simulasi CAT, latihan, Tanya AI, Serupa+, dan impor soal dari foto/PDF',
  'Paket soal tambahan khusus pelanggan dan fitur baru',
];

/** "Rp149rb" for a card; whole thousands only. */
const short = (n: number) => (n % 1000 === 0 ? `Rp${(n / 1000).toLocaleString('id-ID')}rb` : rupiah(n));

/** The plans on sale as cards; picking one opens the payment dialog. */
export function PlanCards({ plans, onPick }: { plans: PlanOffer[]; onPick: (p: PlanOffer) => void }) {
  // Lifetime first: it is the one most worth showing.
  const ordered = [...plans].sort((a, b) => Number(!!a.days) - Number(!!b.days));
  return (
    <div className="space-y-3">
      {ordered.map((p) => {
        const best = !p.days;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p)}
            className={`relative block w-full rounded-xl border-2 p-4 text-left transition hover:shadow-md ${best ? 'border-brand-500 bg-brand-50/60 dark:bg-slate-800/70' : 'border-slate-200 dark:border-slate-700'}`}
          >
            {best && (
              <span className="absolute -top-3 left-4 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white dark:bg-white dark:text-slate-900">
                PALING HEMAT
              </span>
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-base font-bold">{p.name}</span>
              <span className="flex items-baseline gap-2">
                {p.list_price && p.list_price > p.price && <s className="muted text-sm">{short(p.list_price)}</s>}
                <span className="text-2xl font-extrabold">{short(p.price)}</span>
                {p.days && <span className="muted text-sm">/{p.days === 30 ? 'bulan' : `${p.days} hari`}</span>}
              </span>
            </div>
            <p className="muted mb-2 text-xs">
              {p.days ? 'Akses penuh selama langganan aktif. Bayar lagi kapan saja untuk menambah masa aktif.' : 'Sekali bayar, akses penuh selamanya.'}
            </p>
            <ul className="space-y-0.5 text-sm">
              {PERKS.map((t) => (
                <li key={t} className="flex gap-2">
                  <span aria-hidden className="text-green-600">
                    ✓
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  );
}

/** How long the dialog keeps looking for the payment after Lynk.id was opened. */
const WATCH_MS = 15 * 60_000;

/**
 * Pay one plan on Lynk.id. Lynk.id tells the server when the order is paid and the plan goes to the
 * account with the buyer's email; this dialog watches the account meanwhile and says so when it is active.
 */
export function PayDialog({ plan, onClose }: { plan: PlanOffer | null; onClose: () => void }) {
  return (
    <Modal open={!!plan} onClose={onClose} title={plan ? `${plan.name} ${short(plan.price)}` : ''}>
      {plan && <PayBody key={plan.id} plan={plan} onClose={onClose} />}
    </Modal>
  );
}

const planKey = (p: Profile | null) => `${p?.plan}|${p?.plan_expires_at}`;

function PayBody({ plan, onClose }: { plan: PlanOffer; onClose: () => void }) {
  const { session, profile, refreshProfile } = useAuth();
  const email = session?.user.email ?? '';
  // The plan as it was when the dialog opened: a change means the payment arrived.
  const [before] = useState(() => planKey(profile));
  const [watching, setWatching] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [other, setOther] = useState(false);
  const [ref, setRef] = useState('');
  const [otherEmail, setOtherEmail] = useState('');

  async function check(quiet: boolean, order?: { ref: string; email: string }) {
    if (!quiet) {
      setBusy(true);
      setNote(null);
    }
    try {
      await claimOrders(order);
      const p = await refreshProfile();
      if (planKey(p) !== before) {
        setDone(planLabel(p));
        setWatching(false);
        void importStarterBundles();
      } else if (!quiet) setNote({ tone: 'err', text: 'Pembayaran belum masuk. Bila Anda baru saja membayar, tunggu 1-2 menit lalu cek lagi.' });
    } catch (e) {
      if (!quiet) setNote({ tone: 'err', text: (e as Error).message });
    } finally {
      if (!quiet) setBusy(false);
    }
  }
  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  });

  // After Lynk.id is opened, look every few seconds until the plan is active (or for 15 minutes).
  useEffect(() => {
    if (!watching) return;
    const end = Date.now() + WATCH_MS;
    const t = setInterval(() => {
      if (Date.now() > end) setWatching(false);
      else if (!document.hidden) void checkRef.current(true);
    }, 6000);
    return () => clearInterval(t);
  }, [watching]);

  function claimOther(e: FormEvent) {
    e.preventDefault();
    void check(false, { ref: ref.trim(), email: otherEmail.trim() });
  }

  return done ? (
    <div className="space-y-4 text-center">
      <p className="text-4xl" aria-hidden>
        🎉
      </p>
      <p role="status" className="text-lg font-bold">
        Pembayaran diterima
      </p>
      <p className="text-sm">{done}. Terima kasih sudah berlangganan!</p>
      <button className="btn btn-primary w-full justify-center" onClick={onClose}>
        Mulai belajar
      </button>
    </div>
  ) : (
    <div className="space-y-4">
      <p className="-mt-2 text-sm font-semibold text-brand-700 dark:text-brand-300">{plan.days ? 'Langganan per bulan' : 'Sekali bayar, akses selamanya'}</p>
      <div className="flex items-center justify-between rounded-xl border-2 border-brand-500 px-4 py-3">
        <span className="muted text-sm">Total bayar</span>
        <span className="flex items-baseline gap-2">
          {plan.list_price && plan.list_price > plan.price && <s className="muted text-sm">{rupiah(plan.list_price)}</s>}
          <span className="text-2xl font-extrabold">{rupiah(plan.price)}</span>
        </span>
      </div>

      <div className="space-y-3 rounded-xl border-2 border-green-500 p-4">
        <a
          className="btn btn-primary w-full justify-center py-3 text-base"
          href={plan.lynk_url ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            setNote(null);
            setWatching(true);
          }}
        >
          Bayar otomatis via Lynk.id ↗
        </a>
        <p className="text-sm">
          QRIS, e-wallet, atau transfer bank. Saat checkout, isi email <b className="break-all">{email}</b> supaya paket Anda langsung aktif tanpa konfirmasi.
        </p>
        {watching && (
          <p role="status" className="text-sm text-green-700 dark:text-green-300">
            Menunggu pembayaran… Halaman ini otomatis berubah begitu pembayaran masuk.
          </p>
        )}
        <button className="btn w-full justify-center" disabled={busy} onClick={() => void check(false)}>
          {busy ? 'Memeriksa…' : 'Saya sudah bayar, cek status'}
        </button>
        {note && (
          <p role={note.tone === 'err' ? 'alert' : 'status'} className={`text-sm ${note.tone === 'err' ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}>
            {note.text}
          </p>
        )}

        <div className="border-t border-dashed border-slate-300 pt-3 dark:border-slate-700">
          <button type="button" className="w-full text-center text-sm font-semibold" aria-expanded={other} onClick={() => setOther((v) => !v)}>
            Sudah bayar di Lynk.id pakai email lain? {other ? '▴' : '▾'}
          </button>
          {other && (
            <form className="mt-3 space-y-2" onSubmit={claimOther}>
              <p className="muted text-xs">Isi nomor pesanan (Ref ID) dari email bukti pembayaran Lynk.id dan email yang Anda pakai saat membayar.</p>
              <input className="input" required placeholder="Nomor pesanan, mis. LYNK-…" value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Nomor pesanan" />
              <input
                className="input"
                required
                type="email"
                placeholder="Email saat membayar"
                value={otherEmail}
                onChange={(e) => setOtherEmail(e.target.value)}
                aria-label="Email saat membayar"
              />
              <button className="btn w-full justify-center" disabled={busy}>
                Aktifkan pembayaran ini
              </button>
            </form>
          )}
        </div>
      </div>
      <button type="button" className="muted w-full text-center text-sm" onClick={onClose}>
        ← Lihat pilihan lain
      </button>
    </div>
  );
}
