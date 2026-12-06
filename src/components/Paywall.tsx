import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPlans } from '../auth/offers';
import { useAuth } from '../auth/context';
import { inTrial, trialLeft } from '../auth/plan';

/** Shown where a feature needs a subscription: a trial account that has used its one set, or no plan. */
export function Paywall({ reason, trialSetUsed = false }: { reason: string; trialSetUsed?: boolean }) {
  const { profile } = useAuth();
  const trial = inTrial(profile);
  // false only once the server says nothing is on sale yet; offline or loading keeps the usual link.
  const [onSale, setOnSale] = useState(true);
  useEffect(() => {
    let live = true;
    fetchPlans()
      .then((plans) => live && setOnSale(plans.length > 0))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1>Buka semua fitur</h1>
      <div className="card space-y-3 text-sm leading-relaxed">
        {trialSetUsed ? (
          <p>
            Selama masa trial, Anda bisa membuat <b>1 set soal baru</b>, dan set itu sudah Anda buat. {reason} berikutnya tersedia untuk pelanggan.
          </p>
        ) : (
          <p>
            <b>{reason}</b> tersedia untuk pelanggan.
          </p>
        )}
        {trial && (
          <p>
            Sisa masa trial Anda <b>{trialLeft(profile)}</b>. Sampai saat itu Anda tetap bisa mengerjakan semua set yang ada sebagai simulasi CAT atau latihan, lengkap dengan
            kunci, skor TKP, dan pembahasan.
          </p>
        )}
        <p>
          {onSale ? 'Dengan berlangganan atau membeli akses selamanya, Anda bisa:' : 'Langganan bulanan dan akses selamanya segera dibuka. Dengan berlangganan nanti, Anda bisa:'}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Membuat set soal baru tanpa batas jumlah set, tanpa memasukkan API key</li>
          <li>Tetap memakai semua fitur setelah masa trial berakhir: simulasi CAT, latihan, Tanya AI, Serupa+, dan impor soal dari foto/PDF</li>
          <li>Mendapat paket soal tambahan khusus pelanggan</li>
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          {onSale && (
            <Link className="btn btn-primary" to="/akun">
              Lihat paket dan harga
            </Link>
          )}
          <Link className={onSale ? 'btn' : 'btn btn-primary'} to="/sets">
            Buka set saya
          </Link>
        </div>
      </div>
    </div>
  );
}
