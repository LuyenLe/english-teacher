// How long to sit, what to look at again today, and which words the learner has read. Kept on this device only.
// Time decides what comes back, never the result: there is no score, no ranking and no judgement (CEO Q-03).
import type { Attempt, ContentBundle, Exercise } from "../../../../packages/content-schema/src/schemas";
import { source } from "../content/source";
import { lessonState, type Facts } from "../home/progress";
import { isTeachingLesson } from "../lesson/steps";
import { isLearnable } from "../pathway/model";

export const AGES = ["4-5", "5-6", "6-8", "9+"] as const;
export type Age = (typeof AGES)[number];
/** Starting values, PROPOSAL (DR-003): minutes before a rest is offered, exercises in the short review. Not limits. */
export const RHYTHM: Record<Age, { minutes: number; review: number }> = {
  "4-5": { minutes: 8, review: 4 }, "5-6": { minutes: 10, review: 5 }, "6-8": { minutes: 15, review: 6 }, "9+": { minutes: 20, review: 8 },
};
const box = (name: string) => `et-${name}:${source.dbName ?? "main"}`;
function read(name: string): string | null {
  try {
    return localStorage.getItem(box(name));
  } catch {
    return null;
  }
}
function write(name: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(box(name));
    else localStorage.setItem(box(name), v);
  } catch {
    /* private mode: the choice lasts until the page is closed */
  }
}
export const readAge = (): Age | null => AGES.find((a) => a === read("age")) ?? null;
export const saveAge = (a: Age | null) => write("age", a);
export const rhythm = () => RHYTHM[readAge() ?? "5-6"];

const day = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const reviewedToday = (now = new Date()) => read("today") === day(now);
export const markReviewed = (now = new Date()) => write("today", day(now));

/** Exercises the app can check, that need no text or paper beside them. */
const quick = (e: Exercise) => e.type !== "short_written_response" && e.type !== "passage_response" && !["build_sentence", "write_sentence", "write"].includes(e.interaction ?? "");

/**
 * Today's short review: from finished lessons only, the lesson that has rested longest first, one exercise from each before a second one
 * from any (so different things alternate). Within a lesson, the exercise that has rested longest.
 */
export function todaysReview(b: ContentBundle, f: Facts, n: number): Exercise[] {
  const queues = b.lessons
    .filter((l) => isTeachingLesson(l) && isLearnable(l) && lessonState(f, l.lesson_id) === "done")
    .map((l) => {
      const list = b.exercises.filter((e) => e.lesson_id === l.lesson_id && quick(e)).map((e) => ({ e, at: f.when.get(e.exercise_id) ?? "" })).sort((x, y) => x.at.localeCompare(y.at));
      return { list, at: list.map((x) => x.at).reduce((x, y) => (x > y ? x : y), "") };
    })
    .filter((q) => q.list.length)
    .sort((x, y) => x.at.localeCompare(y.at));
  const out: Exercise[] = [];
  const kinds = new Set<string>();
  for (let round = 0; out.length < n && queues.some((q) => q.list.length); round++)
    for (const q of queues) {
      if (out.length >= n || !q.list.length) continue;
      const other = q.list.findIndex((x) => !kinds.has(x.e.interaction ?? ""));
      const [x] = q.list.splice(Math.max(other, 0), 1);
      if (kinds.size > 3) kinds.clear();
      kinds.add(x.e.interaction ?? "");
      out.push(x.e);
    }
  return out;
}

/** The printed word the learner had to read to answer. */
export const wordRead = (e: Exercise): string | null => (e.target?.kind === "word" ? e.target.text.toLowerCase() : null);
/** Words read correctly at least once, newest first. */
export function wordsRead(b: ContentBundle, rows: Attempt[]): string[] {
  const of = new Map(b.exercises.map((e) => [e.exercise_id, wordRead(e)]));
  const at = new Map<string, string>();
  for (const r of rows) {
    const w = r.is_correct === true ? of.get(r.exercise_id) : null;
    if (w && b.lexicon?.[w] && !at.has(w)) at.set(w, r.created_at);
  }
  return [...at].sort((x, y) => y[1].localeCompare(x[1])).map(([w]) => w);
}
