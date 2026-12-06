// Attempt persistence boundary. TU-05 owns only the INTERFACE and an in-memory implementation (tests).
// The IndexedDB implementation, LearnerProgress, resume and review belong to TU-06 (ADR-0001 D3).
import { Attempt } from "../../content-schema/src/schemas";

export interface AttemptRepository {
  add(attempt: Attempt): Promise<void>;
  listByExercise(learnerId: string, exerciseId: string): Promise<Attempt[]>;
  listByLearner(learnerId: string): Promise<Attempt[]>;
}

export class InMemoryAttemptRepository implements AttemptRepository {
  private rows: Attempt[] = [];
  async add(attempt: Attempt): Promise<void> {
    const a = Attempt.parse(attempt);
    if (this.rows.some((r) => r.attempt_id === a.attempt_id)) throw new Error(`duplicate attempt_id ${a.attempt_id}`);
    this.rows.push(structuredClone(a));
  }
  async listByExercise(learnerId: string, exerciseId: string): Promise<Attempt[]> {
    return structuredClone(this.rows.filter((r) => r.learner_id === learnerId && r.exercise_id === exerciseId));
  }
  async listByLearner(learnerId: string): Promise<Attempt[]> {
    return structuredClone(this.rows.filter((r) => r.learner_id === learnerId));
  }
}
