import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { buildProgressExport, exportFileName, exportProgress, EXPORT_FORMAT, InMemoryProgressRepository, ProgressService } from "../../packages/progress/src";
import { InMemoryAttemptRepository } from "../../packages/exercise-engine/src";
import type { Attempt } from "../../packages/content-schema/src/schemas";

const att = (id: string, at: string): Attempt => ({ attempt_id: id, learner_id: "learner-local", exercise_id: "ex-1", submitted_answer: "x", is_correct: null, score: null, feedback_id: null, created_at: at });

describe("progress export (CEO decision 5): export only, learner-initiated", () => {
  it("builds a deterministic, sorted document with format and version", () => {
    const d = buildProgressExport("learner-local", [], [att("b", "2026-01-02T00:00:00.000Z"), att("a", "2026-01-01T00:00:00.000Z")], new Date("2026-02-03T04:05:06.000Z"));
    expect(d.format).toBe(EXPORT_FORMAT);
    expect(d.version).toBe(1);
    expect(d.exported_at).toBe("2026-02-03T04:05:06.000Z");
    expect(d.attempts.map((a) => a.attempt_id)).toEqual(["a", "b"]);
    expect(exportFileName(new Date("2026-02-03T04:05:06.000Z"))).toBe("english-teacher-progress-2026-02-03.json");
  });
  it("exports what the service and attempt repository hold, and the result is valid JSON that round-trips", async () => {
    const service = new ProgressService(new InMemoryProgressRepository());
    const attempts = new InMemoryAttemptRepository();
    await service.markLessonCompleted("l1");
    await attempts.add(att("a1", "2026-01-01T00:00:00.000Z"));
    const d = await exportProgress(service, attempts, new Date("2026-02-03T00:00:00.000Z"));
    expect(d.learner_progress).toHaveLength(1);
    expect(d.learner_progress[0].status).toBe("completed");
    expect(d.attempts).toHaveLength(1);
    expect(JSON.parse(JSON.stringify(d))).toEqual(d);
  });
  it("an empty store exports empty arrays (not an error)", async () => {
    const d = await exportProgress(new ProgressService(new InMemoryProgressRepository()), new InMemoryAttemptRepository());
    expect(d.learner_progress).toEqual([]);
    expect(d.attempts).toEqual([]);
  });
});
