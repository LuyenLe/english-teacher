import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateBundle, ContentBundle, DRAFT_LABEL } from "../../packages/content-schema/src";
import { checkAnswer } from "../../packages/exercise-engine/src";
import { convert, readSource } from "../../tools/draft-import/convert";

const root = join(import.meta.dirname, "../..");
const src = readSource(root);
const { bundle, report } = convert(src);
const parsed = ContentBundle.parse(bundle);
const words = (t: string) => t.toLowerCase().replace(/[.,!?]/g, "").split(/\s+/).filter(Boolean);
const contains = (hay: string, needle: string) => ` ${words(hay).join(" ")} `.includes(` ${words(needle).join(" ")} `);

describe("draft import: nothing can look approved", () => {
  it("passes the app validator", () => expect(validateBundle(bundle)).toEqual([]));

  it("is an AI draft: 13 lessons, 8 stages, all draft, nothing approved", () => {
    expect(parsed.data_class).toBe("ai_draft");
    expect(parsed.label).toBe(DRAFT_LABEL);
    expect(parsed.lessons).toHaveLength(13);
    expect(parsed.stages).toHaveLength(8);
    for (const x of [...parsed.lessons, ...parsed.stages]) expect(x.status).toBe("draft");
    expect(parsed.qa_approved_lessons).toEqual([]);
    for (const a of parsed.assets) expect(a.qa_status).toBe("pending");
  });

  it("the validator rejects a draft bundle with a published lesson or approved media", () => {
    const a = structuredClone(bundle);
    a.lessons[0].status = "published";
    const b = structuredClone(bundle);
    b.assets[0].qa_status = "approved";
    const c = structuredClone(bundle);
    c.qa_approved_lessons = [c.lessons[0].lesson_id];
    for (const x of [a, b, c]) expect(validateBundle(x).map((i) => i.code)).toContain("DRAFT_NOT_DRAFT");
  });

  it("refuses content that is not draft", () => {
    const changed = structuredClone(src);
    changed.lessons[0].status = "published";
    expect(() => convert(changed)).toThrow(/expected draft/);
    const media = structuredClone(src);
    media.assets[0].qa_status = "APPROVED";
    expect(() => convert(media)).toThrow(/draft or missing/);
  });

  it("every JSON file of the draft folder is a draft, and media files have a source and a licence", () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
    for (const f of walk(join(root, "content-drafts")).filter((x) => x.endsWith(".json")))
      expect(readFileSync(f, "utf8"), f).not.toMatch(/"(status|qa_status|state)":\s*"(published|approved|APPROVED|in_review)"/);
    for (const a of parsed.assets) {
      expect(existsSync(join(root, "content-drafts", a.uri)), a.uri).toBe(true);
      expect(a.license && a.source && a.creator).toBeTruthy();
    }
  });
});

describe("draft import: nothing is lost, nothing leaks", () => {
  it("accounts for every source exercise, writing tasks included", () => {
    const sets = src.exercises.filter((e) => e.type === "read_passage_answer").length;
    expect(report.exercises).toBe(src.exercises.length - sets + report.split_passage_questions);
    expect(report.written_responses).toBe(src.exercises.filter((e) => e.type === "short_written_response").length);
    expect(report.written_responses).toBeGreaterThan(20);
  });

  it("links every exercise from exactly one lesson block", () => {
    const linked = parsed.lessons.flatMap((l) => l.blocks.filter((b) => b.type === "exercise").map((b) => b.metadata.exercise_id));
    expect([...linked].sort()).toEqual(parsed.exercises.map((e) => e.exercise_id).sort());
  });

  it("the engine accepts the authored key of every exercise that has one", () => {
    const bad = parsed.exercises.filter((e) => {
      if (e.type === "short_written_response") return checkAnswer(e, { checked: [] }).status !== "not_checkable";
      const key = e.answer_key!;
      const answer = e.type === "multiple_select" || e.type === "ordering" ? key : e.type === "matching" ? Object.fromEntries(key.map((k) => k.split(":"))) : key[0];
      const r = checkAnswer(e, answer);
      return !(r.status === "checked" && r.is_correct);
    });
    expect(bad.map((e) => e.exercise_id)).toEqual([]);
  });

  it("no phonetic symbols and no reviewer notes anywhere in the app bundle", () => {
    const { letterforms: _shapes, ...text } = bundle;
    const json = JSON.stringify(text);
    expect(json.match(/.{0,40}[\u0250-\u02af\u00e6\u00f0\u03b8\u014b\u02c8\u02d0].{0,40}/g)).toBeNull();
    expect(json.match(/.{0,40}(PROPOSAL|\(proposed|"x_|PENDING_HUMAN).{0,40}/g)).toBeNull();
  });

  it("spelling, dictation and word building never print or say the answer first", () => {
    for (const e of parsed.exercises) {
      const secret = e.type === "typed_answer" ? e.answer_key! : e.interaction === "build" && e.answer_word ? [e.answer_word] : (e.dictation ?? []).map((d) => d.text);
      for (const s of secret) if (s !== "the" && s !== "a") for (const shown of [e.prompt, e.say!.text, e.say!.vi, e.hint ?? "", e.target?.text ?? ""]) expect(contains(shown, s), `${e.exercise_id}: "${shown}" shows "${s}"`).toBe(false);
    }
  });

  it("every step has a spoken line and a Vietnamese line for the adult", () => {
    for (const e of parsed.exercises) expect(e.say?.audio && e.say.text && e.say.vi, e.exercise_id).toBeTruthy();
    for (const b of parsed.lessons.flatMap((l) => l.blocks)) if (b.type !== "exercise") expect((b.metadata.say as any)?.vi, b.block_id).toBeTruthy();
  });

  it("every sound has a file or a line that tells the adult what to say", () => {
    const files = new Set(parsed.assets.map((a) => a.asset_id));
    const need = [
      ...parsed.exercises.flatMap((e) => [...e.audio!.stimulus, ...(e.dictation ?? []).map((d) => d.audio)]),
      ...parsed.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.metadata.play as string[] | undefined) ?? [])),
      ...Object.values(parsed.lexicon!).flatMap((x) => x.map((s) => s.audio)),
    ];
    expect([...new Set(need)].filter((a) => !files.has(a) && !parsed.read_aloud![a])).toEqual([]);
  });

  it("is not a multiple-choice app: every phonics lesson asks for building, spelling and handwriting", () => {
    for (const l of parsed.lessons.filter((x) => x.stage_id !== "s00")) {
      const kinds = new Set(parsed.exercises.filter((e) => e.lesson_id === l.lesson_id).map((e) => e.interaction));
      for (const k of ["build", "spell", "write"] as const) expect(kinds.has(k), `${l.lesson_id} has no ${k}`).toBe(true);
    }
  });
});
