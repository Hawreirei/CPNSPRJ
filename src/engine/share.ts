import { db, getSetQuestions } from '../db';
import { units } from '../domain/groups';
import { SHARED_FLAG_KINDS, toBundle, toShared, type SharedBundle, type SharedQuestion, type SharedSet } from '../domain/share';
import { inExamOrder, isSkd, packageOf } from '../domain/examPackage';
import { SUBTESTS } from '../domain/types';
import type { QSet, Question, Subtest } from '../domain/types';
import { loadMath, validateQuestion } from '../domain/validators';
import { hashText, uid } from '../lib/id';
import { addCarriedPackages, carriedPackages } from './examPackages';
import { createBankSet, setOrder } from './sets';

/** The set as shared, and how many of its questions came from the learner's photos or PDFs. */
export async function sharedSetOf(setId: string, opts: Parameters<typeof toShared>[3] = {}): Promise<{ shared: SharedSet; imported: number }> {
  const set = await db.sets.get(setId);
  if (!set) throw new Error('Set tidak ditemukan.');
  const questions = await getSetQuestions(set);
  return { shared: toShared(set.name, set.blueprint, questions, opts), imported: questions.filter((q) => q.source === 'import').length };
}

/**
 * Several of the learner's sets as one bundle file. Questions from the learner's own photos or PDFs
 * stay out, and a set left empty by that is skipped; `skipped` names those sets.
 */
export async function bundleOf(setIds: string[], name: string): Promise<{ bundle: SharedBundle; skipped: string[] }> {
  const sets: SharedSet[] = [];
  const skipped: string[] = [];
  for (const id of setIds) {
    const { shared } = await sharedSetOf(id);
    if (shared.questions.length) sets.push(shared);
    else skipped.push(shared.set.name);
  }
  if (!sets.length) throw new Error('Tidak ada soal yang bisa dibagikan di set yang dipilih.');
  return { bundle: toBundle(name, sets), skipped };
}

const identity = (q: Pick<SharedQuestion, 'stem' | 'passage'>) => hashText((q.passage?.text ?? '') + q.stem);

type Content = Pick<SharedQuestion, 'stem' | 'options' | 'answer' | 'explanation' | 'figure'>;
/**
 * What a question asks and answers: its stem, options with their scores, key, explanation and
 * figure. A question in the bank is reused for a shared one only when all of it is the same; the
 * same stem with revised options is a different question (and two figural questions can share a
 * stem while their pictures differ).
 */
const contentOf = (q: Content) => JSON.stringify([q.stem, q.options.map((o) => [o.label, o.text, o.score, o.figure ?? null]), q.answer ?? null, q.explanation, q.figure ?? null]);

/** Questions of the shared set that the bank already has, by content; a passage group counts only when all of it is there. */
async function knownUnits(shared: SharedSet): Promise<{ known: Map<string, string>; groups: SharedQuestion[][] }> {
  const byContent = new Map<string, string>();
  await db.questions.each((q) => byContent.set(q.hash + contentOf(q), q.id));
  const groups = units(shared.questions);
  const known = new Map<string, string>();
  for (const g of groups) {
    const ids = g.map((q) => byContent.get(identity(q) + contentOf(q)));
    if (ids.every(Boolean)) g.forEach((q, i) => known.set(q.id, ids[i]!));
  }
  return { known, groups };
}

/** Whether every question of the shared set is already in the bank, so importing it would add nothing new. */
export async function isAllKnown(shared: SharedSet): Promise<boolean> {
  const { known } = await knownUnits(shared);
  return known.size === shared.questions.length;
}

export interface ImportPreview {
  name: string;
  /** Questions per sub-test, in exam order (SKD sets list all three). */
  perSubtest: Record<Subtest, number>;
  total: number;
  known: number;
  /** Exam packages the set carries that will be added with it. */
  newPackages: { name: string; official: boolean }[];
}

/** What importing would add. Throws when a package the set carries conflicts with the learner's own. */
export async function previewImport(shared: SharedSet): Promise<ImportPreview> {
  const fresh = carriedPackages(shared.packages);
  const { known } = await knownUnits(shared);
  const present = shared.questions.map((q) => q.subtest);
  const skd = present.every((s) => isSkd(packageOf(s)));
  // Sub-tests of a package the receiver does not have yet sort after the rest, in the set's order.
  const order = inExamOrder(skd ? [...SUBTESTS, ...present] : present);
  const perSubtest = Object.fromEntries(order.map((s) => [s, present.filter((x) => x === s).length])) as Record<Subtest, number>;
  return { name: shared.set.name, perSubtest, total: shared.questions.length, known: known.size, newPackages: fresh.map((p) => ({ name: p.name, official: !!p.official })) };
}

/**
 * The questions of a shared set as the bank holds them, in the set's order: those the bank already
 * has are reused, the rest are added. Everything new gets new ids, a passage group stays one group,
 * and every new question is checked again here, as if it had just been written.
 */
async function questionsOf(shared: SharedSet): Promise<{ all: Question[]; fresh: Question[] }> {
  await loadMath();
  // Packages first: the questions are checked and later scored by their package's rules.
  await addCarriedPackages(shared.packages);
  const { known, groups } = await knownUnits(shared);
  const now = Date.now();
  const from = { name: shared.set.name, at: now };
  const fresh: Question[] = [];
  const ordered: string[] = [];
  for (const g of groups) {
    if (g.every((q) => known.has(q.id))) {
      ordered.push(...g.map((q) => known.get(q.id)!));
      continue;
    }
    const ids = g.map(() => uid());
    const passage = g[0].passage ? { ...g[0].passage, id: uid(), questionIds: ids } : undefined;
    g.forEach((sq, i) => {
      const { id: _old, flags, hash: _hash, ...rest } = sq;
      const checked = validateQuestion({
        ...rest,
        id: ids[i],
        ...(passage ? { passage } : {}),
        flags: [],
        locked: false,
        starred: false,
        hash: identity(sq),
        importedFrom: from,
        createdAt: now,
        updatedAt: now,
      });
      // The checks run again; only a second model's opinion is taken from the sender.
      fresh.push({ ...checked, flags: [...checked.flags, ...flags.filter((f) => SHARED_FLAG_KINDS.has(f.kind as never) && f.kind !== 'duplicate')] as Question['flags'] });
      ordered.push(ids[i]);
    });
  }
  await db.questions.bulkPut(fresh);
  const all = (await db.questions.bulkGet(ordered)).filter((q): q is Question => !!q);
  return { all, fresh };
}

const markOrigin = (fresh: Question[], setId: string) =>
  db.questions
    .where('id')
    .anyOf(fresh.map((q) => q.id))
    .modify({ originSetId: setId });

/** Add a shared set as a new set; questions the bank already has are reused instead of copied. */
export async function importShared(shared: SharedSet): Promise<QSet> {
  const { all, fresh } = await questionsOf(shared);
  const set = await createBankSet(shared.set.name, shared.set.blueprint, all);
  await markOrigin(fresh, set.id);
  return set;
}

/**
 * Make an imported set hold exactly the shared set's questions again, for a set that was given
 * older questions with the same stems. Its past attempts keep the questions they were taken with.
 * Returns whether anything changed.
 */
export async function refreshFromShared(set: QSet, shared: SharedSet): Promise<boolean> {
  const { all, fresh } = await questionsOf(shared);
  const ids = setOrder(all).map((q) => q.id);
  if (ids.length === set.questionIds.length && ids.every((id, i) => id === set.questionIds[i])) return false;
  await db.sets.update(set.id, { questionIds: ids, updatedAt: Date.now() });
  await markOrigin(fresh, set.id);
  return true;
}

/** Add the sets of a bundle one after the other, so a question shared by two sets is stored once. */
export async function importMany(sets: SharedSet[]): Promise<QSet[]> {
  const out: QSet[] = [];
  for (const shared of sets) out.push(await importShared(shared));
  return out;
}
