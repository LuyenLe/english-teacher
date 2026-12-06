import { InMemoryAttemptRepository, type AttemptRepository } from "../../../../packages/exercise-engine/src";
import { InMemoryProgressRepository, IndexedDbAttemptRepository, IndexedDbProgressRepository, ProgressService, RecordingAttemptRepository, openLocalDb } from "../../../../packages/progress/src";
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";

export interface Store {
  persistent: boolean; // false = IndexedDB unavailable, data lives only until reload
  attempts: AttemptRepository;
  service: ProgressService;
}

/** exercise id -> lesson id, from ContentBlock.metadata.exercise_id (gaps.md Q-6, [ĐỀ XUẤT]). */
export function lessonOfExercise(bundle: ContentBundle | null) {
  const map = new Map<string, string>();
  for (const l of bundle?.lessons ?? []) for (const b of l.blocks) {
    const id = (b.metadata as Record<string, unknown> | undefined)?.exercise_id;
    if (typeof id === "string") map.set(id, l.lesson_id);
  }
  return (exerciseId: string) => map.get(exerciseId) ?? null;
}

export function createStore(lessonOf: (exerciseId: string) => string | null, dbName?: string): Store {
  const persistent = typeof indexedDB !== "undefined";
  if (!persistent) {
    const service = new ProgressService(new InMemoryProgressRepository());
    return { persistent, service, attempts: new RecordingAttemptRepository(new InMemoryAttemptRepository(), service, lessonOf) };
  }
  const db = openLocalDb(dbName);
  const service = new ProgressService(new IndexedDbProgressRepository(db));
  return { persistent, service, attempts: new RecordingAttemptRepository(new IndexedDbAttemptRepository(db), service, lessonOf) };
}
