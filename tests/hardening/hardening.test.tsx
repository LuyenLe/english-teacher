// @vitest-environment jsdom
// TU-07 hardening tests: one or more per Minor fixed (TU-03 m-1, m-2, m-4; TU-06 minor 1-4).
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadBundle, loadDefaultBundle } from "../../apps/web/src/content/load";
import { parseHash } from "../../apps/web/src/router";
import { createStore } from "../../apps/web/src/progress/store";
import { IndexedDbAttemptRepository, IndexedDbProgressRepository, InMemoryProgressRepository, ProgressService, RecordingAttemptRepository, openLocalDb } from "../../packages/progress/src";
import { InMemoryAttemptRepository } from "../../packages/exercise-engine/src";
import type { Attempt } from "../../packages/content-schema/src/schemas";
import pathway from "../../content/synthetic/pathway-fixture.json";

const go = (hash: string) => act(async () => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent("hashchange")); });
const mount = (load = loadDefaultBundle()) => render(<I18nProvider initial="en"><App load={load} /></I18nProvider>);
const att = (id: string, at = "2026-01-01T00:00:00.000Z"): Attempt => ({ attempt_id: id, learner_id: "learner-local", exercise_id: "ex-synth-1", submitted_answer: ["opt-a"], is_correct: true, score: null, feedback_id: null, created_at: at });
let n = 0;
const dbName = () => `hardening-db-${++n}`;
beforeEach(() => { window.location.hash = ""; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("TU-03 m-1: malformed %-escape in the URL", () => {
  it("parseHash does not throw and returns notfound", () => {
    for (const h of ["#/lesson/%E0%A4%A", "#/stage/%", "#/exercise/%zz"]) expect(parseHash(h)).toEqual({ name: "notfound" });
    expect(parseHash("#/lesson/lesson%2Dsynth-a1")).toEqual({ name: "lesson", id: "lesson-synth-a1" });
  });
  it("the app shows the not-found page instead of a blank screen", async () => {
    mount();
    await go("#/lesson/%E0%A4%A");
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not found/i);
  });
});

describe("TU-03 m-2: <html lang> follows the locale", () => {
  it("is en at start and vi after switching", () => {
    mount();
    expect(document.documentElement.lang).toBe("en");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "vi" } });
    expect(document.documentElement.lang).toBe("vi");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "en" } });
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("TU-03 m-4: fixture banner on the data-error page", () => {
  it("invalid synthetic content shows the alert AND the fixture banner, still no content", () => {
    const bad = structuredClone(pathway) as typeof pathway;
    bad.lessons[0].stage_id = "nope";
    mount(loadBundle(bad));
    expect(screen.getByRole("alert").textContent).toMatch(/failed validation/);
    expect(screen.getByRole("note").textContent).toContain("FIXTURE – NOT EDUCATIONAL CONTENT");
    expect(screen.queryByText(/PLACEHOLDER stage/)).toBeNull();
  });
  it("garbage input shows no banner (label unknown) and does not throw", () => {
    mount(loadBundle(null));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("note")).toBeNull();
  });
});

describe("TU-06 minor 1: IndexedDB open failure falls back to memory with a warning", () => {
  it("open rejects -> persistent=false, attempts still work in memory", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(indexedDB, "open").mockImplementation(() => { throw new Error("blocked by browser"); });
    const store = createStore((e) => (e === "ex-synth-1" ? "lesson-synth-a1" : null), dbName());
    await store.ready;
    expect(store.persistent).toBe(false);
    await store.attempts.add(att("a1"));
    expect(await store.attempts.listByLearner("learner-local")).toHaveLength(1);
    expect((await store.service.lastActiveLesson())?.attempts).toBe(1);
  });
  it("the UI shows the not-persistent warning on the review page", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.resetModules();
    vi.spyOn(indexedDB, "open").mockImplementation(() => { throw new Error("blocked by browser"); });
    const { App: FreshApp } = await import("../../apps/web/src/App");
    const { I18nProvider: P } = await import("../../apps/web/src/i18n/I18nContext");
    const { loadDefaultBundle: ld } = await import("../../apps/web/src/content/load");
    render(<P initial="en"><FreshApp load={ld()} /></P>);
    await go("#/review");
    expect(await screen.findByText(/will be lost when the page is reloaded/)).toBeTruthy();
  });
  it("healthy open stays persistent", async () => {
    const store = createStore(() => null, dbName());
    await store.ready;
    expect(store.persistent).toBe(true);
  });
});

describe("TU-06 minor 2: a corrupt record does not break Review", () => {
  it("valid attempts are listed, the corrupt one is skipped and counted", async () => {
    const name = dbName();
    const db = openLocalDb(name);
    const repo = new IndexedDbAttemptRepository(db);
    await repo.add(att("good-1"));
    await (await db).put("attempts", { attempt_id: "bad-1", learner_id: "learner-local", exercise_id: 42 }); // fails schema
    const rows = await repo.listByLearner("learner-local");
    expect(rows.map((r) => r.attempt_id)).toEqual(["good-1"]);
    expect(repo.skipped).toBe(1);
    expect(await repo.listByExercise("learner-local", "ex-synth-1")).toHaveLength(1);
  });
  it("a corrupt progress record is skipped instead of failing resume", async () => {
    const db = openLocalDb(dbName());
    const pr = new IndexedDbProgressRepository(db);
    await pr.put({ learner_id: "learner-local", lesson_id: "l1", status: "in_progress", attempts: 1, best_score: null, last_score: null, last_activity: "2026-01-01T00:00:00.000Z", mastery_state: "not_evaluated" });
    await (await db).put("progress", { learner_id: "learner-local", lesson_id: "l2", status: "bogus" });
    expect((await pr.listByLearner("learner-local")).map((p) => p.lesson_id)).toEqual(["l1"]);
  });
  it("Review page renders the good rows and a visible notice about skipped records", async () => {
    vi.resetModules();
    const { createStore: cs } = await import("../../apps/web/src/progress/store");
    const probe = cs(() => null); // default DB name = the one the singleton opens
    await probe.ready;
    await probe.attempts.add(att("good-ui"));
    const raw = await openLocalDb();
    await raw.put("attempts", { attempt_id: "bad-ui", learner_id: "learner-local", exercise_id: 42 });
    raw.close();
    const { App: A } = await import("../../apps/web/src/App");
    const { I18nProvider: P } = await import("../../apps/web/src/i18n/I18nContext");
    const { loadDefaultBundle: ld } = await import("../../apps/web/src/content/load");
    render(<P initial="en"><A load={ld()} /></P>);
    await go("#/review");
    await waitFor(() => expect(screen.getByRole("table")).toBeTruthy());
    expect(screen.queryByText("Saved progress could not be read.")).toBeNull();
    expect(screen.getByText(/Unreadable saved record\(s\) were skipped:/)).toBeTruthy();
  });
});

describe("TU-06 minor 3: concurrent progress updates are not lost", () => {
  it("3 concurrent recordAttempt -> attempts = 3 (in-memory and IndexedDB)", async () => {
    const mem = new ProgressService(new InMemoryProgressRepository());
    await Promise.all([mem.recordAttempt("l1"), mem.recordAttempt("l1"), mem.recordAttempt("l1")]);
    expect((await mem.listProgress())[0].attempts).toBe(3);
    const idb = new ProgressService(new IndexedDbProgressRepository(openLocalDb(dbName())));
    await Promise.all([idb.recordAttempt("l1"), idb.recordLessonVisit("l1"), idb.recordAttempt("l1")]);
    expect((await idb.listProgress())[0].attempts).toBe(2);
  });
  it("a failing touch does not block later touches", async () => {
    const repo = new InMemoryProgressRepository();
    let fail = true;
    const orig = repo.put.bind(repo);
    repo.put = async (p) => { if (fail) { fail = false; throw new Error("disk"); } return orig(p); };
    const s = new ProgressService(repo);
    await expect(s.recordAttempt("l1")).rejects.toThrow();
    await s.recordAttempt("l1");
    expect((await s.listProgress())[0].attempts).toBe(1);
  });
});

describe("TU-06 minor 4: failed progress update does not make the attempt look unsaved", () => {
  it("add() resolves once the attempt is stored, even if progress update fails; exactly 1 attempt exists", async () => {
    const inner = new InMemoryAttemptRepository();
    const failing = new InMemoryProgressRepository();
    failing.put = async () => { throw new Error("progress store down"); };
    const seen: unknown[] = [];
    const rec = new RecordingAttemptRepository(inner, new ProgressService(failing), () => "lesson-1", (e) => seen.push(e));
    await expect(rec.add(att("a1"))).resolves.toBeUndefined();
    expect(await inner.listByLearner("learner-local")).toHaveLength(1);
    expect(seen).toHaveLength(1);
  });
  it("a failure of the attempt store itself still rejects (nothing saved, retry is correct)", async () => {
    const inner = new InMemoryAttemptRepository();
    inner.add = async () => { throw new Error("quota"); };
    const rec = new RecordingAttemptRepository(inner, new ProgressService(new InMemoryProgressRepository()), () => "lesson-1");
    await expect(rec.add(att("a1"))).rejects.toThrow("quota");
  });
});
