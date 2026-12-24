// Pure pathway model derived from a validated ContentBundle. No curriculum is hardcoded here:
// everything shown comes from the bundle. Status rule (FR-01): only "published" can be learned (the draft preview build differs).
import { source } from "../content/source";
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";

type Stage = ContentBundle["stages"][number];
type Lesson = ContentBundle["lessons"][number];

export const isLearnable = (s: { status: string }) => source.learnable.includes(s.status);

export function orderedStages(b: ContentBundle): Stage[] {
  return [...b.stages].sort((a, c) => a.order - c.order);
}

export function lessonsOfStage(b: ContentBundle, stageId: string): Lesson[] {
  return b.lessons.filter((l) => l.stage_id === stageId).sort((a, c) => a.order - c.order);
}

export const findStage = (b: ContentBundle, id: string) => b.stages.find((s) => s.stage_id === id);
export const findLesson = (b: ContentBundle, id: string) => b.lessons.find((l) => l.lesson_id === id);

/** Previous/next among learnable lessons of the same stage. */
export function neighbours(b: ContentBundle, lessonId: string): { prev?: Lesson; next?: Lesson } {
  const l = findLesson(b, lessonId);
  if (!l) return {};
  const list = lessonsOfStage(b, l.stage_id).filter(isLearnable);
  const i = list.findIndex((x) => x.lesson_id === lessonId);
  if (i < 0) return {};
  return { prev: list[i - 1], next: list[i + 1] };
}

/** The lesson after this one on the pathway: in the same stage, else the first open lesson of a later stage. */
export function nextOnPathway(b: ContentBundle, lessonId: string): Lesson | undefined {
  const all = orderedStages(b).filter(isLearnable).flatMap((s) => lessonsOfStage(b, s.stage_id).filter(isLearnable));
  const i = all.findIndex((l) => l.lesson_id === lessonId);
  return i < 0 ? undefined : all[i + 1];
}

/** "Viết chữ" is found by "viet chu": learners and adults often type without the marks. */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

/** Search index: published lesson titles only. Draft/in_review/blocked titles, objectives, blocks,
 * metadata and QA data are never indexed (FR-10). Vocabulary is not indexed (gap G-05). */
export function searchLessons(b: ContentBundle, query: string): Lesson[] {
  const q = fold(query.trim());
  if (!q) return [];
  return b.lessons
    .filter(isLearnable)
    .filter((l) => fold(l.title).includes(q) || fold(l.title_vi ?? "").includes(q))
    .sort((a, c) => a.stage_id.localeCompare(c.stage_id) || a.order - c.order);
}
