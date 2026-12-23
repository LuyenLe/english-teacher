import { Attempt, type Exercise } from "../../content-schema/src/schemas";
import { checkAnswer, type CheckOutcome } from "./check";
import type { AttemptRepository } from "./repository";

export const LOCAL_LEARNER_ID = "learner-local"; // single local profile (CEO Q-05)

export interface SubmitDeps {
  repo: AttemptRepository;
  learnerId?: string;
  now?: () => Date;
  newId?: () => string;
}

const defaultId = () => `att-${globalThis.crypto.randomUUID()}`;

/** Checks, then records one Attempt with raw results. score is always null (no scoring rule, CEO Q-03).
 *  Rejected submissions (FR-04 type, invalid exercise or submission) are not recorded. No retry limit is applied
 *  because retry_policy is UNKNOWN. */
export async function submitAnswer(ex: Exercise, answer: unknown, deps: SubmitDeps): Promise<{ outcome: CheckOutcome; attempt: Attempt | null }> {
  const outcome = checkAnswer(ex, answer);
  if (outcome.status === "rejected") return { outcome, attempt: null };
  const attempt = Attempt.parse({
    attempt_id: (deps.newId ?? defaultId)(),
    learner_id: deps.learnerId ?? LOCAL_LEARNER_ID,
    exercise_id: ex.exercise_id,
    submitted_answer: answer,
    is_correct: outcome.is_correct,
    score: null,
    feedback_id: outcome.feedback_id,
    created_at: (deps.now ?? (() => new Date()))().toISOString(),
  });
  await deps.repo.add(attempt);
  return { outcome, attempt };
}
