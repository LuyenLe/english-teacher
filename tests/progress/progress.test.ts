import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { Attempt } from "../../packages/content-schema/src/schemas";
import { InMemoryAttemptRepository } from "../../packages/exercise-engine/src";
import { submitAnswer } from "../../packages/exercise-engine/src";
import { IndexedDbAttemptRepository, IndexedDbProgressRepository, InMemoryProgressRepository, ProgressService, RecordingAttemptRepository, openLocalDb, toReviewRows } from "../../packages/progress/src";
import fixture from "../../content/synthetic/exercise-fixture.json";

let n = 0;
const dbName = () => `test-db-${++n}`;
const att = (id: string, ex: string, ok: boolean | null, at: string): Attempt => ({ attempt_id: id, learner_id: "learner-local", exercise_id: ex, submitted_answer: ["x"], is_correct: ok, score: null, feedback_id: null, created_at: at });

describe("IndexedDB repositories (fake-indexeddb)", () => {
  it("attempts survive closing and reopening the database (reload)", async () => {
    const name = dbName();
    const db1 = openLocalDb(name);
    await new IndexedDbAttemptRepository(db1).add(att("a1", "e1", false, "2026-01-01T00:00:00.000Z"));
    (await db1).close();
    const again = new IndexedDbAttemptRepository(openLocalDb(name));
    expect(await again.listByLearner("learner-local")).toHaveLength(1);
    expect(await again.listByExercise("learner-local", "e1")).toHaveLength(1);
    expect(await again.listByExercise("learner-local", "other")).toHaveLength(0);
  });
  it("attempts are append-only: duplicate attempt_id rejected; invalid record rejected", async () => {
    const r = new IndexedDbAttemptRepository(openLocalDb(dbName()));
    await r.add(att("a1", "e1", true, "2026-01-01T00:00:00.000Z"));
    await expect(r.add(att("a1", "e1", true, "2026-01-01T00:00:00.000Z"))).rejects.toThrow();
    await expect(r.add({ ...att("a2", "e1", true, "2026-01-01T00:00:00.000Z"), extra: 1 } as unknown as Attempt)).rejects.toThrow();
  });
  it("progress put/get/list; mastery_state must be not_evaluated", async () => {
    const name = dbName();
    const r = new IndexedDbProgressRepository(openLocalDb(name));
    const p = { learner_id: "learner-local", lesson_id: "l1", status: "in_progress" as const, attempts: 2, best_score: null, last_score: null, last_activity: "2026-01-01T00:00:00.000Z", mastery_state: "not_evaluated" as const };
    await r.put(p);
    expect(await r.get("learner-local", "l1")).toEqual(p);
    expect(await r.get("learner-local", "nope")).toBeNull();
    expect(await r.listByLearner("learner-local")).toHaveLength(1);
    await expect(r.put({ ...p, mastery_state: "mastered" } as never)).rejects.toThrow();
  });
});

describe("ProgressService", () => {
  const mk = () => {
    let t = 0;
    return new ProgressService(new InMemoryProgressRepository(), () => new Date(Date.UTC(2026, 0, 1, 0, 0, ++t)));
  };
  it("visit then attempts: in_progress, counts attempts, scores null, mastery not_evaluated, attempts alone never complete", async () => {
    const s = mk();
    await s.recordLessonVisit("l1");
    await s.recordAttempt("l1");
    const p = await s.recordAttempt("l1");
    expect(p).toMatchObject({ status: "in_progress", attempts: 2, best_score: null, last_score: null, mastery_state: "not_evaluated" });
    expect((await s.listProgress())[0].status).not.toBe("completed");
  });
  it("TU-09: markLessonCompleted sets completed regardless of score/attempts; idempotent; later visit/attempt keep it; scores stay null", async () => {
    const s = mk();
    expect(await s.getLessonProgress("l1")).toBeNull();
    const c = await s.markLessonCompleted("l1"); // no attempts at all
    expect(c).toMatchObject({ status: "completed", attempts: 0, best_score: null, last_score: null, mastery_state: "not_evaluated" });
    expect((await s.markLessonCompleted("l1")).status).toBe("completed");
    await s.recordLessonVisit("l1");
    expect((await s.recordAttempt("l1")).status).toBe("completed");
    expect((await s.getLessonProgress("l1"))?.attempts).toBe(1);
    expect((await s.recordLessonVisit("l2")).status).toBe("in_progress"); // other lessons unaffected
  });
  it("lastActiveLesson returns the most recent activity (resume), null when empty", async () => {
    const s = mk();
    expect(await s.lastActiveLesson()).toBeNull();
    await s.recordLessonVisit("l1");
    await s.recordLessonVisit("l2");
    await s.recordLessonVisit("l1");
    expect((await s.lastActiveLesson())?.lesson_id).toBe("l1");
  });
  it("RecordingAttemptRepository bumps progress only when the exercise maps to a lesson; end to end with the engine", async () => {
    const s = mk();
    const repo = new RecordingAttemptRepository(new InMemoryAttemptRepository(), s, (e) => (e === "ex-synth-single" ? "l1" : null));
    const ex = (fixture as any).exercises.find((e: any) => e.exercise_id === "ex-synth-single");
    const other = (fixture as any).exercises.find((e: any) => e.exercise_id === "ex-synth-typed");
    await submitAnswer(ex, "opt-a", { repo });
    await submitAnswer(other, "whatever", { repo });
    expect((await s.listProgress())).toHaveLength(1);
    expect((await s.listProgress())[0].attempts).toBe(1);
    expect(await repo.listByLearner("learner-local")).toHaveLength(2);
  });
});

describe("review rows", () => {
  it("lists every attempt newest first with raw result; no ranking fields", () => {
    const rows = toReviewRows([att("a", "e1", true, "2026-01-01T00:00:00.000Z"), att("b", "e2", false, "2026-01-03T00:00:00.000Z"), att("c", "e3", null, "2026-01-02T00:00:00.000Z")]);
    expect(rows.map((r) => [r.attempt_id, r.result])).toEqual([["b", "incorrect"], ["c", "not_checked"], ["a", "correct"]]);
    expect(Object.keys(rows[0]).sort()).toEqual(["attempt_id", "created_at", "exercise_id", "result"]);
  });
});

describe("scope guard (source scan of TU-06 code)", () => {
  const files = ["packages/progress/src", "apps/web/src/progress"].flatMap((d) => readdirSync(d).filter((f) => f !== "strings.ts").map((f) => `${d}/${f}`));
  const src = files.map((f) => readFileSync(f, "utf8")).join("\n");
  it("no network, telemetry, or mastery/recommendation logic", () => {
    expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|telemetry/i);
    expect(src).not.toMatch(/spaced|interval|threshold|ease_?factor|\brank\w*\s*\(/i);
    expect(src.match(/mastery_state:\s*"[^"]+"/g)?.every((m) => m.includes("not_evaluated"))).toBe(true);
  });
});
