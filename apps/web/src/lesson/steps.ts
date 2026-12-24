// Turns a lesson into the steps of the teaching screen, grouped into the phases the learner sees.
import type { ContentBlock, ContentBundle, Exercise, Lesson } from "../../../../packages/content-schema/src/schemas";
import { exerciseIdOf, orderedBlocks } from "../player/blocks";

export type PhaseKey = "teach" | "review" | "guided" | "independent" | "reading" | "writing" | "check";
export interface Step {
  id: string;
  phase: PhaseKey;
  block: ContentBlock;
  exercise: Exercise | null;
}
export interface PhaseRun {
  phase: PhaseKey;
  from: number;
  to: number;
}

const PHASE: Record<string, PhaseKey> = {
  intro: "teach", teach: "teach", worked_example: "teach", review: "review", guided: "guided", independent: "independent",
  reading: "reading", writing: "writing", assessment: "check", summary: "check",
};

/** Lessons written for the teaching screen name a view for every block; other content uses the plain block player. */
export const isTeachingLesson = (l: Lesson) => l.blocks.length > 0 && l.blocks.every((k) => typeof k.metadata.view === "string" || typeof k.metadata.phase === "string");

export function lessonSteps(b: ContentBundle, l: Lesson): Step[] {
  const blocks = orderedBlocks(l);
  return blocks.map((block, i) => {
    const id = exerciseIdOf(block);
    const exercise = id ? (b.exercises.find((e) => e.exercise_id === id) ?? null) : null;
    const own = String(block.metadata.phase);
    // The welcome screen belongs to whatever comes first.
    const phase = PHASE[own === "intro" && blocks[i + 1] ? String(blocks[i + 1].metadata.phase) : own] ?? "teach";
    return { id: block.block_id, phase, block, exercise };
  });
}

export function phaseRuns(steps: Step[]): PhaseRun[] {
  const runs: PhaseRun[] = [];
  steps.forEach((s, i) => {
    const last = runs[runs.length - 1];
    if (last && last.phase === s.phase) last.to = i;
    else runs.push({ phase: s.phase, from: i, to: i });
  });
  return runs;
}

/** Stable shuffle: the same exercise and round always give the same order, so the answer has no fixed place to learn. */
export function shuffled<T>(items: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + i;
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The right-hand column of a matching task. Never row by row in line with the answers: that would show the solution before the learner starts. */
export function matchColumn(ex: Exercise, round: number): NonNullable<Exercise["options"]> {
  const col = shuffled(ex.options!, `${ex.exercise_id}/${round}`);
  const solved = ex.items!.every((_, i) => ex.answer_key!.includes(`${i}:${col[i]?.id}`));
  return solved ? [...col.slice(1), col[0]] : col;
}

const plain = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");

export type SpellingNote = { kind: "too_few" | "too_many" } | { kind: "sound"; index: number; count: number };
/** Where a spelling first differs from the word, counted in SOUNDS (sh is one sound). null = nothing useful to say. */
export function spellingNote(answer: string, graphemes: string[]): SpellingNote | null {
  const got = plain(answer);
  if (!got || got === graphemes.join("")) return null;
  let at = 0;
  for (let i = 0; i < graphemes.length; i++) {
    const g = graphemes[i];
    if (at >= got.length) return { kind: "too_few" };
    if (got.slice(at, at + g.length) !== g) return { kind: "sound", index: i, count: graphemes.length };
    at += g.length;
  }
  return { kind: "too_many" };
}

export type SentenceNote = { kind: "word_count"; expected: number } | { kind: "word"; index: number } | { kind: "end_mark" };
export function sentenceNote(answer: string, sentence: string): SentenceNote | null {
  const a = answer.trim().split(/\s+/).filter(Boolean);
  const s = sentence.trim().split(/\s+/);
  if (a.length !== s.length) return { kind: "word_count", expected: s.length };
  const i = a.findIndex((w, n) => plain(w) !== plain(s[n]));
  if (i >= 0) return { kind: "word", index: i };
  return a.join(" ").toLowerCase() === s.join(" ").toLowerCase() ? null : { kind: "end_mark" };
}
export const missesCapital = (answer: string, sentence: string) => /^[A-Z]/.test(sentence) && /^[a-z]/.test(answer.trim());
