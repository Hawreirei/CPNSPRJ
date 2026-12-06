import { HashRouter } from 'react-router-dom';
import { useAuth } from '../auth/context';
import Account from './Account';

/**
 * SaaS: the trial's 2 days (or a monthly plan) are over. Nothing but the account page, to subscribe,
 * see the payments, or sign out; the sets stay in this browser and come back with a plan.
 */
export default function Locked() {
  const { profile } = useAuth();
  const wasTrial = profile?.plan === 'trial';
  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-50 p-4 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-9 w-9" />
            <span className="font-bold">SKORIN</span>
          </div>
          <section role="alert" className="card space-y-2 border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40">
            <h1 className="text-lg">{wasTrial ? 'Masa trial 2 hari Anda sudah berakhir' : 'Langganan Anda sudah berakhir'}</h1>
            <p className="text-sm leading-relaxed">
              Untuk kembali memakai simulasi CAT, latihan, membuat set baru, dan semua fitur lainnya, berlangganan bulanan atau beli akses selamanya. Set dan riwayat latihan Anda
              tetap tersimpan di perangkat ini dan bisa dipakai lagi setelah akses aktif.
            </p>
          </section>
          <Account />
        </div>
      </div>
    </HashRouter>
  );
}
