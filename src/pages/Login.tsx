import { useEffect, useState, type FormEvent } from 'react';
import Landing from './Landing';
import { getSupabase } from '../lib/supabase';
import { isWeakPasswordError, PASSWORD_RULE, passwordProblem } from '../auth/password';
import { NOTICE_KEY, STRANDED_NOTICE } from '../auth/strandedLogin';

type Mode = 'masuk' | 'daftar' | 'lupa';

/** The app's own address, where Google and email links send the learner back. */
const appUrl = () => location.origin + location.pathname;

const message = (e: unknown) => {
  const m = (e as Error)?.message ?? String(e);
  if (/Invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
  if (/Email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka tautan konfirmasi yang kami kirim ke email Anda.';
  if (/already registered|already exists/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (isWeakPasswordError(m)) return `Kata sandi terlalu lemah. ${PASSWORD_RULE}`;
  if (/provider is not enabled|Unsupported provider/i.test(m)) return 'Login Google belum diaktifkan oleh pengelola aplikasi.';
  return m;
};

export default function Login() {
  const [mode, setMode] = useState<Mode>('masuk');
  const [withEmail, setWithEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  // Shown once after a sign-in this browser could not finish (auth/strandedLogin.ts).
  const [notice] = useState(() => (sessionStorage.getItem(NOTICE_KEY) !== null ? STRANDED_NOTICE : null));
  useEffect(() => sessionStorage.removeItem(NOTICE_KEY), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const supabase = await getSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'masuk') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === 'daftar') {
        const problem = passwordProblem(password);
        if (problem) throw new Error(problem);
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: appUrl() } });
        if (error) throw error;
        if (!data.session) setInfo('Pendaftaran berhasil. Buka email Anda dan klik tautan konfirmasi, lalu masuk.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
        if (error) throw error;
        setInfo('Tautan untuk membuat kata sandi baru sudah dikirim ke email Anda.');
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const supabase = await getSupabase();
    if (!supabase) return;
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: appUrl() } });
    if (error) setError(message(error));
  }

  return (
    <Landing
      loginCard={
        <div className="card space-y-4 p-6 shadow-[0_24px_60px_rgba(11,27,69,0.25)]">
          <h2 className="text-base">{!withEmail || mode === 'masuk' ? 'Masuk' : mode === 'daftar' ? 'Daftar akun baru' : 'Lupa kata sandi'}</h2>
          <button type="button" className="btn btn-primary w-full justify-center py-3 text-base" onClick={google}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
              <GoogleMark />
            </span>
            Masuk dengan Google
          </button>
          <p className="muted text-center text-xs">Akun baru otomatis dibuat saat pertama kali masuk.</p>
          {notice && (
            <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
              {notice}
            </p>
          )}
          {error && !withEmail && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}

          {!withEmail ? (
            <div className="border-t border-slate-200 pt-3 text-center dark:border-slate-700">
              <button
                type="button"
                className="text-sm text-slate-600 underline dark:text-slate-300"
                onClick={() => {
                  setWithEmail(true);
                  setError(null);
                }}
              >
                Masuk dengan email dan kata sandi
              </button>
            </div>
          ) : (
            <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
              <form className="space-y-3" onSubmit={submit}>
                <div>
                  <label className="label" htmlFor="login-email">
                    Email
                  </label>
                  <input id="login-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                {mode !== 'lupa' && (
                  <div>
                    <label className="label" htmlFor="login-password">
                      Kata sandi
                    </label>
                    <input
                      id="login-password"
                      className="input"
                      type="password"
                      autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'}
                      minLength={mode === 'daftar' ? 8 : undefined}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-describedby={mode === 'daftar' ? 'login-password-rule' : undefined}
                    />
                    {mode === 'daftar' && (
                      <p id="login-password-rule" className="muted mt-1 text-xs">
                        {PASSWORD_RULE}
                      </p>
                    )}
                  </div>
                )}
                {error && (
                  <p role="alert" className="text-sm text-red-700 dark:text-red-300">
                    {error}
                  </p>
                )}
                {info && (
                  <p role="status" className="text-sm text-green-700 dark:text-green-300">
                    {info}
                  </p>
                )}
                <button className="btn w-full justify-center" disabled={busy}>
                  {busy ? 'Memproses…' : mode === 'masuk' ? 'Masuk dengan email' : mode === 'daftar' ? 'Daftar' : 'Kirim tautan'}
                </button>
              </form>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                {mode === 'masuk' ? (
                  <>
                    <button type="button" className="text-brand-600 underline dark:text-brand-300" onClick={() => setMode('daftar')}>
                      Daftar dengan email
                    </button>
                    <button type="button" className="text-brand-600 underline dark:text-brand-300" onClick={() => setMode('lupa')}>
                      Lupa kata sandi
                    </button>
                  </>
                ) : (
                  <button type="button" className="text-brand-600 underline dark:text-brand-300" onClick={() => setMode('masuk')}>
                    Sudah punya akun? Masuk
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <p className="muted text-center text-xs">Akun baru mendapat trial 2 hari: semua fitur, 2 set SKD lengkap, dan 1 set soal baru buatan AI.</p>
            <p className="text-center text-sm">
              <a className="text-brand-600 underline dark:text-brand-300" href={`${import.meta.env.BASE_URL}harga.html`}>
                Lihat paket, harga, dan contoh soal
              </a>
            </p>
            <p className="muted text-center text-xs">
              Dengan masuk, Anda menyetujui{' '}
              <a className="underline" href={`${import.meta.env.BASE_URL}syarat.html`}>
                Syarat dan Ketentuan
              </a>{' '}
              serta{' '}
              <a className="underline" href={`${import.meta.env.BASE_URL}privasi.html`}>
                Kebijakan Privasi
              </a>
              .
            </p>
          </div>
        </div>
      }
    />
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
