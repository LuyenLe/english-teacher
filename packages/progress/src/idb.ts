// IndexedDB implementation via `idb` (ISC) per ADR-0001 D3. Local to this browser profile; never synchronised.
import { openDB, type IDBPDatabase } from "idb";
import { Attempt, LearnerProgress } from "../../content-schema/src/schemas";
import type { AttemptRepository } from "../../exercise-engine/src/repository";
import type { ProgressRepository } from "./repository";

export const DB_NAME = "english-teacher-local";
export const DB_VERSION = 1;

export function openLocalDb(name = DB_NAME): Promise<IDBPDatabase> {
  return openDB(name, DB_VERSION, {
    upgrade(db) {
      const a = db.createObjectStore("attempts", { keyPath: "attempt_id" });
      a.createIndex("by_learner", "learner_id");
      a.createIndex("by_learner_exercise", ["learner_id", "exercise_id"]);
      db.createObjectStore("progress", { keyPath: ["learner_id", "lesson_id"] });
    },
  });
}

export class IndexedDbAttemptRepository implements AttemptRepository {
  constructor(private db: Promise<IDBPDatabase>) {}
  async add(attempt: Attempt): Promise<void> {
    const a = Attempt.parse(attempt);
    // store.add (not put): a duplicate attempt_id is rejected, attempts are append-only.
    await (await this.db).add("attempts", a);
  }
  async listByExercise(learnerId: string, exerciseId: string): Promise<Attempt[]> {
    const rows = await (await this.db).getAllFromIndex("attempts", "by_learner_exercise", [learnerId, exerciseId]);
    return rows.map((r) => Attempt.parse(r));
  }
  async listByLearner(learnerId: string): Promise<Attempt[]> {
    const rows = await (await this.db).getAllFromIndex("attempts", "by_learner", learnerId);
    return rows.map((r) => Attempt.parse(r));
  }
}

export class IndexedDbProgressRepository implements ProgressRepository {
  constructor(private db: Promise<IDBPDatabase>) {}
  async get(learnerId: string, lessonId: string): Promise<LearnerProgress | null> {
    const r = await (await this.db).get("progress", [learnerId, lessonId]);
    return r ? LearnerProgress.parse(r) : null;
  }
  async put(progress: LearnerProgress): Promise<void> {
    await (await this.db).put("progress", LearnerProgress.parse(progress));
  }
  async listByLearner(learnerId: string): Promise<LearnerProgress[]> {
    const all = await (await this.db).getAll("progress");
    return all.filter((r) => r.learner_id === learnerId).map((r) => LearnerProgress.parse(r));
  }
}
