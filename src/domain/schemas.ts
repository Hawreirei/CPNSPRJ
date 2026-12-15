import { z } from 'zod';
import { hashText, uid } from '../lib/id';
import { OPTION_LABELS } from './types';
import type { BatchItem, OptionLabel, Question, Subtest } from './types';
import { isGraded, keyedScore, scoringOf } from './examPackage';

const label = z
  .string()
  .transform((s) =>
    s
      .trim()
      .toUpperCase()
      .replace(/[^A-E]/g, '')
      .slice(0, 1),
  )
  .pipe(z.enum(['A', 'B', 'C', 'D', 'E']));

/** Where models put an option's score besides `"score": 3`. */
const SCORE_KEYS = ['score', 'skor', 'nilai', 'bobot', 'poin', 'point', 'points', 'value'];

/** A score written as a number or as text ("4", "4 poin", "Skor: 4"); undefined when there is none. */
function scoreValue(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(/-?\d+(?:[.,]\d+)?/.exec(v)?.[0]?.replace(',', '.')) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

const aiOption = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== 'object') return raw;
    const o = raw as Record<string, unknown>;
    const key = SCORE_KEYS.find((k) => o[k] !== undefined && o[k] !== null && o[k] !== '');
    return { ...o, score: key ? scoreValue(o[key]) : undefined };
  },
  z.object({
    label: label.optional(),
    text: z.string().min(1),
    score: z.number().optional(),
    rationale: z.string().optional().nullable(),
  }),
);

const LABEL_MARK = /(?:\b(?:[Oo]psi|[Pp]ilihan|[Jj]awaban)\s+\(?([A-E])\)?|(?:^|[\s([*"'])\(?([A-E])(?:\)|\]|\.(?!\d)|:|\s*[-–—=]|(?=\s+\()))/gm;
const SCORE_AFTER = /^[^\S\n]*\(?(\d)\)?(?!\d|[.,]\d)|\b(?:skor|score|nilai|poin|bobot)(?:nya)?\s*[:=]?\s*(\d)(?!\d|[.,]\d)/i;
const SCORE_BEFORE = /\b(?:skor|score|nilai|poin|bobot)\s*[:=]?\s*(\d)\s*(?:untuk|pada|bagi|:|-|–)?\s*(?:opsi|pilihan|jawaban)?\s*\(?([A-E])\b/gi;

/**
 * Each option's score as an explanation states it ("A (skor 4): ...", "Opsi B mendapat skor 3",
 * "C = 2", "skor 1 untuk D"), or null unless every option gets one. Models asked for scores
 * sometimes write them only in the explanation, which would otherwise leave every option at 0.
 */
export function scoresFromText(text: string, labels: readonly string[]): number[] | null {
  const found = new Map<string, number>();
  for (const m of text.matchAll(SCORE_BEFORE)) if (!found.has(m[2].toUpperCase())) found.set(m[2].toUpperCase(), Number(m[1]));
  const marks = [...text.matchAll(LABEL_MARK)].map((m) => ({ label: (m[1] ?? m[2]).toUpperCase(), start: m.index!, end: m.index! + m[0].length }));
  marks.forEach((mark, i) => {
    if (found.has(mark.label)) return;
    const m = SCORE_AFTER.exec(text.slice(mark.end, marks[i + 1]?.start ?? text.length));
    if (m) found.set(mark.label, Number(m[1] ?? m[2]));
  });
  return labels.every((l) => found.has(l)) ? labels.map((l) => found.get(l)!) : null;
}

/**
 * A graded question whose options came back without scores: take them from each option's
 * rationale, or else from the explanation. Unchanged when neither gives every option a score.
 */
export function withRecoveredScores<T extends Pick<Question, 'subtest' | 'options' | 'explanation'>>(q: T): T {
  const rule = scoringOf(q.subtest);
  if (rule.kind !== 'graded' || q.options.some((o) => o.score >= rule.min)) return q;
  const fromRationale = q.options.map((o) => (o.rationale ? scoresFromText(`${o.label}: ${o.rationale}`, [o.label])?.[0] : undefined));
  const scores = fromRationale.every((s) => s !== undefined)
    ? (fromRationale as number[])
    : scoresFromText(
        q.explanation,
        q.options.map((o) => o.label),
      );
  if (!scores) return q;
  return { ...q, options: q.options.map((o, i) => ({ ...o, score: Math.max(rule.min, Math.min(rule.max, scores[i])) })) };
}

const aiQuestion = z.object({
  topic: z.string().optional(),
  difficulty: z.string().optional(),
  stem: z.string().min(5),
  options: z.array(aiOption).min(4).max(6),
  answer: label.optional().nullable(),
  explanation: z.string().default(''),
  reference: z.string().optional().nullable(),
  confidence: z.string().optional().nullable(),
  mathExpression: z.string().optional().nullable(),
});

/** Pull the first JSON object out of a model reply (handles ```json fences and chatter). */
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.search(/[[{]/);
  if (start < 0) throw new Error('Respons AI tidak berisi JSON.');
  const open = body[start];
  const close = open === '{' ? '}' : ']';
  const end = body.lastIndexOf(close);
  const raw = body.slice(start, end + 1);
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? { questions: parsed } : parsed;
}

/**
 * Recover the complete question objects from a reply that was cut off
 * (e.g. hit the output-token limit), so a paid request is not wasted.
 */
export function salvageQuestions(text: string): unknown[] {
  const anchor = text.search(/"questions"\s*:\s*\[/);
  let i = anchor >= 0 ? text.indexOf('[', anchor) + 1 : text.indexOf('[') + 1;
  if (i <= 0) return [];
  const out: unknown[] = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let objStart = -1;
  for (; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0 && objStart >= 0) {
        try {
          out.push(JSON.parse(text.slice(objStart, i + 1)));
        } catch {
          /* skip malformed object */
        }
        objStart = -1;
      }
    } else if (c === ']' && depth === 0) break;
  }
  return out;
}

function rawQuestions(text: string): unknown[] {
  try {
    const parsed = extractJson(text) as { questions?: unknown };
    if (Array.isArray(parsed?.questions)) return parsed.questions;
  } catch {
    /* fall through to salvage */
  }
  return salvageQuestions(text);
}

/**
 * Parse the model's questions. Invalid or truncated entries are dropped
 * individually; the caller re-requests whatever is missing.
 */
export function parseAiQuestions(text: string, ctx: { subtest: Subtest; items: BatchItem[]; setId?: string }): Question[] {
  const valid = rawQuestions(text)
    .map((raw, idx) => ({ parsed: aiQuestion.safeParse(raw), idx }))
    .filter((x) => x.parsed.success)
    .map((x) => ({ q: x.parsed.data!, idx: x.idx }));
  if (!valid.length) throw new Error('Respons AI tidak berisi soal yang valid.');
  const now = Date.now();
  return valid.map(({ q, idx }) => {
    // Topic/difficulty come from the requested slot, not the model's echo, so a set keeps its blueprint.
    const slot = ctx.items[idx] ?? ctx.items.find((i) => i.topic === q.topic) ?? ctx.items[0];
    const options = q.options.slice(0, 5).map((o, i) => ({
      label: OPTION_LABELS[i],
      text: o.text.trim(),
      score: isGraded(ctx.subtest) ? Math.round(o.score ?? 0) : 0,
      ...(o.rationale?.trim() ? { rationale: o.rationale.trim() } : {}),
      origLabel: o.label,
    }));
    let answer: OptionLabel | undefined;
    if (!isGraded(ctx.subtest)) {
      // Map the model's label back to position in case it re-lettered options.
      const byOrig = options.find((o) => o.origLabel === q.answer);
      answer = byOrig?.label ?? (q.answer as OptionLabel | undefined);
      if (!answer) answer = options[q.options.findIndex((o) => (o.score ?? 0) >= 5)]?.label;
    }
    return withRecoveredScores({
      id: uid(),
      subtest: ctx.subtest,
      topic: slot.topic,
      difficulty: slot.difficulty,
      stem: q.stem.trim(),
      // A keyed question's rationale names a distractor's trap; the key needs none (the explanation covers it).
      options: options.map(({ origLabel: _o, rationale, ...o }) =>
        isGraded(ctx.subtest)
          ? { ...o, ...(rationale ? { rationale } : {}) }
          : { ...o, score: keyedScore(ctx.subtest, o.label === answer), ...(rationale && o.label !== answer ? { rationale } : {}) },
      ),
      answer,
      explanation: q.explanation.trim(),
      reference: q.reference?.trim() || undefined,
      confidence: q.confidence === 'low' ? 'low' : 'high',
      mathExpression: q.mathExpression?.trim() || undefined,
      flags: [],
      locked: false,
      starred: false,
      hash: hashText(q.stem),
      originSetId: ctx.setId,
      source: 'ai',
      createdAt: now,
      updatedAt: now,
    } satisfies Question);
  });
}

const aiPassage = z.object({
  title: z.string().optional().nullable(),
  text: z.string().min(80, 'wacana terlalu pendek'),
  questions: z.array(z.unknown()),
});

/**
 * Parse reading passages and their questions. Unlike single questions, nothing is salvaged: each
 * passage must come back with exactly the number of questions asked for, or the reply is refused
 * and requested again, so a passage never reaches a set with questions missing or misplaced.
 */
export function parseAiPassages(text: string, ctx: { items: BatchItem[]; sizes: number[]; setId?: string }): Question[] {
  let raw: unknown;
  try {
    raw = (extractJson(text) as { passages?: unknown }).passages;
  } catch {
    raw = undefined;
  }
  if (!Array.isArray(raw)) throw new Error('Respons AI tidak berisi wacana.');
  if (raw.length !== ctx.sizes.length) throw new Error(`AI mengirim ${raw.length} wacana, diminta ${ctx.sizes.length}.`);
  const out: Question[] = [];
  let k = 0;
  raw.forEach((p, i) => {
    const r = aiPassage.safeParse(p);
    if (!r.success) throw new Error(`Wacana ${i + 1} tidak valid: ${r.error.issues[0].message}.`);
    const want = ctx.sizes[i];
    const slots = ctx.items.slice(k, k + want);
    const qs = parseAiQuestions(JSON.stringify({ questions: r.data.questions }), { subtest: 'TIU', items: slots, setId: ctx.setId });
    if (r.data.questions.length !== want || qs.length !== want) throw new Error(`Wacana ${i + 1} berisi ${qs.length} soal valid, diminta ${want}.`);
    const passage = { id: uid(), text: r.data.text.trim(), ...(r.data.title?.trim() ? { title: r.data.title.trim() } : {}), questionIds: qs.map((q) => q.id) };
    // The same question can sensibly follow two different passages, so the passage is part of its identity.
    out.push(...qs.map((q) => ({ ...q, passage, hash: hashText(passage.text + q.stem) })));
    k += want;
  });
  return out;
}

const checkAnswer = z.object({
  no: z.coerce.number().int().positive(),
  answer: label,
  reason: z.string().optional().nullable(),
});

/** A cross-check reply: answer and reason by question number (1-based). Invalid entries are dropped. */
export function parseCrossCheck(text: string): Map<number, { answer: OptionLabel; reason: string }> {
  const parsed = extractJson(text) as { answers?: unknown; questions?: unknown };
  const list = Array.isArray(parsed.answers) ? parsed.answers : Array.isArray(parsed.questions) ? parsed.questions : [];
  const out = new Map<number, { answer: OptionLabel; reason: string }>();
  for (const raw of list) {
    const r = checkAnswer.safeParse(raw);
    if (r.success && !out.has(r.data.no)) out.set(r.data.no, { answer: r.data.answer as OptionLabel, reason: r.data.reason?.trim() ?? '' });
  }
  if (!out.size) throw new Error('Respons pemeriksa tidak berisi jawaban yang valid.');
  return out;
}
