// LearnerProgress persistence boundary (TU-06, ADR-0001 D3). Raw records only (CEO Q-03): no mastery logic,
// no scoring, no recommendations. AttemptRepository itself lives in the TU-05 exercise-engine package.
import { LearnerProgress } from "../../content-schema/src/schemas";

export interface ProgressRepository {
  get(learnerId: string, lessonId: string): Promise<LearnerProgress | null>;
  put(progress: LearnerProgress): Promise<void>;
  listByLearner(learnerId: string): Promise<LearnerProgress[]>;
}

export class InMemoryProgressRepository implements ProgressRepository {
  private rows = new Map<string, LearnerProgress>();
  private key = (l: string, s: string) => JSON.stringify([l, s]);
  async get(learnerId: string, lessonId: string) {
    const r = this.rows.get(this.key(learnerId, lessonId));
    return r ? structuredClone(r) : null;
  }
  async put(progress: LearnerProgress) {
    const p = LearnerProgress.parse(progress);
    this.rows.set(this.key(p.learner_id, p.lesson_id), structuredClone(p));
  }
  async listByLearner(learnerId: string) {
    return structuredClone([...this.rows.values()].filter((r) => r.learner_id === learnerId));
  }
}
