import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db, useSettings } from '../db';
import { activeProfile, buildPackagePreset, buildPreset, PRESETS, PROCEDURAL_TOPICS, topicsFor, weightsFor } from '../domain/blueprint';
import type { PresetId } from '../domain/blueprint';
import { SUBTESTS } from '../domain/types';
import { examRank, isSkd, packages, SKD_CPNS, specOf, type ExamPackage } from '../domain/examPackage';
import type { Blueprint, DifficultyChoice, SectionSpec, Subtest } from '../domain/types';
import { startGeneration } from '../engine/generator';
import { estimateCrossCheck } from '../engine/crosscheck';
import { estimatePlan, planBatches } from '../engine/plan';
import { createAiSet, createBankSet, pickFromBank } from '../engine/sets';
import { refreshStaleKeyModels } from '../engine/keys';
import { keyUsage, limitsOf } from '../engine/quota';
import { ModelSelect } from '../components/ModelSelect';
import { SubtestBadge } from '../components/ui';
import { subtestBar, subtestClass } from '../components/subtest';
import { fmtUsd } from '../lib/format';
import { useAuth } from '../auth/context';
import { canCreateSet, inTrial } from '../auth/plan';
import { Paywall } from '../components/Paywall';
import { SAAS } from '../lib/supabase';

const DIFFICULTIES: { id: DifficultyChoice; label: string; hint: string }[] = [
  // Every level is HOTS (src/domain/prompts.ts); the level sets how deep the reasoning goes.
  { id: 'campuran', label: 'Campuran', hint: 'Dari dasar sampai tinggi, seperti ujian asli' },
  { id: 'mudah', label: 'Mudah', hint: 'HOTS dasar, dua langkah' },
  { id: 'sedang', label: 'Sedang', hint: 'Setara soal SKD terbaru' },
  { id: 'sulit', label: 'Sulit', hint: 'Banyak langkah, pengecoh kuat' },
];

const fmtReset = (t: number) => new Date(t).toLocaleString('id-ID', { weekday: 'long', hour: '2-digit', minute: '2-digit' });

/** Today's date for a set's default name, read when the set is created. */
const today = () => new Date().toLocaleDateString('id-ID');

/** SaaS: subscribers create sets freely; a trial account makes one, then sees what a plan adds. */
export default function NewSet() {
  const { profile, refreshProfile } = useAuth();
  // The server marks the trial's set when it starts, so read the profile afresh.
  useEffect(() => {
    if (SAAS) void refreshProfile();
  }, [refreshProfile]);
  if (SAAS && !canCreateSet(profile)) return <Paywall reason="Membuat set soal baru" trialSetUsed={inTrial(profile) && !!profile?.trial_set_id} />;
  return (
    <>
      {SAAS && inTrial(profile) && (
        <p className="card mb-4 max-w-3xl border-amber-300 bg-amber-50 text-sm dark:border-amber-700 dark:bg-amber-950/40">
          Masa trial: Anda bisa membuat <b>1 set soal baru</b> dengan AI. Pilih isinya dengan cermat; set berikutnya memerlukan langganan.
        </p>
      )}
      <NewSetForm />
    </>
  );
}

function NewSetForm() {
  const settings = useSettings();
  const nav = useNavigate();
  const keys = useLiveQuery(() => db.keys.toArray(), []);
  const [preset, setPreset] = useState<PresetId>('mini');
  /** Exam package of the new set; SKD CPNS unless the learner imported others. */
  const [pkgId, setPkgId] = useState(SKD_CPNS.id);
  const [jobTitle, setJobTitle] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('campuran');
  const [bp, setBp] = useState<Blueprint>(() => buildPreset('mini', settings));
  const [name, setName] = useState('');
  const [pickedKeyId, setKeyId] = useState<string>('');
  /** Model for this set only; empty = follow the key's setting. */
  const [setModel, setSetModel] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [includeReported, setIncludeReported] = useState(false);
  const reportedCount = useLiveQuery(() => db.questions.filter((q) => !!q.report).count(), []);
  const [msg, setMsg] = useState<string | null>(null);

  // Packages are registered when Settings are read, so this list follows them.
  const pkgList = useMemo(() => [...packages()], [settings]); // eslint-disable-line react-hooks/exhaustive-deps
  const pkg: ExamPackage = pkgList.find((p) => p.id === pkgId) ?? SKD_CPNS;
  const skd = isSkd(pkg);
  const presetFor = (id: PresetId, d: DifficultyChoice = difficulty, job = jobTitle) =>
    skd ? buildPreset(id, settings, d) : buildPackagePreset(pkg, id === 'full' ? 'full' : 'mini', d, job);

  // Re-seed once real settings load from IndexedDB (adjusting state while rendering, not in an effect).
  const [seededFor, setSeededFor] = useState(settings);
  if (seededFor !== settings) {
    setSeededFor(settings);
    setBp(presetFor(preset));
  }

  // Make sure every key's model list is available for the per-set picker (no quota used).
  useEffect(() => {
    void refreshStaleKeyModels();
  }, []);

  // Until the learner picks one, the default key.
  const keyId = pickedKeyId || (keys?.find((k) => k.isDefault) ?? keys?.[0])?.id || '';

  const key = keys?.find((k) => k.id === keyId);
  const batches = useMemo(() => planBatches(bp, settings.questionsPerRequest), [bp, settings.questionsPerRequest]);
  const effectiveModel = setModel || key?.model || '';
  const est = useMemo(() => estimatePlan(batches, effectiveModel, settings, key ? limitsOf(key) : undefined), [batches, effectiveModel, key, settings]);
  const usage = useLiveQuery(async () => (key ? keyUsage(key) : undefined), [key]);
  const remaining = usage?.blockedUntil ? 0 : (usage?.remainingToday ?? null);
  const total = bp.sections.reduce((n, s) => n + s.count, 0);
  const needsKey = est.requests > 0 && !key;
  const crossCheck = settings.crossCheck?.enabled && est.requests > 0 ? estimateCrossCheck(batches) : null;
  const missingTopics = bp.sections.some((s) => !s.topics.length);

  function applyPreset(id: PresetId) {
    setPreset(id);
    setBp(presetFor(id));
  }

  function pickPackage(id: string) {
    const next = pkgList.find((p) => p.id === id) ?? SKD_CPNS;
    setPkgId(next.id);
    setPreset('mini');
    setBp(isSkd(next) ? buildPreset('mini', settings, difficulty) : buildPackagePreset(next, 'mini', difficulty, jobTitle));
  }

  /** The job title is the topic of every sub-test about the learner's job. */
  function changeJobTitle(title: string) {
    setJobTitle(title);
    const job = title.trim();
    setBp((b) => ({ ...b, sections: b.sections.map((x) => (specOf(x.subtest).fromJobTitle ? { ...x, topics: job ? [job] : [] } : x)) }));
  }

  function applyDifficulty(d: DifficultyChoice) {
    setDifficulty(d);
    setBp((b) => ({ ...b, sections: b.sections.map((s) => ({ ...s, difficulty: d })) }));
  }

  function setSection(s: Subtest, patch: Partial<SectionSpec> | null) {
    setBp((b) => {
      const exists = b.sections.find((x) => x.subtest === s);
      let sections: SectionSpec[];
      if (patch === null) sections = b.sections.filter((x) => x.subtest !== s);
      else if (exists) sections = b.sections.map((x) => (x.subtest === s ? { ...x, ...patch } : x));
      else {
        const weights = weightsFor(settings, s);
        const topics = specOf(s).fromJobTitle ? (jobTitle.trim() ? [jobTitle.trim()] : []) : topicsFor(settings, s);
        sections = [...b.sections, { subtest: s, count: 10, topics, difficulty, ...(weights ? { weights } : {}), ...patch }];
      }
      sections.sort((a, c) => examRank(a.subtest) - examRank(c.subtest));
      return { ...b, sections };
    });
  }

  const defaultName = () => {
    const date = today();
    return skd ? `${PRESETS.find((p) => p.id === preset)?.name ?? 'Set'} · ${date}` : `${pkg.name}${jobTitle.trim() ? ` · ${jobTitle.trim()}` : ''} · ${date}`;
  };
  const needsJob = !skd && pkg.subtests.some((x) => x.fromJobTitle) && bp.sections.some((x) => specOf(x.subtest).fromJobTitle);
  const editableSubtests = skd ? SUBTESTS : pkg.subtests.map((x) => x.id);

  async function generate() {
    if (needsKey) {
      setMsg('Tambahkan API key dulu di halaman API Key.');
      return;
    }
    setBusy(true);
    const set = await createAiSet(name.trim() || defaultName(), bp, key?.id, setModel || undefined);
    void startGeneration(set.id);
    nav(`/sets/${set.id}`);
  }

  async function fromBank() {
    setBusy(true);
    const { picked, shortfall } = await pickFromBank(bp, { includeReported });
    if (!picked.length) {
      setMsg('Bank Soal belum punya soal yang cocok. Buat soal dengan AI dulu.');
      setBusy(false);
      return;
    }
    const set = await createBankSet(name.trim() || `${defaultName()} (dari bank)`, bp, picked);
    if (shortfall.length) {
      alert(`Soal di Bank Soal belum cukup (${shortfall.map((s) => `${s.subtest} kurang ${s.missing}`).join(', ')}). Set dibuat dengan ${picked.length} soal.`);
    }
    nav(`/sets/${set.id}`);
  }

  const quotaLine = (() => {
    if (!est.requests) return 'Tidak memakai kuota AI.';
    if (remaining === null) return `Memakai sekitar ${est.requests} permintaan AI.`;
    if (remaining >= est.requests) return `Memakai ${est.requests} dari ${remaining} sisa kuota gratis hari ini.`;
    if (remaining === 0) return `Kuota gratis hari ini sudah habis. Bisa dilanjutkan ${usage ? fmtReset(usage.blockedUntil ?? usage.resetAt) : 'besok'}.`;
    return `Butuh ${est.requests} permintaan, sisa kuota hari ini ${remaining}. Sebagian soal dibuat sekarang, sisanya bisa dilanjutkan ${usage ? fmtReset(usage.resetAt) : 'besok'}.`;
  })();

  const presetCard = (id: PresetId, big = false) => {
    const p = skd
      ? PRESETS.find((x) => x.id === id)!
      : id === 'full'
        ? { name: `${pkg.name} lengkap`, description: 'Jumlah soal dan waktu seperti di berkas paket.' }
        : { name: 'Latihan Singkat', description: 'Paling banyak 10 soal tiap bagian. Cocok untuk mencoba.' };
    const b = presetFor(id);
    const n = b.sections.reduce((x, sec) => x + sec.count, 0);
    const on = preset === id;
    // "TWK saja": the sub-test in its colour, as everywhere else.
    const [code, ...rest] = p.name.split(' ');
    const coded = (SUBTESTS as readonly string[]).includes(code);
    return (
      <button
        key={id}
        onClick={() => applyPreset(id)}
        aria-pressed={on}
        className={`flex w-full items-center gap-4 border-l-[3px] py-3.5 pr-4 pl-4 text-left transition ${
          on ? 'border-brand-600 bg-white dark:border-brand-300 dark:bg-slate-900' : 'border-transparent hover:bg-white/60 dark:hover:bg-slate-900/60'
        }`}
      >
        <span
          aria-hidden
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-brand-600 dark:border-brand-300' : 'border-slate-300 dark:border-slate-600'}`}
        >
          {on && <span className="h-2.5 w-2.5 rounded-full bg-brand-600 dark:bg-brand-300" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block font-bold ${big ? 'text-base' : 'text-[15px]'}`}>
            {coded ? (
              <>
                <span className={`st ${subtestClass(code as Subtest)}`}>{code}</span> {rest.join(' ')}
              </>
            ) : (
              p.name
            )}
          </span>
          <span className="block text-sm text-slate-600 dark:text-slate-400">{p.description}</span>
        </span>
        <span className="shrink-0 text-right text-sm text-slate-600 tabular-nums sm:flex sm:gap-7 dark:text-slate-400">
          <span className="block">{n} soal</span>
          <span className="block">{b.durationMinutes} menit</span>
        </span>
      </button>
    );
  };

  return (
    <div className="max-w-6xl space-y-6">
      <h1>Buat soal baru</h1>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-7">
          {pkgList.length > 1 && (
            <section className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div role="radiogroup" aria-label="Seleksi" aria-describedby="ns-pkg-what" className="inline-flex flex-wrap rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
                  {pkgList.map((p) => {
                    const on = p.id === pkg.id;
                    return (
                      <button
                        key={p.id}
                        role="radio"
                        aria-checked={on}
                        onClick={() => pickPackage(p.id)}
                        className={`rounded-lg px-4 py-1.5 text-[15px] font-bold transition ${
                          on ? 'bg-white text-navy shadow-sm dark:bg-slate-600 dark:text-slate-50' : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-slate-100'
                        }`}
                      >
                        {p.id === SKD_CPNS.id ? 'CPNS: SKD' : p.name}
                      </button>
                    );
                  })}
                </div>
                <p id="ns-pkg-what" className="text-sm text-slate-600 dark:text-slate-400">
                  {skd ? 'TWK, TIU, dan TKP sesuai kisi-kisi SKD terbaru' : pkg.subtests.map((s) => s.name).join(', ')}
                </p>
              </div>
              {!skd && !!pkg.notes?.length && (
                <ul className="muted list-disc space-y-0.5 pl-4 text-xs">
                  {pkg.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {needsJob && (
            <section className="space-y-1">
              <label className="label" htmlFor="ns-job">
                Nama jabatan yang dilamar
              </label>
              <input id="ns-job" className="input" placeholder="misalnya Pranata Komputer Ahli Pertama" value={jobTitle} onChange={(e) => changeJobTitle(e.target.value)} />
              <p className="muted text-xs">Soal kompetensi teknis dibuat AI dari nama jabatan ini. Cocokkan dengan standar kompetensi jabatan Anda.</p>
            </section>
          )}

          <section className="space-y-3">
            <h2>
              <StepNo n={1} /> Pilih paket
            </h2>
            <div className="rows border-y border-slate-200 dark:border-slate-800">
              {(['mini', 'full'] as const).map((id) => presetCard(id, true))}
              {skd && (
                <>
                  <div className="px-4 pt-4 pb-2 text-sm text-slate-600 dark:text-slate-400">Atau latih satu sub-tes saja</div>
                  {(['twk', 'tiu', 'tkp'] as const).map((id) => presetCard(id))}
                </>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h2>
              <StepNo n={2} /> Tingkat kesulitan
            </h2>
            {/* One connected block: a choice of four, not four cards. */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800">
              {DIFFICULTIES.map((d) => {
                const on = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => applyDifficulty(d.id)}
                    aria-pressed={on}
                    className={`px-4 py-3.5 text-left transition ${
                      on ? 'bg-navy text-white dark:bg-slate-100 dark:text-slate-950' : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-[15px] font-bold">{d.label}</span>
                    <span className={`mt-0.5 block text-[13px] ${on ? 'text-white/85 dark:text-slate-700' : 'text-slate-600 dark:text-slate-400'}`}>{d.hint}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-bold text-brand-600 hover:underline dark:text-brand-300 [&::-webkit-details-marker]:hidden">
              Atur nama set, waktu, topik, dan nilai minimal
              <span className="text-sm transition group-open:rotate-180" aria-hidden>
                ▾
              </span>
            </summary>
            <div className="mt-4 space-y-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <div>
                  <label className="label" htmlFor="ns-name">
                    Nama set
                  </label>
                  <input id="ns-name" className="input" placeholder={defaultName()} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="ns-duration">
                    Waktu ujian (menit)
                  </label>
                  <input
                    id="ns-duration"
                    type="number"
                    min={5}
                    className="input"
                    value={bp.durationMinutes}
                    onChange={(e) => setBp({ ...bp, durationMinutes: Math.max(1, Number(e.target.value) || 1) })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="label">Jumlah soal dan topik</div>
                  {skd ? (
                    <p className="muted text-xs">
                      Topik dari profil kisi-kisi "{activeProfile(settings).name}".{' '}
                      <Link className="text-brand-600 underline dark:text-brand-300" to="/settings">
                        Ganti profil
                      </Link>
                    </p>
                  ) : (
                    <p className="muted text-xs">Topik dari paket "{pkg.name}".</p>
                  )}
                </div>
                {editableSubtests.map((s) => {
                  const sec = bp.sections.find((x) => x.subtest === s);
                  return (
                    <div key={s} className={`rounded-lg border border-slate-200 p-3 dark:border-slate-800 ${sec ? '' : 'opacity-60'}`}>
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex min-w-0 items-center gap-2">
                          <input type="checkbox" checked={!!sec} onChange={(e) => setSection(s, e.target.checked ? {} : null)} />
                          <SubtestBadge subtest={s} />
                          <span className="hidden truncate text-sm font-medium sm:inline">{specOf(s).name}</span>
                        </label>
                        {sec && (
                          <label className="flex shrink-0 items-center gap-2 text-sm">
                            <span className="muted">Jumlah</span>
                            <input
                              type="number"
                              min={1}
                              max={200}
                              className="input w-20"
                              value={sec.count}
                              onChange={(e) => setSection(s, { count: Math.max(1, Number(e.target.value) || 1) })}
                            />
                          </label>
                        )}
                      </div>
                      {sec && specOf(s).fromJobTitle && (
                        <p className="mt-2 text-xs">{jobTitle.trim() ? `Kompetensi teknis jabatan "${jobTitle.trim()}".` : 'Isi nama jabatan di atas.'}</p>
                      )}
                      {sec && !specOf(s).fromJobTitle && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {topicsFor(settings, s).map((t) => {
                            const on = sec.topics.includes(t);
                            return (
                              <button
                                key={t}
                                aria-pressed={on}
                                onClick={() => setSection(s, { topics: on ? sec.topics.filter((x) => x !== t) : [...sec.topics, t] })}
                                className="chip font-medium"
                              >
                                {on ? '✓ ' : ''}
                                {t}
                                {PROCEDURAL_TOPICS.has(t) && ' (gratis)'}
                              </button>
                            );
                          })}
                          {!sec.topics.length && <p className="w-full text-xs text-red-600">Pilih minimal satu topik.</p>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {bp.sections.length > 0 && (
                <div>
                  <div className="label">Nilai minimal lulus (ambang batas)</div>
                  <div className="grid grid-cols-3 gap-3 sm:max-w-md">
                    {bp.sections.map((sec) => (
                      <label key={sec.subtest} className="text-sm">
                        <span className="muted mb-1 block text-xs">{sec.subtest}</span>
                        <input
                          type="number"
                          className="input"
                          value={bp.passing[sec.subtest] ?? ''}
                          placeholder="tidak ada"
                          onChange={(e) => {
                            const passing = { ...bp.passing };
                            if (e.target.value === '') delete passing[sec.subtest];
                            else passing[sec.subtest] = Number(e.target.value) || 0;
                            setBp({ ...bp, passing });
                          }}
                        />
                      </label>
                    ))}
                  </div>
                  <p className="muted mt-1 text-xs">
                    Untuk jumlah soal penuh; disesuaikan otomatis bila soalnya lebih sedikit. Kosongkan bila ujiannya tidak memakai ambang batas.
                  </p>
                </div>
              )}

              {!SAAS && keys && keys.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {keys.length > 1 && (
                    <div>
                      <label className="label" htmlFor="ns-key">
                        API key
                      </label>
                      <select
                        id="ns-key"
                        className="input"
                        value={keyId}
                        onChange={(e) => {
                          setKeyId(e.target.value);
                          setSetModel('');
                        }}
                      >
                        {keys.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {key && (
                    <div>
                      <label className="label" htmlFor="ns-model">
                        Model AI
                      </label>
                      <ModelSelect
                        id="ns-model"
                        models={key.models ?? []}
                        value={setModel || null}
                        inheritOption={`Sama seperti di API Key (${key.model})`}
                        onChange={(c) => setSetModel(c.kind === 'model' ? c.id : '')}
                      />
                    </div>
                  )}
                </div>
              )}
              {est.requests > 0 && (
                <p className="muted text-xs">
                  {SAAS
                    ? 'Sudah termasuk langganan Anda, tanpa biaya tambahan.'
                    : `Perkiraan biaya jika memakai akun berbayar: ${fmtUsd(est.costUsd[0])}–${fmtUsd(est.costUsd[1])}. Akun gratis tidak dikenai biaya.`}
                </p>
              )}
            </div>
          </details>
        </div>

        <aside className="card space-y-4 lg:sticky lg:top-6 md:p-7">
          <h2>
            <StepNo n={3} /> Buat
          </h2>
          <div>
            <div className="text-6xl leading-none font-extrabold tracking-[-0.04em] tabular-nums">
              {total} <span className="text-xl font-medium tracking-normal text-slate-600 dark:text-slate-400">soal</span>
            </div>
            <div className="sr-only">
              {PRESETS.find((p) => p.id === preset)?.name}, {DIFFICULTIES.find((d) => d.id === difficulty)?.label}
            </div>
          </div>
          {total > 0 && (
            <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
              {bp.sections.map((sec) => (
                <span key={sec.subtest} className={subtestBar(sec.subtest)} style={{ width: `${(sec.count / total) * 100}%` }} />
              ))}
            </div>
          )}
          <dl className="text-[15px]">
            <div className="space-y-1.5 pb-3">
              {bp.sections.map((sec) => (
                <div key={sec.subtest} className="flex items-center justify-between gap-3">
                  <dt className="flex min-w-0 items-baseline gap-3">
                    <span className={`st w-10 shrink-0 text-[13px] ${subtestClass(sec.subtest)}`}>{sec.subtest}</span>
                    <span className="truncate">{specOf(sec.subtest).name.replace(/^Tes /, '')}</span>
                  </dt>
                  <dd className="font-bold tabular-nums">{sec.count}</dd>
                </div>
              ))}
            </div>
            <div className="flex justify-between gap-2 border-t border-slate-200 py-3 dark:border-slate-800">
              <dt>Waktu ujian</dt>
              <dd className="font-bold">{bp.durationMinutes} menit</dd>
            </div>
            {est.requests > 0 && est.minutes[1] > 0 && (
              <div className="flex justify-between gap-2 border-t border-slate-200 py-3 dark:border-slate-800">
                <dt>Lama pembuatan</dt>
                <dd className="font-bold">
                  {Math.max(1, Math.round(est.minutes[0]))} sampai {Math.max(2, Math.round(est.minutes[1]))} menit
                </dd>
              </div>
            )}
          </dl>
          {needsKey ? (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Untuk membuat soal dengan AI, tambahkan API key dulu.{' '}
              <Link className="font-medium underline" to="/keys">
                Tambah API key
              </Link>
            </p>
          ) : (
            <p className={`text-xs ${remaining !== null && remaining < est.requests ? 'text-amber-700 dark:text-amber-300' : 'muted'}`}>{quotaLine}</p>
          )}
          {crossCheck && crossCheck.requests > 0 && !needsKey && (
            <p className="muted text-xs">
              Pemeriksa silang aktif: tambahan sekitar {crossCheck.requests} permintaan AI untuk memeriksa {crossCheck.questions} soal (di luar angka di atas).{' '}
              <Link className="underline" to="/settings">
                Ubah
              </Link>
            </p>
          )}
          {msg && <p className="text-sm text-red-600 dark:text-red-400">{msg}</p>}
          {needsJob && !jobTitle.trim() && <p className="text-sm text-amber-800 dark:text-amber-300">Isi nama jabatan dulu.</p>}
          <div className="space-y-2">
            <button className="btn btn-primary w-full py-2.5 text-base" disabled={busy || !total || missingTopics || needsKey} onClick={generate}>
              Buat {total} soal
            </button>
            <button className="btn w-full" disabled={busy || !total} onClick={fromBank} title="Memakai soal yang sudah pernah dibuat. Tidak memakai kuota AI.">
              Ambil dari Bank Soal, tanpa AI
            </button>
            {!!reportedCount && (
              <label className="muted flex items-center gap-2 text-xs">
                <input type="checkbox" checked={includeReported} onChange={(e) => setIncludeReported(e.target.checked)} />
                Pakai juga {reportedCount} soal yang Anda laporkan
              </label>
            )}
          </div>
        </aside>
      </div>

      {/* Phones: keep the main action in reach while scrolling through the options. */}
      <div className="sticky bottom-0 -mx-4 -mb-4 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:-mx-6 md:-mb-6 md:px-6 lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <div className="min-w-0 flex-1 text-sm">
          <b>{total} soal</b> · {bp.durationMinutes} menit
        </div>
        {needsKey ? (
          <Link className="btn btn-primary" to="/keys">
            Tambah API key
          </Link>
        ) : (
          <button className="btn btn-primary px-5" disabled={busy || !total || missingTopics} onClick={generate}>
            Buat {total} soal
          </button>
        )}
      </div>
    </div>
  );
}

function StepNo({ n }: { n: number }) {
  return (
    <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-navy align-[0.1em] text-xs font-extrabold text-white dark:bg-slate-100 dark:text-slate-950">
      {n}
    </span>
  );
}
