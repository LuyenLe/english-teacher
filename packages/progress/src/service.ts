// Records raw progress facts only. No mastery rule, no score formula, no completion rule, no recommendation (CEO Q-03).
// - status becomes "in_progress" when a lesson is opened or an attempt is recorded. "completed" is set ONLY by
//   markLessonCompleted (learner presses "Complete" after viewing all content; CEO decision 4, TU-09, P-2). It never
//   depends on score or attempts, and later visits/attempts never revert it.
// - best_score / last_score stay null (no scoring rule); mastery_state is always "not_evaluated".
import type { Attempt, LearnerProgress } from "../../content-schema/src/schemas";
import type { AttemptRepository } from "../../exercise-engine/src/repository";
import type { ProgressRepository } from "./repository";

export const LOCAL_LEARNER = "learner-local"; // the single local profile (CEO Q-05); same value as TU-05 LOCAL_LEARNER_ID

export class ProgressService {
  constructor(
    private progress: ProgressRepository,
    private now: () => Date = () => new Date(),
    readonly learnerId = LOCAL_LEARNER,
  ) {}

  // Serialises read-modify-write so concurrent touches in this page do not lose updates (TU-06 minor 3).
  // Not a cross-tab lock: two tabs writing the same lesson at once can still race (documented limitation).
  private queue: Promise<unknown> = Promise.resolve();
  private touch(lessonId: string, addAttempts: number, complete = false): Promise<LearnerProgress> {
    const run = this.queue.then(() => this.touchNow(lessonId, addAttempts, complete));
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async touchNow(lessonId: string, addAttempts: number, complete = false): Promise<LearnerProgress> {
    const prev = await this.progress.get(this.learnerId, lessonId);
    const next: LearnerProgress = {
      learner_id: this.learnerId,
      lesson_id: lessonId,
      status: complete || prev?.status === "completed" ? "completed" : "in_progress",
      attempts: (prev?.attempts ?? 0) + addAttempts,
      best_score: prev?.best_score ?? null,
      last_score: prev?.last_score ?? null,
      last_activity: this.now().toISOString(),
      mastery_state: "not_evaluated",
    };
    await this.progress.put(next);
    return next;
  }

  recordLessonVisit(lessonId: string) {
    return this.touch(lessonId, 0);
  }

  /** Learner-initiated completion. Idempotent. Leaves scores untouched (no scoring rule). */
  markLessonCompleted(lessonId: string) {
    return this.touch(lessonId, 0, true);
  }

  async getLessonProgress(lessonId: string): Promise<LearnerProgress | null> {
    return this.progress.get(this.learnerId, lessonId);
  }

  recordAttempt(lessonId: string) {
    return this.touch(lessonId, 1);
  }

  /** Resume target: the lesson with the latest last_activity. A plain read, not a recommendation. */
  async lastActiveLesson(): Promise<LearnerProgress | null> {
    const rows = (await this.progress.listByLearner(this.learnerId)).filter((r) => r.last_activity !== null);
    rows.sort((a, b) => (b.last_activity as string).localeCompare(a.last_activity as string));
    return rows[0] ?? null;
  }

  listProgress() {
    return this.progress.listByLearner(this.learnerId);
  }
}

/** Decorates an AttemptRepository so each stored attempt also bumps LearnerProgress of its lesson (when known). */
export class RecordingAttemptRepository implements AttemptRepository {
  constructor(
    private inner: AttemptRepository,
    private service: ProgressService,
    private lessonOf: (exerciseId: string) => string | null,
    private onProgressError: (e: unknown) => void = (e) => console.warn("Progress update failed after the attempt was saved", e),
  ) {}
  async add(attempt: Attempt): Promise<void> {
    await this.inner.add(attempt);
    const lesson = this.lessonOf(attempt.exercise_id);
    // The attempt is already stored. If the derived progress update fails, resolve anyway (reported via onProgressError)
    // so the UI does not tell the learner to retry and create a duplicate attempt (TU-06 minor 4).
    if (lesson) {
      try {
        await this.service.recordAttempt(lesson);
      } catch (e) {
        this.onProgressError(e);
      }
    }
  }
  listByExercise(learnerId: string, exerciseId: string) {
    return this.inner.listByExercise(learnerId, exerciseId);
  }
  listByLearner(learnerId: string) {
    return this.inner.listByLearner(learnerId);
  }
}

export type ReviewRow = { attempt_id: string; exercise_id: string; created_at: string; result: "correct" | "incorrect" | "not_checked" };

/** Review list: attempts as recorded, newest first, with the raw is_correct. No filtering, ranking or suggestion. */
export function toReviewRows(attempts: Attempt[]): ReviewRow[] {
  return [...attempts]
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.attempt_id.localeCompare(a.attempt_id))
    .map((a) => ({
      attempt_id: a.attempt_id,
      exercise_id: a.exercise_id,
      created_at: a.created_at,
      result: a.is_correct === true ? "correct" : a.is_correct === false ? "incorrect" : "not_checked",
    }));
}
