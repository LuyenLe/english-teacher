import { InMemoryAttemptRepository, type AttemptRepository } from "../../../../packages/exercise-engine/src";
import { InMemoryProgressRepository, IndexedDbAttemptRepository, IndexedDbProgressRepository, ProgressService, RecordingAttemptRepository, openLocalDb, type ProgressRepository } from "../../../../packages/progress/src";
import type { ContentBundle, LearnerProgress } from "../../../../packages/content-schema/src/schemas";

export interface Store {
  /** false = IndexedDB unavailable or failed to open; data then lives only until reload. Updates when `ready` settles. */
  persistent: boolean;
  /** Settles (never rejects) once the IndexedDB open attempt has finished; `persistent` is final after that. */
  ready: Promise<void>;
  attempts: AttemptRepository;
  service: ProgressService;
  /** Corrupt attempt records skipped by the latest listing (TU-06 minor 2). */
  skippedRecords(): number;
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

/**
 * IndexedDB when it opens; otherwise in-memory with persistent=false (TU-06 minor 1: covers an open that rejects, not
 * only a missing indexedDB). Every call waits for the open attempt, so the choice is made once and is consistent.
 */
export function createStore(lessonOf: (exerciseId: string) => string | null, dbName?: string): Store {
  const memAttempts = new InMemoryAttemptRepository();
  const memProgress = new InMemoryProgressRepository();
  let idbAttempts: IndexedDbAttemptRepository | null = null;
  const store = { persistent: typeof indexedDB !== "undefined" } as Store;

  const opened: Promise<{ attempts: AttemptRepository; progress: ProgressRepository }> = (async () => {
    if (typeof indexedDB === "undefined") return { attempts: memAttempts, progress: memProgress };
    try {
      const db = openLocalDb(dbName);
      await db; // surfaces an open failure here
      idbAttempts = new IndexedDbAttemptRepository(db);
      return { attempts: idbAttempts, progress: new IndexedDbProgressRepository(db) };
    } catch (e) {
      console.warn("IndexedDB could not be opened; falling back to in-memory storage", e);
      store.persistent = false;
      return { attempts: memAttempts, progress: memProgress };
    }
  })();

  const attemptRepo: AttemptRepository = {
    add: async (a) => (await opened).attempts.add(a),
    listByExercise: async (l, e) => (await opened).attempts.listByExercise(l, e),
    listByLearner: async (l) => (await opened).attempts.listByLearner(l),
  };
  const progressRepo: ProgressRepository = {
    get: async (l, s) => (await opened).progress.get(l, s),
    put: async (p: LearnerProgress) => (await opened).progress.put(p),
    listByLearner: async (l) => (await opened).progress.listByLearner(l),
  };
  const service = new ProgressService(progressRepo);
  store.service = service;
  store.attempts = new RecordingAttemptRepository(attemptRepo, service, lessonOf);
  store.ready = opened.then(() => undefined);
  store.skippedRecords = () => idbAttempts?.skipped ?? 0;
  return store;
}
