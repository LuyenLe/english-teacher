import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateBundle, ContentBundle } from "../../packages/content-schema/src";
import { checkAnswer } from "../../packages/exercise-engine/src";
import { convert, DRAFT_MARK, readSource } from "../../tools/draft-import/convert";

const src = readSource(join(import.meta.dirname, "../.."));
const { bundle, report } = convert(src);
const parsed = ContentBundle.parse(bundle);

describe("draft import", () => {
  it("passes the app validator", () => expect(validateBundle(bundle)).toEqual([]));

  it("keeps all 13 lessons and every stage marked draft", () => {
    expect(parsed.lessons).toHaveLength(13);
    for (const x of [...parsed.lessons, ...parsed.stages]) {
      expect(x.status).toBe("draft");
      expect(x.title.startsWith(DRAFT_MARK)).toBe(true);
    }
    expect(parsed.qa_approved_lessons).toEqual([]);
  });

  it("refuses content that is not draft", () => {
    const changed = structuredClone(src);
    changed.lessons[0].status = "published";
    expect(() => convert(changed)).toThrow(/expected draft/);
  });

  it("accounts for every source exercise", () => {
    const passageSets = src.exercises.filter((e) => e.type === "read_passage_answer").length;
    expect(report.exercises).toBe(src.exercises.length - report.excluded_short_written_response.length - passageSets + report.split_passage_questions);
  });

  it("links every exercise from exactly one lesson block", () => {
    const linked = parsed.lessons.flatMap((l) => l.blocks.filter((b) => b.type === "exercise").map((b) => b.metadata.exercise_id));
    expect([...linked].sort()).toEqual(parsed.exercises.map((e) => e.exercise_id).sort());
  });

  it("the engine accepts the authored key of every exercise", () => {
    const bad = parsed.exercises.filter((e) => {
      const key = e.answer_key!;
      const answer =
        e.type === "multiple_select" || e.type === "ordering" ? key
        : e.type === "matching" ? Object.fromEntries(key.map((k) => k.split(":")))
        : key[0];
      const r = checkAnswer(e, answer);
      return !(r.status === "checked" && r.is_correct);
    });
    expect(bad.map((e) => e.exercise_id)).toEqual([]);
  });
});
