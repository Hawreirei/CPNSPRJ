import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPlans } from '../auth/offers';

/** Shown to trial accounts where a feature needs a subscription. */
export function Paywall({ reason }: { reason: string }) {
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
        <p>
          <b>{reason}</b> tersedia untuk pelanggan. Akun trial Anda sudah berisi <b>2 set SKD lengkap</b> (TWK, TIU, TKP) yang bisa dikerjakan sebagai simulasi CAT atau latihan,
          lengkap dengan kunci, skor TKP, dan pembahasan.
        </p>
        <p>
          {onSale ? 'Dengan berlangganan atau membeli akses selamanya, Anda bisa:' : 'Langganan bulanan dan akses selamanya segera dibuka. Dengan berlangganan nanti, Anda bisa:'}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Membuat set soal baru tanpa batas jumlah set, tanpa memasukkan API key</li>
          <li>Memakai Tanya AI, Serupa+, tulis ulang soal, dan impor soal dari foto/PDF</li>
          <li>Mendapat paket soal tambahan khusus pelanggan</li>
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          {onSale && (
            <Link className="btn btn-primary" to="/akun">
              Lihat paket dan harga
            </Link>
          )}
          <Link className={onSale ? 'btn' : 'btn btn-primary'} to="/sets">
            Buka set trial saya
          </Link>
        </div>
      </div>
    </div>
  );
}
