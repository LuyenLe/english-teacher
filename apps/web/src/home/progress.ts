// Plain facts for the learner's map. Counts only: no score, no mastery, no recommendation from results (CEO Q-03).
import { useEffect, useState } from "react";
import type { Attempt, ContentBundle, Exercise, Lesson, LearnerProgress, Stage } from "../../../../packages/content-schema/src/schemas";
import { store } from "../progress/singleton";
import { isLearnable, lessonsOfStage, orderedStages } from "../pathway/model";

export type LessonState = "done" | "doing" | "new";
/** "sofar": every lesson that is ready is finished, but the stage has more lessons to come. Never called finished. */
export type StageState = "done" | "sofar" | "current" | "open" | "closed";
export interface Facts { progress: Map<string, LearnerProgress>; tried: Set<string>; solved: Set<string>; last: LearnerProgress | null; /** last try of each exercise */ when: Map<string, string>; rows: Attempt[] }

export function useFacts(): Facts | null {
  const [f, setF] = useState<Facts | null>(null);
  useEffect(() => {
    let live = true;
    const empty = { progress: new Map(), tried: new Set<string>(), solved: new Set<string>(), last: null, when: new Map<string, string>(), rows: [] };
    Promise.all([store.service.listProgress(), store.attempts.listByLearner(store.service.learnerId), store.service.lastActiveLesson()]).then(
      ([p, a, last]: [LearnerProgress[], Attempt[], LearnerProgress | null]) =>
        live && setF({ progress: new Map(p.map((x) => [x.lesson_id, x])), tried: new Set(a.map((x) => x.exercise_id)), solved: new Set(a.filter((x) => x.is_correct !== false).map((x) => x.exercise_id)), last, rows: a, when: a.reduce((m, x) => m.set(x.exercise_id, [m.get(x.exercise_id) ?? "", x.created_at].sort()[1]), new Map<string, string>()) }),
      () => live && setF(empty),
    );
    return () => {
      live = false;
    };
  }, []);
  return f;
}

export const openLessons = (b: ContentBundle, s: Stage): Lesson[] => (isLearnable(s) ? lessonsOfStage(b, s.stage_id).filter(isLearnable) : []);
export const lessonState = (f: Facts | null, id: string): LessonState => {
  const s = f?.progress.get(id)?.status;
  return s === "completed" ? "done" : s === "in_progress" ? "doing" : "new";
};

/** The lesson to open next: the one the learner was in, else the first one not finished, in the order of the pathway. */
export function nextLesson(b: ContentBundle, f: Facts | null): Lesson | null {
  const all = orderedStages(b).flatMap((s) => openLessons(b, s));
  const last = f?.last && all.find((l) => l.lesson_id === f.last!.lesson_id);
  if (last && lessonState(f, last.lesson_id) !== "done") return last;
  const from = last ? all.indexOf(last) + 1 : 0;
  return all.slice(from).find((l) => lessonState(f, l.lesson_id) !== "done") ?? all.find((l) => lessonState(f, l.lesson_id) !== "done") ?? null;
}

export function stageState(b: ContentBundle, f: Facts | null, s: Stage, next: Lesson | null): StageState {
  const lessons = openLessons(b, s);
  if (!lessons.length) return "closed";
  if (next?.stage_id === s.stage_id) return "current";
  if (!lessons.every((l) => lessonState(f, l.lesson_id) === "done")) return "open";
  return s.planned_lessons?.length || lessons.length < lessonsOfStage(b, s.stage_id).length ? "sofar" : "done";
}

export type Skill = "reading" | "spelling" | "writing" | "comprehension";
/** Each exercise counts for one skill, the most demanding one it trains. */
export function skillOf(e: Exercise): Skill | null {
  const has = (p: string) => e.skill_tags.some((t) => t.startsWith(p));
  if (e.type === "short_written_response" || e.interaction === "write_sentence") return "writing";
  if (has("comprehension.literal") || has("comprehension.sequencing") || has("comprehension.vocabulary")) return "comprehension";
  if (has("phonics.encoding") || has("writing.spelling")) return "spelling";
  if (has("decoding.") || has("phonics.") || has("reading.") || has("phonemic.")) return "reading";
  return null;
}
export function skillCounts(b: ContentBundle, f: Facts | null): Record<Skill, { done: number; all: number }> {
  const out = { reading: { done: 0, all: 0 }, spelling: { done: 0, all: 0 }, writing: { done: 0, all: 0 }, comprehension: { done: 0, all: 0 } };
  const open = new Set(orderedStages(b).flatMap((s) => openLessons(b, s)).map((l) => l.lesson_id));
  for (const e of b.exercises) {
    const k = skillOf(e);
    if (!k || (e.lesson_id && !open.has(e.lesson_id))) continue;
    out[k].all++;
    if (f?.solved.has(e.exercise_id)) out[k].done++;
  }
  return out;
}
