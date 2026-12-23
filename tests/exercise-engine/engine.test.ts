import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ContentBundle, validateBundle, type Exercise } from "../../packages/content-schema/src";
import { InMemoryAttemptRepository, checkAnswer, selectFeedback, submitAnswer } from "../../packages/exercise-engine/src";
import fixture from "../../content/synthetic/exercise-fixture.json";

const bundle = ContentBundle.parse(fixture);
const ex = (id: string): Exercise => bundle.exercises.find((e) => e.exercise_id === id)!;
const verdict = (id: string, a: unknown) => {
  const o = checkAnswer(ex(id), a);
  return o.status === "checked" ? o.is_correct : o.status === "rejected" ? `rejected:${o.code}` : "not_checkable";
};
const mk = (over: Partial<Exercise>): Exercise => ({ ...ex("ex-synth-single"), ...over }) as Exercise;

describe("fixture", () => {
  it("is synthetic, labelled and passes the TU-02 validator", () => {
    expect(validateBundle(fixture)).toEqual([]);
    expect(bundle.label).toBe("FIXTURE – NOT EDUCATIONAL CONTENT");
    expect(new Set(bundle.exercises.map((e) => e.type)).size).toBe(7);
  });
});

describe("single_choice", () => {
  it("correct", () => expect(verdict("ex-synth-single", "opt-b")).toBe(true));
  it("incorrect", () => expect(verdict("ex-synth-single", "opt-a")).toBe(false));
  it("boundary: unknown id, empty string, array, undefined are rejected", () => {
    for (const a of ["opt-zzz", "", ["opt-b"], undefined, null, 1]) expect(verdict("ex-synth-single", a)).toBe("rejected:INVALID_SUBMISSION");
  });
  it("boundary: key with 2 entries is an invalid exercise", () =>
    expect(checkAnswer(mk({ answer_key: ["opt-a", "opt-b"] }), "opt-a")).toMatchObject({ code: "INVALID_EXERCISE" }));
});

describe("multiple_select", () => {
  it("correct, order-independent", () => {
    expect(verdict("ex-synth-multi", ["opt-a", "opt-c"])).toBe(true);
    expect(verdict("ex-synth-multi", ["opt-c", "opt-a"])).toBe(true);
  });
  it("incorrect: subset, superset, wrong", () => {
    expect(verdict("ex-synth-multi", ["opt-a"])).toBe(false);
    expect(verdict("ex-synth-multi", ["opt-a", "opt-b", "opt-c"])).toBe(false);
    expect(verdict("ex-synth-multi", ["opt-b"])).toBe(false);
  });
  it("boundary: empty, duplicates, unknown, non-array rejected", () => {
    for (const a of [[], ["opt-a", "opt-a"], ["opt-a", "nope"], "opt-a"]) expect(verdict("ex-synth-multi", a)).toBe("rejected:INVALID_SUBMISSION");
  });
});

describe("matching", () => {
  it("correct", () => expect(verdict("ex-synth-matching", { "0": "opt-x", "1": "opt-y" })).toBe(true));
  it("incorrect: swapped", () => expect(verdict("ex-synth-matching", { "0": "opt-y", "1": "opt-x" })).toBe(false));
  it("boundary: incomplete, extra key, unknown option, array rejected", () => {
    for (const a of [{ "0": "opt-x" }, { "0": "opt-x", "1": "opt-y", "2": "opt-x" }, { "0": "opt-x", "1": "nope" }, ["opt-x", "opt-y"], null])
      expect(verdict("ex-synth-matching", a)).toBe("rejected:INVALID_SUBMISSION");
  });
  it("boundary: malformed key is an invalid exercise", () =>
    expect(checkAnswer(mk({ ...ex("ex-synth-matching"), answer_key: ["0:opt-x"] }), { "0": "opt-x", "1": "opt-y" })).toMatchObject({ code: "INVALID_EXERCISE" }));
});

describe("ordering", () => {
  const right = ["PLACEHOLDER item 1", "PLACEHOLDER item 2", "PLACEHOLDER item 3"];
  it("correct", () => expect(verdict("ex-synth-ordering", right)).toBe(true));
  it("incorrect: authored order and reversed", () => {
    expect(verdict("ex-synth-ordering", ex("ex-synth-ordering").items)).toBe(false);
    expect(verdict("ex-synth-ordering", [...right].reverse())).toBe(false);
  });
  it("boundary: too short, extra, foreign item, non-array rejected", () => {
    for (const a of [right.slice(0, 2), [...right, right[0]], ["a", "b", "c"], "x"]) expect(verdict("ex-synth-ordering", a)).toBe("rejected:INVALID_SUBMISSION");
  });
  it("boundary: key not a permutation of items is an invalid exercise", () =>
    expect(checkAnswer(mk({ ...ex("ex-synth-ordering"), answer_key: ["a", "b", "c"] }), right)).toMatchObject({ code: "INVALID_EXERCISE" }));
});

describe("typed_answer", () => {
  it("correct: key and accepted variant", () => {
    expect(verdict("ex-synth-typed", "placeholder-answer")).toBe(true);
    expect(verdict("ex-synth-typed", "placeholder-variant")).toBe(true);
  });
  it("incorrect: wrong text, or punctuation changed (punctuation is kept)", () => {
    for (const a of ["other", "placeholder answer", "placeholder-answer.", "placeholder--answer"]) expect(verdict("ex-synth-typed", a)).toBe(false);
  });
  it("normalised (CEO decision 2): trim, collapse inner whitespace, case-insensitive", () => {
    for (const a of ["Placeholder-Answer", " placeholder-answer ", "PLACEHOLDER-ANSWER\t", "\n placeholder-variant"]) expect(verdict("ex-synth-typed", a)).toBe(true);
    const multiWord = { ...ex("ex-synth-typed"), answer_key: ["Hello, World!"], accepted_answers: undefined };
    for (const a of ["hello,   world!", "  HELLO,\tWORLD! "]) expect(checkAnswer(multiWord, a)).toMatchObject({ is_correct: true });
    for (const a of ["hello world", "hello, world", "hello,world!"]) expect(checkAnswer(multiWord, a)).toMatchObject({ is_correct: false });
  });
  it("variant without accepted_answers is not accepted", () =>
    expect(checkAnswer({ ...ex("ex-synth-typed"), accepted_answers: undefined }, "placeholder-variant")).toMatchObject({ is_correct: false }));
  it("boundary: empty, whitespace, non-string rejected; NFC-equivalent accepted", () => {
    for (const a of ["", "   ", 5, null]) expect(verdict("ex-synth-typed", a)).toBe("rejected:INVALID_SUBMISSION");
    const nfd = { ...ex("ex-synth-typed"), answer_key: ["café"] };
    expect(checkAnswer(nfd, "café")).toMatchObject({ is_correct: true });
  });
});

describe("listen_and_select (audio slot empty, B3)", () => {
  it("correct", () => expect(verdict("ex-synth-listen", "opt-a")).toBe(true));
  it("incorrect", () => expect(verdict("ex-synth-listen", "opt-b")).toBe(false));
  it("boundary: unknown id, empty array rejected", () => {
    expect(verdict("ex-synth-listen", "zzz")).toBe("rejected:INVALID_SUBMISSION");
    expect(verdict("ex-synth-listen", [])).toBe("rejected:INVALID_SUBMISSION");
  });
});

describe("passage_response", () => {
  it("correct", () => expect(verdict("ex-synth-passage", "opt-b")).toBe(true));
  it("incorrect", () => expect(verdict("ex-synth-passage", "opt-a")).toBe(false));
  it("boundary: unknown id rejected; without options it is checked as typed", () => {
    expect(verdict("ex-synth-passage", "zzz")).toBe("rejected:INVALID_SUBMISSION");
    const typed = { ...ex("ex-synth-passage"), options: undefined, answer_key: ["abc"] } as Exercise;
    expect(checkAnswer(typed, "abc")).toMatchObject({ is_correct: true });
    expect(checkAnswer(typed, "")).toMatchObject({ code: "INVALID_SUBMISSION" });
  });
});

describe("short_written_response and missing key", () => {
  const swr = { exercise_id: "ex-swr", type: "short_written_response", prompt: "PLACEHOLDER", scoring: null, retry_policy: null, skill_tags: [] } as Exercise;
  it("is rejected with FR04_NOT_IMPLEMENTED and never recorded", async () => {
    expect(checkAnswer(swr, "anything")).toMatchObject({ status: "rejected", code: "FR04_NOT_IMPLEMENTED" });
    const repo = new InMemoryAttemptRepository();
    const r = await submitAnswer(swr, "x", { repo });
    expect(r.attempt).toBeNull();
    expect(await repo.listByLearner("learner-local")).toEqual([]);
  });
  it("exercise without answer_key: is_correct null, attempt still recorded", async () => {
    const nokey = mk({ answer_key: undefined });
    expect(checkAnswer(nokey, "opt-a")).toMatchObject({ status: "not_checkable", is_correct: null });
    const repo = new InMemoryAttemptRepository();
    const r = await submitAnswer(nokey, "opt-a", { repo });
    expect(r.attempt?.is_correct).toBeNull();
    expect(mk({ answer_key: [] }) && checkAnswer(mk({ answer_key: [] }), "opt-a")).toMatchObject({ status: "not_checkable" });
  });
});

describe("determinism and no LLM", () => {
  it("same input 100 times gives identical results for every type", () => {
    const cases: [string, unknown][] = [
      ["ex-synth-single", "opt-b"], ["ex-synth-multi", ["opt-c", "opt-a"]], ["ex-synth-matching", { "0": "opt-x", "1": "opt-y" }],
      ["ex-synth-ordering", ["PLACEHOLDER item 2", "PLACEHOLDER item 1", "PLACEHOLDER item 3"]], ["ex-synth-typed", "placeholder-variant"],
      ["ex-synth-listen", "opt-b"], ["ex-synth-passage", "opt-b"],
    ];
    for (const [id, a] of cases) {
      const first = JSON.stringify(checkAnswer(ex(id), a));
      for (let i = 0; i < 100; i++) expect(JSON.stringify(checkAnswer(ex(id), a))).toBe(first);
    }
  });
  it("does not mutate the exercise or the submission", () => {
    const e = structuredClone(ex("ex-synth-ordering"));
    const a = ["PLACEHOLDER item 2", "PLACEHOLDER item 1", "PLACEHOLDER item 3"];
    const a0 = [...a];
    checkAnswer(e, a);
    expect(e).toEqual(ex("ex-synth-ordering"));
    expect(a).toEqual(a0);
  });
  it("engine and exercise UI sources contain no network, LLM, clock-in-check or randomness calls", () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
    const files = [...walk("packages/exercise-engine/src"), ...walk("apps/web/src/exercises")];
    const banned = /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|openai|anthropic|llm|gpt|Math\.random)\b/i;
    const code = (f: string) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    for (const f of files) expect(code(f), f).not.toMatch(banned);
    expect(code("packages/exercise-engine/src/check.ts")).not.toMatch(/Date|crypto/);
  });
});

describe("attempts through the repository", () => {
  const fixed = { now: () => new Date("2026-01-02T03:04:05.000Z") };
  it("stores raw result: score null, feedback only from Exercise, schema-valid", async () => {
    const repo = new InMemoryAttemptRepository();
    let n = 0;
    const deps = { repo, ...fixed, newId: () => `att-t-${++n}` };
    const a = await submitAnswer(ex("ex-synth-single"), "opt-a", deps);
    const b = await submitAnswer(ex("ex-synth-single"), "opt-b", deps);
    expect(a.attempt).toMatchObject({ is_correct: false, score: null, feedback_id: "fb-synth-single", learner_id: "learner-local", created_at: "2026-01-02T03:04:05.000Z", submitted_answer: "opt-a" });
    expect(b.attempt?.is_correct).toBe(true);
    const list = await repo.listByExercise("learner-local", "ex-synth-single");
    expect(list.map((x) => x.attempt_id)).toEqual(["att-t-1", "att-t-2"]);
    // exercise without feedback or with several: feedback_id null (selection rule UNKNOWN)
    const none = await submitAnswer(ex("ex-synth-multi"), ["opt-a"], deps);
    expect(none.attempt?.feedback_id).toBeNull();
    const two = mk({ feedback: [{ feedback_id: "f1", text: "x" }, { feedback_id: "f2", text: "y" }] });
    expect((await submitAnswer(two, "opt-b", deps)).attempt?.feedback_id).toBeNull();
  });
  it("rejected submissions are not recorded; retry creates another attempt (retry_policy UNKNOWN: no limit)", async () => {
    const repo = new InMemoryAttemptRepository();
    await submitAnswer(ex("ex-synth-single"), "bogus", { repo });
    expect(await repo.listByLearner("learner-local")).toHaveLength(0);
    for (let i = 0; i < 5; i++) await submitAnswer(ex("ex-synth-single"), "opt-a", { repo });
    expect(await repo.listByLearner("learner-local")).toHaveLength(5);
  });
  it("repository returns copies and rejects duplicate ids", async () => {
    const repo = new InMemoryAttemptRepository();
    const r = await submitAnswer(ex("ex-synth-single"), "opt-a", { repo, newId: () => "att-dup" });
    (await repo.listByLearner("learner-local"))[0].is_correct = true;
    expect((await repo.listByLearner("learner-local"))[0].is_correct).toBe(false);
    await expect(repo.add(r.attempt!)).rejects.toThrow(/duplicate/);
  });
});

describe("feedback selection (CEO decision 3; synthetic, NOT EDUCATIONAL CONTENT)", () => {
  const gen = { feedback_id: "fb-general", text: "PLACEHOLDER general" };
  const spec = { feedback_id: "fb-wrong-x", text: "PLACEHOLDER specific", for_wrong_answer: "Wrong-X" };
  const typed = (fb: Exercise["feedback"]) => ({ ...ex("ex-synth-typed"), feedback: fb }) as Exercise;
  it("wrong answer with a specific item: that item wins (typed compared normalised)", () => {
    const e = typed([gen, spec]);
    expect(selectFeedback(e, "  wrong-x ", false)).toEqual([spec]);
    expect(checkAnswer(e, "wrong-x")).toMatchObject({ is_correct: false, feedback_id: "fb-wrong-x" });
  });
  it("wrong answer without a specific item: general feedback", () => {
    const e = typed([gen, spec]);
    expect(selectFeedback(e, "other", false)).toEqual([gen]);
    expect(checkAnswer(e, "other")).toMatchObject({ feedback_id: "fb-general" });
    expect(selectFeedback(typed([gen]), "wrong-x", false)).toEqual([gen]);
  });
  it("correct answer never gets the wrong-answer item; none approved: empty", () => {
    expect(selectFeedback(typed([gen, spec]), "placeholder-answer", true)).toEqual([gen]);
    expect(selectFeedback(typed(undefined), "x", false)).toEqual([]);
  });
  it("single_choice: specific item matches by option id", () => {
    const e = { ...ex("ex-synth-single"), feedback: [gen, { feedback_id: "fb-a", text: "PLACEHOLDER a", for_wrong_answer: "opt-a" }] } as Exercise;
    expect(checkAnswer(e, "opt-a")).toMatchObject({ feedback_id: "fb-a" });
    expect(checkAnswer(e, "opt-c")).toMatchObject({ feedback_id: "fb-general" });
    expect(checkAnswer(e, "opt-b")).toMatchObject({ is_correct: true, feedback_id: "fb-general" });
  });
});
