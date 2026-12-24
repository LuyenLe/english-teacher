import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { validateBundle, Stage, Lesson, ContentBlock, Exercise, Asset, LearnerProgress, Attempt } from "../../packages/content-schema/src/index";

const load = () => JSON.parse(readFileSync("tests/fixtures/valid/synthetic-bundle.json", "utf8"));
const codes = (b: unknown) => validateBundle(b).map((i) => i.code);
type B = ReturnType<typeof load>;
const mut = (fn: (b: B) => void) => { const b = load(); fn(b); return b; };

describe("valid synthetic fixture", () => {
  it("passes with no issues", () => expect(validateBundle(load())).toEqual([]));
  it("is labelled synthetic + placeholder", () => {
    const b = load();
    expect(b.data_class).toBe("synthetic");
    expect(b.placeholder).toBe(true);
  });
});

describe("7 entities exist, no more", () => {
  it("schemas present", () => {
    for (const s of [Stage, Lesson, ContentBlock, Exercise, Asset, LearnerProgress, Attempt]) expect(s).toBeDefined();
  });
  it("strict: rejects extra fields", () => {
    expect(codes(mut((b) => { b.stages[0].extra = 1; }))).toContain("SCHEMA");
  });
});

describe("rejection rules", () => {
  it("missing ID", () => expect(codes(mut((b) => { b.stages[0].stage_id = ""; }))).toContain("SCHEMA"));
  it("duplicate ID", () => expect(codes(mut((b) => { b.stages[1].stage_id = "stage-00"; }))).toContain("DUPLICATE_ID"));
  it("duplicate block ID", () => expect(codes(mut((b) => { b.lessons[0].blocks[1].block_id = "block-synth-1"; }))).toContain("DUPLICATE_ID"));
  it("missing content_version", () => expect(codes(mut((b) => { delete b.lessons[0].content_version; }))).toContain("SCHEMA"));
  it("missing asset ref, not optional", () =>
    expect(codes(mut((b) => { b.lessons[0].blocks[1].asset_refs[0].asset_id = "nope"; }))).toContain("MISSING_ASSET"));
  it("missing asset ref but optional is allowed", () => expect(codes(load())).not.toContain("MISSING_ASSET"));
  it("exercise without answer key", () => expect(codes(mut((b) => { delete b.exercises[0].answer_key; }))).toContain("MISSING_ANSWER_KEY"));
  it("answer key not an option", () => expect(codes(mut((b) => { b.exercises[0].answer_key = ["zzz"]; }))).toContain("BAD_ANSWER_KEY"));
  it("asset without license", () => expect(codes(mut((b) => { b.assets[0].license = ""; }))).toContain("SCHEMA"));
  it("asset without qa_status", () => expect(codes(mut((b) => { delete b.assets[0].qa_status; }))).toContain("SCHEMA"));
  it("published lesson without QA", () => expect(codes(mut((b) => { b.lessons[0].status = "published"; }))).toContain("PUBLISHED_WITHOUT_QA"));
  it("published lesson with QA passes that rule", () =>
    expect(codes(mut((b) => { b.lessons[0].status = "published"; b.qa_approved_lessons = ["lesson-synth-1"]; }))).not.toContain("PUBLISHED_WITHOUT_QA"));
  it("dangling stage ref", () => expect(codes(mut((b) => { b.lessons[0].stage_id = "x"; }))).toContain("DANGLING_REF"));
  it("dangling lesson prerequisite", () => expect(codes(mut((b) => { b.lessons[0].prerequisites = ["x"]; }))).toContain("DANGLING_REF"));
  it("synthetic without label", () => expect(codes(mut((b) => { b.label = "x"; }))).toContain("LABEL"));
  it("synthetic without placeholder flag", () => expect(codes(mut((b) => { b.placeholder = false; }))).toContain("LABEL"));
  it("unknown data_class", () => expect(codes(mut((b) => { b.data_class = "real"; }))).toContain("SCHEMA"));
});

describe("CEO decisions", () => {
  it("FR-04 short_written_response is not implemented", () =>
    expect(codes(mut((b) => { b.exercises[0].type = "short_written_response"; }))).toContain("FR04_NOT_IMPLEMENTED"));
  it("scoring must be null/UNKNOWN (no formula)", () => {
    expect(codes(mut((b) => { b.exercises[0].scoring = "UNKNOWN"; }))).toEqual([]);
    expect(codes(mut((b) => { b.exercises[0].scoring = { weight: 1 }; }))).toContain("SCHEMA");
  });
  it("score/best_score are nullable raw values", () => {
    expect(codes(mut((b) => { b.learner_progress[0].best_score = 3; b.attempts[0].score = 1; }))).toEqual([]);
  });
  it("mastery_state only not_evaluated", () =>
    expect(codes(mut((b) => { b.learner_progress[0].mastery_state = "mastered"; }))).toContain("SCHEMA"));
  it("is_correct only for exercises with answer key", () => {
    const b = mut((x) => {
      x.exercises.push({ exercise_id: "ex-nokey", type: "typed_answer", prompt: "P", scoring: null, retry_policy: null, skill_tags: [] });
      x.attempts[0].exercise_id = "ex-nokey"; x.attempts[0].feedback_id = null;
    });
    expect(codes(b)).toContain("IS_CORRECT_WITHOUT_KEY");
    b.attempts[0].is_correct = null;
    expect(codes(b)).not.toContain("IS_CORRECT_WITHOUT_KEY");
  });
  it("accepted_answers variants only for typed_answer", () =>
    expect(codes(mut((b) => { b.exercises[0].accepted_answers = ["a"]; }))).toContain("BAD_ACCEPTED_ANSWERS"));
});

describe("content integrity + CLI", () => {
  it("every JSON under tests/fixtures/valid is a labelled synthetic fixture", () => {
    for (const f of readdirSync("tests/fixtures/valid")) {
      const j = JSON.parse(readFileSync(`tests/fixtures/valid/${f}`, "utf8"));
      expect(j.data_class).toBe("synthetic");
      expect(j.placeholder).toBe(true);
    }
  });
  it("CLI exits 0 on valid and 1 on invalid fixture", () => {
    const ok = spawnSync("npx", ["tsx", "scripts/validate-content/cli.ts", "tests/fixtures/valid"], { encoding: "utf8" });
    expect(ok.status).toBe(0);
    const bad = spawnSync("npx", ["tsx", "scripts/validate-content/cli.ts", "tests/fixtures/invalid"], { encoding: "utf8" });
    expect(bad.status).toBe(1);
    expect(bad.stdout).toContain("MISSING_ASSET");
  });
});

describe("official sound (CEO DR-002)", () => {
  const cleared = {
    voice: "human", speaker: "US-VOICE-01",
    rights: { ref: "RIGHTS-001", commercial_use: true, editing: true, distribution: true },
    expert_review: { reviewer: "PHONICS-01", date: "2027-01-31", passed: true },
  };
  const issues = (p: object | undefined, kind = "phoneme") =>
    codes(mut((b) => {
      Object.assign(b.assets[0], { asset_type: "audio", mime_type: "audio/mpeg", qa_status: "approved", audio_kind: kind, ...(p ? { provenance: p } : {}) });
    })).filter((c) => c === "AUDIO_NOT_CLEARED");
  it("accepts a person's reviewed recording with confirmed rights", () => expect(issues(cleared)).toEqual([]));
  it("never accepts a machine voice, for any kind of sound", () => {
    expect(issues({ ...cleared, voice: "machine" })).toHaveLength(1);
    expect(issues({ ...cleared, voice: "machine" }, "instruction")).toHaveLength(1);
  });
  it("needs all three rights", () => {
    for (const k of ["commercial_use", "editing", "distribution"]) expect(issues({ ...cleared, rights: { ...cleared.rights, [k]: false } }), k).toHaveLength(1);
    expect(issues({ ...cleared, rights: null })).toHaveLength(1);
  });
  it("needs an expert for a letter sound, and not the speaker", () => {
    expect(issues({ ...cleared, expert_review: null })).toHaveLength(1);
    expect(issues({ ...cleared, expert_review: { ...cleared.expert_review, passed: false } })).toHaveLength(1);
    expect(issues({ ...cleared, expert_review: { ...cleared.expert_review, reviewer: "US-VOICE-01" } })).toHaveLength(1);
    expect(issues({ ...cleared, expert_review: null }, "word")).toEqual([]);
  });
  it("real content must say where every approved sound comes from", () =>
    expect(codes(mut((b) => { b.data_class = "po_supplied"; b.placeholder = false; Object.assign(b.assets[0], { asset_type: "audio", qa_status: "approved" }); }))).toContain("AUDIO_NOT_CLEARED"));
});
