import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/context';
import { inTrial, planLabel, rupiah, type PlanOffer } from '../auth/plan';
import { fetchPlans } from '../auth/offers';
import { importStarterBundles } from '../auth/starter';
import { PageHeader } from '../components/ui';
import { callFunction, getSupabase } from '../lib/supabase';
import { fmtAgo } from '../domain/backupReminder';
import { isWeakPasswordError, PASSWORD_RULE, passwordProblem } from '../auth/password';
import { getSyncStatus, subscribeSyncStatus, syncNow, type SyncStatus } from '../sync/cloudSync';

interface Payment {
  id: string;
  plan: string;
  amount: number;
  status: string;
  created_at: string;
  paid_at: string | null;
  mayar_link: string | null;
}

/** For the payment history while the plans are not on sale (row-level security then hides them). */
const PLAN_NAMES: Record<string, string> = { monthly: 'Langganan 1 bulan', lifetime: 'Akses selamanya' };

const STATUS: Record<string, string> = { pending: 'Menunggu pembayaran', paid: 'Lunas', expired: 'Kedaluwarsa', failed: 'Gagal' };

async function loadAccount(): Promise<{ plans: PlanOffer[] | null; payments: Payment[]; usage: number | null }> {
  const supabase = await getSupabase();
  if (!supabase) return { plans: [], payments: [], usage: null };
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [p, pay, use] = await Promise.all([
    // null: the plans could not be read (offline); [] means sales are closed for now.
    fetchPlans().catch(() => null),
    supabase.from('payments').select('id, plan, amount, status, created_at, paid_at, mayar_link').order('created_at', { ascending: false }).limit(10),
    supabase.from('ai_usage').select('output_tokens').gte('at', monthStart.toISOString()),
  ]);
  return {
    plans: p,
    payments: (pay.data as Payment[] | null) ?? [],
    usage: ((use.data as { output_tokens: number }[] | null) ?? []).reduce((n, r) => n + r.output_tokens, 0),
  };
}

/** Ask the server to check this account's open payments with Mayar. */
const checkPayments = () => callFunction<{ activated: number }>('billing', { action: 'verify' }).catch((e: unknown) => (e instanceof Error ? e : new Error(String(e))));

/** Where Mayar sends the buyer back after paying: this page, which then checks the payment. */
const returnUrl = () => `${location.origin}${location.pathname}#/akun`;

export default function Account() {
  const { session, profile, paid, access, refreshProfile, signOut } = useAuth();
  const trial = inTrial(profile);
  const [params, setParams] = useSearchParams();
  // undefined: loading; null: could not be read; []: none on sale yet.
  const [plans, setPlans] = useState<PlanOffer[] | null | undefined>(undefined);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [usage, setUsage] = useState<number | null>(null);
  const [mobile, setMobile] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let live = true;
    void loadAccount().then((d) => {
      if (!live) return;
      setPlans(d.plans);
      setPayments(d.payments);
      setUsage(d.usage);
    });
    return () => {
      live = false;
    };
  }, [version]);

  const showResult = useCallback(
    (r: { activated: number } | Error, quiet: boolean) => {
      setBusy(null);
      if (r instanceof Error) {
        if (!quiet) setMsg({ tone: 'err', text: r.message });
        return;
      }
      reload();
      void refreshProfile().then((p) => {
        if (r.activated) {
          setMsg({ tone: 'ok', text: `Pembayaran diterima. ${planLabel(p)}. Terima kasih!` });
          void importStarterBundles();
        } else if (!quiet) setMsg({ tone: 'err', text: 'Belum ada pembayaran baru yang lunas. Bila Anda baru saja membayar, tunggu sebentar lalu cek lagi.' });
      });
    },
    [refreshProfile],
  );

  // Back from Mayar (…#/akun?payment=…): check right away, quietly.
  const returned = params.get('payment');
  useEffect(() => {
    if (!returned) return;
    void checkPayments().then((r) => {
      setParams({}, { replace: true });
      showResult(r, true);
    });
  }, [returned, showResult, setParams]);

  async function buy(planId: string) {
    setMsg(null);
    setBusy(planId);
    try {
      const { link } = await callFunction<{ link: string }>('billing', { action: 'checkout', plan: planId, mobile, returnUrl: returnUrl() });
      window.location.assign(link);
    } catch (e) {
      setMsg({ tone: 'err', text: (e as Error).message });
      setBusy(null);
    }
  }

  const lifetime = profile?.plan === 'lifetime';
  const pending = payments.some((p) => p.status === 'pending');

  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title="Akun" description={session?.user.email} />

      {msg && (
        <p role={msg.tone === 'err' ? 'alert' : 'status'} className={`card text-sm ${msg.tone === 'ok' ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
          {msg.text}
        </p>
      )}

      <section className="card space-y-2">
        <h2>Status akses</h2>
        <p className="text-lg font-semibold">{planLabel(profile)}</p>
        {paid ? (
          <p className="muted text-sm">
            Anda bisa membuat set baru dan memakai semua fitur AI tanpa API key.
            {usage !== null && ` Pemakaian AI bulan ini: ${Math.round(usage / 1000).toLocaleString('id-ID')} ribu token (sekitar ${Math.round(usage / 50_000)} set SKD lengkap).`}
          </p>
        ) : trial ? (
          <p className="muted text-sm">
            Selama trial Anda bisa memakai semua fitur, termasuk 2 set SKD lengkap dan{' '}
            {profile?.trial_set_id ? 'satu set baru buatan AI (sudah Anda buat).' : 'membuat 1 set soal baru dengan AI.'} Setelah trial berakhir, semua fitur terkunci sampai Anda
            berlangganan atau membeli akses selamanya.
          </p>
        ) : (
          <p className="muted text-sm">Semua fitur terkunci. Pilih salah satu paket untuk kembali memakai aplikasi.</p>
        )}
      </section>

      {!lifetime && plans?.length === 0 && (
        <section className="card space-y-2">
          <h2>Langganan segera dibuka</h2>
          <p className="muted text-sm">
            Pembelian langganan bulanan dan akses selamanya sedang kami siapkan dan akan dibuka dalam waktu dekat.
            {access && ' Sementara itu, akun Anda tetap bisa mengerjakan set yang sudah ada sebagai simulasi CAT atau latihan.'}
          </p>
        </section>
      )}

      {!lifetime && plans?.length !== 0 && (
        <section className="card space-y-4">
          <h2>{paid ? 'Perpanjang atau tingkatkan' : 'Pilih paket'}</h2>
          <div>
            <label className="label" htmlFor="acc-mobile">
              Nomor HP (untuk pembayaran)
            </label>
            <input id="acc-mobile" className="input max-w-xs" inputMode="tel" placeholder="081234567890" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            <p className="muted mt-1 text-xs">Diminta oleh Mayar untuk bukti pembayaran. Bayar dengan QRIS, transfer bank (VA), e-wallet, atau kartu.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {plans?.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="font-semibold">{p.name}</div>
                <div className="my-1 text-2xl font-bold">{rupiah(p.price)}</div>
                <p className="muted mb-3 text-xs">
                  {p.days
                    ? `Akses penuh ${p.days} hari. Bayar lagi kapan saja untuk menambah ${p.days} hari.`
                    : 'Sekali bayar, akses penuh selamanya dengan batas pemakaian AI yang wajar per bulan.'}
                </p>
                <button className="btn btn-primary w-full justify-center" disabled={!!busy || !mobile.trim()} onClick={() => buy(p.id)}>
                  {busy === p.id ? 'Membuka pembayaran…' : 'Bayar'}
                </button>
              </div>
            ))}
            {plans === undefined && <p className="muted text-sm">Memuat paket…</p>}
            {plans === null && <p className="muted text-sm">Paket belum bisa dimuat. Periksa koneksi internet, lalu buka halaman ini lagi.</p>}
          </div>
        </section>
      )}

      {payments.length > 0 && (
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Riwayat pembayaran</h2>
            {pending && (
              <button
                className="btn btn-sm"
                disabled={!!busy}
                onClick={() => {
                  setBusy('verify');
                  void checkPayments().then((r) => showResult(r, false));
                }}
              >
                {busy === 'verify' ? 'Memeriksa…' : 'Saya sudah bayar, cek sekarang'}
              </button>
            )}
          </div>
          <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  {plans?.find((x) => x.id === p.plan)?.name ?? PLAN_NAMES[p.plan] ?? p.plan} · {rupiah(p.amount)}
                  <span className="muted block text-xs">{new Date(p.created_at).toLocaleString('id-ID')}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={p.status === 'paid' ? 'text-green-700 dark:text-green-300' : 'muted'}>{STATUS[p.status] ?? p.status}</span>
                  {p.status === 'pending' && p.mayar_link && (
                    <a className="btn btn-sm" href={p.mayar_link}>
                      Lanjut bayar
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <PasswordCard highlight={params.get('sandi') === 'baru'} />

      <DataCard access={access} />

      <section className="card flex flex-wrap items-center justify-between gap-3">
        <p className="muted text-sm">Data Anda tetap tersimpan di akun setelah keluar, dan muncul lagi saat Anda masuk.</p>
        <button className="btn" onClick={() => void signOut()}>
          Keluar
        </button>
      </section>
    </div>
  );
}

function syncLine(s: SyncStatus, now: number): string {
  const waiting = s.pending ? ` ${s.pending} perubahan menunggu dikirim.` : '';
  switch (s.state) {
    case 'syncing':
      return 'Menyinkronkan…';
    case 'synced':
      return `Tersinkron${s.lastSyncAt ? ` ${fmtAgo(s.lastSyncAt, now)}` : ''}.${waiting}`;
    case 'offline':
      return `Sedang offline. Perubahan disimpan di perangkat ini dan dikirim saat tersambung lagi.${waiting}`;
    case 'error':
      return `Belum bisa menyinkronkan; dicoba lagi otomatis.${waiting}${s.error ? ` (${s.error})` : ''}`;
    default:
      return 'Sinkronisasi belum berjalan.';
  }
}

/** Where the learner's data lives: in the account, synced to every device they sign in on. */
function DataCard({ access }: { access: boolean }) {
  const status = useSyncExternalStore(subscribeSyncStatus, getSyncStatus);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="card space-y-2">
      <h2>Data di akun</h2>
      <p className="muted text-sm">
        Set soal, bank soal, riwayat ujian dan latihan, Buku Kesalahan, Kartu Hafalan, rencana belajar, dan pengaturan tersimpan otomatis di akun ini. Masuk dengan akun yang sama
        di HP, laptop, atau browser lain, dan semuanya langsung ada. Tetap bisa dipakai offline; perubahan dikirim begitu tersambung lagi.
        {!access && ' Data tidak dihapus walau akses berakhir, dan bisa dipakai lagi setelah akses aktif.'}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" role="status">
          {syncLine(status, Math.max(now, status.lastSyncAt ?? 0))}
        </p>
        <button
          className="btn btn-sm"
          disabled={busy || status.state === 'off' || status.state === 'syncing'}
          onClick={async () => {
            setBusy(true);
            await syncNow().catch(() => undefined);
            setBusy(false);
          }}
        >
          Sinkronkan sekarang
        </button>
      </div>
    </section>
  );
}

function PasswordCard({ highlight }: { highlight: boolean }) {
  const [password, setPassword] = useState('');
  const [state, setState] = useState<string | null>(null);
  async function save(e: FormEvent) {
    e.preventDefault();
    const supabase = await getSupabase();
    if (!supabase) return;
    const problem = passwordProblem(password);
    if (problem) return setState(problem);
    const { error } = await supabase.auth.updateUser({ password });
    setState(error ? (isWeakPasswordError(error.message) ? `Kata sandi terlalu lemah. ${PASSWORD_RULE}` : error.message) : 'Kata sandi baru tersimpan.');
    if (!error) setPassword('');
  }
  return (
    <section className={`card space-y-2 ${highlight ? 'ring-2 ring-brand-500' : ''}`}>
      <h2>{highlight ? 'Buat kata sandi baru' : 'Kata sandi'}</h2>
      <form className="flex flex-wrap items-end gap-2" onSubmit={save}>
        <div>
          <label className="label" htmlFor="acc-pass">
            Kata sandi baru
          </label>
          <input
            id="acc-pass"
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            aria-describedby="acc-pass-rule"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn">Simpan</button>
      </form>
      {state && (
        <p role="status" className="text-sm">
          {state}
        </p>
      )}
      <p id="acc-pass-rule" className="muted text-xs">
        {PASSWORD_RULE}
      </p>
      <p className="muted text-xs">Akun yang masuk dengan Google juga bisa menambahkan kata sandi di sini, lalu masuk dengan email.</p>
    </section>
  );
}
