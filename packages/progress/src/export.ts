// Learner-initiated export of local progress as JSON (CEO decision 5, TU-11 [APPROVED]). Export only: there is no import.
// Nothing is sent anywhere; the file is produced in the browser when the learner presses the export button.
import type { Attempt, LearnerProgress } from "../../content-schema/src/schemas";
import type { ProgressService } from "./service";
import type { AttemptRepository } from "../../exercise-engine/src/repository";

export const EXPORT_FORMAT = "english-teacher.progress-export" as const;
export const EXPORT_VERSION = 1 as const;

export interface ProgressExport {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exported_at: string;
  learner_id: string;
  learner_progress: LearnerProgress[];
  attempts: Attempt[];
}

/** Pure builder: stable ordering (by lesson_id; by created_at then attempt_id) so equal data gives equal files. */
export function buildProgressExport(learnerId: string, progress: LearnerProgress[], attempts: Attempt[], now: Date): ProgressExport {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exported_at: now.toISOString(),
    learner_id: learnerId,
    learner_progress: [...progress].sort((a, b) => a.lesson_id.localeCompare(b.lesson_id)),
    attempts: [...attempts].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.attempt_id.localeCompare(b.attempt_id)),
  };
}

export async function exportProgress(service: ProgressService, attempts: AttemptRepository, now: Date = new Date()): Promise<ProgressExport> {
  const [p, a] = await Promise.all([service.listProgress(), attempts.listByLearner(service.learnerId)]);
  return buildProgressExport(service.learnerId, p, a, now);
}

export const exportFileName = (now: Date) => `english-teacher-progress-${now.toISOString().slice(0, 10)}.json`;
