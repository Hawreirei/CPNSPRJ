import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import { DRILL_SIZE, TEMPO, TEMPO_DETIK, TEMPO_LABEL, TRIK_GROUPS, TRIK_TOPICS, trikPath } from '../domain/trik';
import { DrillEmptyError, startDrill } from '../engine/drill';
import { errorText } from '../engine/storage';

/**
 * Drill Kilat: DRILL_SIZE questions of one TIU type, each against the type's time target. This page
 * picks the type and starts it; the questions run in the practice page, the result in Laporan Skor.
 * Starting is a button, never the page load, so opening a link or reloading makes no set.
 */
export default function Drill() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const topic = TRIK_TOPICS.find((t) => t === params.get('topik')) ?? TRIK_TOPICS[0];
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<{ text: string; setId?: string }>();
  const target = TEMPO_DETIK[TEMPO[topic]];

  async function start() {
    setBusy('Menyiapkan soal…');
    setError(undefined);
    try {
      const a = await startDrill(topic, (n, ai) => setBusy(ai ? `Membuat ${n} soal dengan AI, bisa butuh beberapa saat…` : `Membuat ${n} soal…`));
      nav(`/practice/${a.id}`);
    } catch (e) {
      setError(e instanceof DrillEmptyError ? { text: e.message, setId: e.setId } : { text: errorText(e) });
      setBusy('');
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <PageHeader
        title="Drill Kilat"
        description={`${DRILL_SIZE} soal satu tipe TIU, masing-masing dengan target waktu dari Tips & Trik TIU. Melatih kecepatan setelah triknya dipahami.`}
      />
      <div className="card space-y-4 sm:px-6 sm:py-5">
        <div>
          <label htmlFor="drill-topik" className="mb-1.5 block text-sm font-bold">
            Tipe soal
          </label>
          <select id="drill-topik" className="input w-full sm:w-80" value={topic} disabled={!!busy} onChange={(e) => setParams({ topik: e.target.value }, { replace: true })}>
            {TRIK_GROUPS.map(([group, topics]) => (
              <optgroup key={group} label={group}>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t} ({TEMPO_LABEL[TEMPO[t]].toLowerCase()}, {TEMPO_DETIK[TEMPO[t]]} detik)
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <ul className="space-y-1.5 text-[14.5px] leading-snug">
          <li>
            <b>
              {DRILL_SIZE} soal {topic}
            </b>
            , target <b>{target} detik</b> per soal (saran, bukan aturan resmi).
          </li>
          <li>Cincin waktu menjadi kuning bila lewat target. Waktu tidak memaksa pindah soal dan tetap dicatat.</li>
          <li>Kunci dan pembahasan tampil setelah menjawab. Soal yang salah masuk Buku Kesalahan.</li>
          <li>Soal diambil dari Bank Soal dulu; soal gambar, tabel angka, dan analisis data dibuat aplikasi; AI hanya bila masih kurang.</li>
        </ul>
        {error && (
          <p className="rounded-lg bg-kuning-pucat px-3 py-2 text-sm text-navy dark:bg-tanah dark:text-tanah-teks" role="alert">
            {error.text}{' '}
            {error.setId && (
              <Link className="font-semibold underline" to={`/sets/${error.setId}`}>
                Lihat set Drill Kilat {topic}
              </Link>
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary" disabled={!!busy} onClick={() => void start()}>
            {busy ? 'Menyiapkan…' : `Mulai Drill Kilat ${topic}`}
          </button>
          <Link className="btn" to={trikPath(topic)}>
            Baca trik {topic} dulu
          </Link>
        </div>
        {busy && (
          <p className="muted text-sm" role="status">
            {busy}
          </p>
        )}
      </div>
    </div>
  );
}
