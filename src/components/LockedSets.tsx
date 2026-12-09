import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/context';
import { lockedSets, type CatalogSet } from '../auth/catalog';

/**
 * The subscriber-only tryout sets, shown locked to an account without a subscription. Once it
 * subscribes they are added to its sets (src/auth/starter.ts) and this list is gone.
 */
export default function LockedSets() {
  const { session, paid } = useAuth();
  const [sets, setSets] = useState<CatalogSet[]>([]);
  useEffect(() => {
    if (!session || paid) return;
    let live = true;
    void lockedSets().then((s) => live && setSets(s));
    return () => {
      live = false;
    };
  }, [session, paid]);
  if (!session || paid || !sets.length) return null;

  return (
    <section className="space-y-3" aria-labelledby="locked-sets">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="locked-sets">Tryout premium ({sets.length} set)</h2>
          <p className="muted text-sm">Set SKD lengkap sesuai kisi-kisi terbaru, terbuka untuk langganan bulanan dan akses selamanya.</p>
        </div>
        <Link className="btn btn-primary" to="/akun">
          Buka semua set
        </Link>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {sets.map((s) => (
          <li key={`${s.bundleId}/${s.name}`} className="card flex flex-col gap-2 opacity-80" aria-label={`${s.name}, terkunci`}>
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0 font-semibold">{s.name}</span>
              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <span aria-hidden="true">🔒</span> Terkunci
              </span>
            </div>
            <div className="muted text-xs">
              {s.questions} soal
              {s.sections.length > 0 && ` (${s.sections.map((x) => `${x.subtest} ${x.count}`).join(' · ')})`}
            </div>
            <div className="mt-auto border-t border-slate-100 pt-3 dark:border-slate-800">
              <Link className="btn btn-sm" to="/akun">
                Berlangganan untuk membuka
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
