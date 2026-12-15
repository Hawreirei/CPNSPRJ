import { EQUAL_PAIRS, NEAREST_VALUE, NUMERIC_TOPICS } from './blueprint';
import { approxEqual, evaluateExpression, parseNumeric } from './numeric';
import { checkDistractors } from './distractors';
import { reportFlag } from './quality';
import type { Flag, OptionLabel, Question } from './types';
import { isGraded, scoringOf } from './examPackage';
import { keyIndex } from './shuffle';

export { loadMath } from './numeric';

/**
 * Runs every reliability check (after `await loadMath()`) and returns the question with an updated key
 * (when the math engine can safely correct it) and a fresh list of flags.
 */
export function validateQuestion(q: Question, knownHashes?: Set<string>): Question {
  const flags: Flag[] = [];
  let next: Question = { ...q, options: q.options.map((o) => ({ ...o })) };

  if (next.options.length !== 5) {
    flags.push({ kind: 'structure', severity: 'warn', message: `Pilihan jawaban hanya ${next.options.length}, seharusnya 5.` });
  }

  if (isGraded(next.subtest)) {
    flags.push(...checkTkp(next));
  } else {
    const fixed = checkChoice(next);
    next = fixed.question;
    flags.push(...fixed.flags);
  }

  if (next.subtest === 'TIU' && (next.mathExpression || NUMERIC_TOPICS.has(next.topic))) {
    const m = checkMath(next);
    next = m.question;
    flags.push(...m.flags);
  }
  flags.push(...checkGiveaway(next), ...checkDistractors(next));

  if (!isGraded(next.subtest) && next.answer) {
    const said = explainedOption(next);
    if (said && said !== next.answer) {
      flags.push({
        kind: 'explanation-mismatch',
        severity: 'warn',
        message: `Pembahasan menyimpulkan jawaban ${said}, tetapi kunci jawabannya ${next.answer}.`,
      });
    }
  }

  if (next.subtest === 'TWK') {
    if (!next.reference?.trim()) {
      flags.push({ kind: 'twk-unverified', severity: 'warn', message: 'Belum ada sumber rujukan (sila, pasal, atau fakta sejarah). Cocokkan dengan sumber resmi.' });
    }
  }
  if (next.confidence === 'low') {
    flags.push(
      next.source === 'import'
        ? { kind: 'import-unchecked', severity: 'warn', message: 'Disalin AI dari foto atau PDF. Cocokkan soal, opsi, kunci, dan pembahasan dengan sumber aslinya.' }
        : { kind: 'low-confidence', severity: 'warn', message: 'AI kurang yakin dengan soal ini. Sebaiknya diperiksa ulang.' },
    );
  }
  if (knownHashes?.has(next.hash)) {
    flags.push({ kind: 'duplicate', severity: 'info', message: 'Soal yang mirip sudah ada di Bank Soal.' });
  }
  // The learner's report outlives every re-check; only they can withdraw it.
  if (next.report) flags.push(reportFlag(next.report));

  return { ...next, flags };
}

/** The answer longer than every other option by more than this share gives itself away. */
export const GIVEAWAY_RATIO = 1.15;
/** Below this many characters a longer answer is a word or two, not a giveaway. */
const GIVEAWAY_MIN_LENGTH = 25;

/**
 * The answer (or a graded question's single best option) clearly longer than every other option:
 * a learner who picks the longest wins without reading the question (#user feedback: "jawaban TKP
 * yang benar pasti yang paling panjang"). Options with numbers, relations or figures are skipped,
 * and so are copies from a photo, which are someone else's questions.
 */
export function checkGiveaway(q: Question): Flag[] {
  if (q.source === 'import' || q.source === 'procedural' || q.options.length !== 5) return [];
  if (q.options.some((o) => o.figure || parseNumeric(o.text) !== null || relationOf(o.text) || equationHolds(o.text, q.topic === EQUAL_PAIRS) !== undefined)) return [];
  const best = keyIndex(q);
  if (best < 0) return [];
  const len = q.options.map((o) => o.text.replace(/\s+/g, ' ').trim().length);
  const next = Math.max(...len.filter((_, i) => i !== best));
  if (len[best] < GIVEAWAY_MIN_LENGTH || len[best] <= next * GIVEAWAY_RATIO) return [];
  return [
    {
      kind: 'option-giveaway',
      severity: 'warn',
      message: `${isGraded(q.subtest) ? 'Jawaban terbaik' : 'Jawaban benar'} jauh lebih panjang dari pilihan lain (${len[best]} huruf, pilihan lain paling panjang ${next}), sehingga bisa ditebak tanpa membaca soal.`,
    },
  ];
}

/** TWK/TIU: exactly one option scores 5 and it matches `answer`. */
function checkChoice(q: Question): { question: Question; flags: Flag[] } {
  const flags: Flag[] = [];
  let answer = q.answer;
  if (!answer || !q.options.some((o) => o.label === answer)) {
    const top = q.options.find((o) => o.score === 5);
    answer = top?.label;
    if (!answer) flags.push({ kind: 'structure', severity: 'warn', message: 'Kunci jawaban tidak ditemukan.' });
  }
  const options = q.options.map((o) => ({ ...o, score: o.label === answer ? 5 : 0 }));
  return { question: { ...q, answer, options }, flags };
}

/** Graded options (TKP, and graded sub-tests of other packages): every score in range, one best option. */
export function checkTkp(q: Question): Flag[] {
  const flags: Flag[] = [];
  const rule = scoringOf(q.subtest);
  const [lo, hi] = rule.kind === 'graded' ? [rule.min, rule.max] : [1, 5];
  const scores = q.options.map((o) => o.score);
  if (scores.some((s) => !Number.isInteger(s) || s < lo || s > hi)) {
    flags.push({ kind: 'tkp-spread', severity: 'warn', message: `Skor pilihan jawaban ${q.subtest} tidak lengkap (harus ${lo} sampai ${hi}).` });
    return flags;
  }
  const max = Math.max(...scores);
  if (scores.filter((s) => s === max).length > 1) {
    flags.push({ kind: 'tkp-spread', severity: 'warn', message: 'Ada lebih dari satu jawaban dengan skor tertinggi.' });
  }
  if (max !== hi) {
    flags.push({ kind: 'tkp-spread', severity: 'warn', message: `Tidak ada jawaban dengan skor tertinggi (${hi}).` });
  }
  // With fewer score values than options, some options must share a score.
  if (hi - lo + 1 >= scores.length && new Set(scores).size < scores.length && flags.length === 0) {
    flags.push({ kind: 'tkp-spread', severity: 'info', message: 'Beberapa jawaban punya skor sama.' });
  }
  return flags;
}

/** Recompute the numerical answer with mathjs and compare it to the key. */
export function checkMath(q: Question): { question: Question; flags: Flag[] } {
  // "26 × 36 = 24 × 39": each option is an equation, and only the key holds. No expression needed.
  const pairs = q.topic === EQUAL_PAIRS;
  if (q.options.length && q.options.every((o) => equationHolds(o.text, pairs) !== undefined)) {
    const matches = q.options.filter((o) => equationHolds(o.text, pairs)).map((o) => o.label);
    return settle(q, matches, {
      result: matches.length === 1 ? `hanya persamaan opsi ${matches[0]} yang benar` : '',
      many: 'Lebih dari satu persamaan di pilihan jawaban yang benar.',
      none: 'Tidak ada persamaan yang benar di pilihan jawaban. Cek soal ini.',
    });
  }
  if (!q.mathExpression) {
    return { question: q, flags: [{ kind: 'math-mismatch', severity: 'info', message: 'Jawaban hitungan belum diperiksa otomatis.' }] };
  }
  const value = evaluateExpression(q.mathExpression);
  if (value === null) {
    return { question: q, flags: [{ kind: 'math-mismatch', severity: 'warn', message: 'Jawaban hitungan tidak bisa diperiksa otomatis. Cek manual.' }] };
  }
  // "P > Q" style options: the expression is P - Q and its sign picks the relation.
  if (q.options.some((o) => relationOf(o.text))) {
    const sign = approxEqual(value, 0) ? '=' : value > 0 ? '>' : '<';
    const result = `P − Q = ${formatNumber(value)}, jadi P ${sign} Q`;
    const matches = q.options.filter((o) => relationOf(o.text) === sign).map((o) => o.label);
    return settle(q, matches, {
      result,
      many: `Lebih dari satu pilihan jawaban berbunyi P ${sign} Q.`,
      none: `Hasil hitungan ulang (${result}) tidak ada di pilihan jawaban. Cek soal ini.`,
      helperOnly: true,
    });
  }
  // "Nilai yang paling mendekati …": the expression is the exact value, the key the nearest option.
  if (isNearest(q)) {
    const near = q.options
      .flatMap((o) => {
        const n = parseNumeric(o.text);
        return n === null ? [] : [{ label: o.label, d: Math.abs(n - value) }];
      })
      .sort((a, b) => a.d - b.d);
    const matches = near.filter((x) => near.length && approxEqual(x.d, near[0].d)).map((x) => x.label);
    return settle(q, matches, {
      result: `${formatNumber(value)}, paling dekat opsi ${matches[0] ?? '-'}`,
      many: `Lebih dari satu pilihan jawaban sama dekatnya dengan hasil hitung (${formatNumber(value)}).`,
      none: 'Pilihan jawaban bukan angka, jadi nilai terdekat tidak bisa diperiksa. Cek soal ini.',
    });
  }
  const matches = q.options
    .filter((o) => {
      const n = parseNumeric(o.text);
      return n !== null && approxEqual(n, value);
    })
    .map((o) => o.label);
  return settle(q, matches, {
    result: formatNumber(value),
    many: `Lebih dari satu pilihan jawaban bernilai ${formatNumber(value)}.`,
    none: `Hasil hitungan ulang (${formatNumber(value)}) tidak ada di pilihan jawaban. Cek soal ini.`,
    helperOnly: true,
  });
}

/**
 * Keeps, corrects or flags the key given the options the recomputation picks (`matches`).
 * `helperOnly`: with no match, an explanation that backs the key means only the AI's helper
 * expression is off.
 */
function settle(q: Question, matches: OptionLabel[], text: { result: string; many: string; none: string; helperOnly?: boolean }): { question: Question; flags: Flag[] } {
  const flags: Flag[] = [];
  if (matches.length === 1 && matches[0] === q.answer) return { question: q, flags };

  // The explanation is the model's own step-by-step working: when it backs the key,
  // two of the three agree and the key must not be changed on the formula's word alone.
  const backsKey = !!q.answer && explainedOption(q) === q.answer;

  if (matches.length === 1 && backsKey) {
    flags.push({
      kind: 'math-mismatch',
      severity: 'warn',
      message: `Kunci jawaban ${q.answer} dan pembahasan berbeda dengan hitungan ulang otomatis (${text.result}${text.result.includes('opsi') ? '' : `, opsi ${matches[0]}`}). Cek soal ini.`,
    });
    return { question: q, flags };
  }
  if (matches.length === 1) {
    const answer = matches[0];
    flags.push({
      kind: 'math-corrected',
      severity: 'info',
      message: `Kunci jawaban diperbaiki otomatis dari ${q.answer ?? '-'} ke ${answer} (hasil hitung: ${text.result}).`,
    });
    return {
      question: { ...q, answer, options: q.options.map((o) => ({ ...o, score: o.label === answer ? 5 : 0 })) },
      flags,
    };
  }
  if (matches.length > 1) {
    flags.push({ kind: 'math-mismatch', severity: 'warn', message: text.many });
  } else if (backsKey && text.helperOnly) {
    // Only the helper formula is off; the key and the worked explanation agree.
    flags.push({ kind: 'math-mismatch', severity: 'info', message: 'Rumus bantu dari AI tidak cocok, tetapi kunci jawaban dan pembahasan sudah sesuai.' });
  } else {
    flags.push({ kind: 'math-mismatch', severity: 'warn', message: text.none });
  }
  return { question: q, flags };
}

/** "26 × 36 = 24 × 39" as whether it holds; undefined when the text is not an equation of two numbers. */
export function equationHolds(text: string, pairs = false): boolean | undefined {
  // An equal-pairs option may also be two values joined by "dan" ("30% + 7/25 dan 0,75 − 0,15").
  const sides = text.replace(/\$/g, '').split(pairs ? /=|\s+dan\s+/ : '=');
  if (sides.length !== 2) return undefined;
  const [a, b] = sides.map((x) => parseNumeric(x));
  return a === null || b === null ? undefined : approxEqual(a, b);
}

/** An estimation question: its key is the option nearest to the exact value. */
const isNearest = (q: Question) => q.topic === NEAREST_VALUE || /paling\s+mendekati/i.test(q.stem);

/**
 * The option the explanation concludes with ("Jawaban: C", "jawaban yang benar
 * adalah 0,7"), or undefined when it can't be told. Numbers are matched to the
 * one option with that value.
 */
export function explainedOption(q: Question): OptionLabel | undefined {
  const re = /jawaban(?:nya)?(?:\s+yang\s+(?:paling\s+)?(?:benar|tepat))?\s*(?:adalah|ialah|yaitu|:|=)\s*([^\n]{1,80})/gi;
  let tail: string | undefined;
  for (const m of (q.explanation ?? '').matchAll(re)) tail = m[1];
  if (!tail) return undefined;
  tail = tail.replace(/[$*_]/g, '').trim();
  const label = tail.match(/^(?:opsi|pilihan)?\s*\(?([A-E])\)?(?=$|[\s.,;:)])/);
  if (label) return q.options.some((o) => o.label === label[1]) ? (label[1] as OptionLabel) : undefined;
  const token = tail
    .replace(/^rp\.?\s*/i, '')
    .match(/^\S+/)?.[0]
    .replace(/[.,;:)]+$/, '');
  const value = token ? parseNumeric(token) : null;
  if (value === null) return undefined;
  const hits = q.options.filter((o) => {
    const n = parseNumeric(o.text);
    return n !== null && approxEqual(n, value);
  });
  return hits.length === 1 ? hits[0].label : undefined;
}

/** "P > Q", "$Q < P$", "P = Q" as the relation of P to Q; undefined for any other option. */
export function relationOf(text: string): '>' | '<' | '=' | undefined {
  const t = text
    .replace(/\$|\s/g, '')
    .replace(/\\gt|&gt;/g, '>')
    .replace(/\\lt|&lt;/g, '<')
    .replace(/[.。]$/, '')
    .toUpperCase();
  const m = t.match(/^([PQ])([<>=])([PQ])$/);
  if (!m || m[1] === m[3]) return undefined;
  const op = m[2] as '>' | '<' | '=';
  if (m[1] === 'P' || op === '=') return op;
  return op === '>' ? '<' : '>';
}

function formatNumber(n: number): string {
  return Number.isInteger(n) ? n.toLocaleString('id-ID') : n.toLocaleString('id-ID', { maximumFractionDigits: 4 });
}

export const hasWarnings = (q: Question) => q.flags.some((f) => f.severity === 'warn');
