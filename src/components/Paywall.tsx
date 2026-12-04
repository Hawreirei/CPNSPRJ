import { Link } from 'react-router-dom';

/** Shown to trial accounts where a feature needs a subscription. */
export function Paywall({ reason }: { reason: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1>Buka semua fitur</h1>
      <div className="card space-y-3 text-sm leading-relaxed">
        <p>
          <b>{reason}</b> tersedia untuk pelanggan. Akun trial Anda sudah berisi <b>2 set SKD lengkap</b> (TWK, TIU, TKP) yang bisa dikerjakan sebagai simulasi CAT atau latihan,
          lengkap dengan kunci, skor TKP, dan pembahasan.
        </p>
        <p>Dengan berlangganan atau membeli akses selamanya, Anda bisa:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Membuat set soal baru tanpa batas jumlah set, tanpa memasukkan API key</li>
          <li>Memakai Tanya AI, Serupa+, tulis ulang soal, dan impor soal dari foto/PDF</li>
          <li>Mendapat paket soal tambahan khusus pelanggan</li>
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link className="btn btn-primary" to="/akun">
            Lihat paket dan harga
          </Link>
          <Link className="btn" to="/sets">
            Buka set trial saya
          </Link>
        </div>
      </div>
    </div>
  );
}
