// @vitest-environment jsdom
// The teaching screens, driven with the real draft lessons. What is checked is the teaching contract, not the looks.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ContentBundle } from "../../packages/content-schema/src";
import type { Exercise, Lesson } from "../../packages/content-schema/src/schemas";
import { convert, readSource } from "../../tools/draft-import/convert";
import { App } from "../../apps/web/src/App";
import { AudioProvider } from "../../apps/web/src/media/audio";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { LessonFlow } from "../../apps/web/src/lesson/LessonFlow";
import { knownInteractions } from "../../apps/web/src/lesson/Activity";
import { knownViews } from "../../apps/web/src/lesson/Views";
import { lessonStrings } from "../../apps/web/src/lesson/strings";
import { isTeachingLesson, lessonSteps, missesCapital, phaseRuns, sentenceNote, shuffled, spellingNote } from "../../apps/web/src/lesson/steps";
import { nextLesson, skillOf, stageState, type Facts } from "../../apps/web/src/home/progress";
import { loadDefaultBundle } from "../../apps/web/src/content/load";
import { source } from "../../apps/web/src/content/source";

const b = ContentBundle.parse(convert(readSource(join(import.meta.dirname, "../.."))).bundle);
const lesson = (id: string) => b.lessons.find((l) => l.lesson_id === id)!;
const LS = "et-place:main:";

async function open(l: Lesson, at = 0, bundle = b) {
  localStorage.setItem(`${LS}${l.lesson_id}:${l.content_version}`, JSON.stringify({ at, max: 99 }));
  render(
    <I18nProvider initial="vi">
      <AudioProvider b={bundle}><LessonFlow b={bundle} lesson={l} completed={false} onComplete={async () => {}} /></AudioProvider>
    </I18nProvider>,
  );
  await act(async () => fireEvent.click(document.querySelector(".cover .primary")!));
}
const find = (test: (e: Exercise) => boolean): { l: Lesson; at: number; e: Exercise } => {
  for (const l of b.lessons) {
    const at = lessonSteps(b, l).findIndex((s) => s.exercise && test(s.exercise));
    if (at > 0) return { l, at, e: lessonSteps(b, l)[at].exercise! };
  }
  throw new Error("no such exercise");
};
const press = (name: string) => act(async () => fireEvent.click(screen.getByRole("button", { name })));

beforeEach(() => {
  localStorage.clear();
  // jsdom has no sound and no canvas.
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("every draft lesson can be taught by these screens", () => {
  it("knows every view and every interaction of the content", () => {
    for (const l of b.lessons) expect(isTeachingLesson(l), l.lesson_id).toBe(true);
    for (const s of b.lessons.flatMap((l) => lessonSteps(b, l))) {
      if (s.exercise) expect(knownInteractions as string[]).toContain(s.exercise.interaction);
      else if (s.block.type !== "summary_next") expect(knownViews).toContain(s.block.metadata.view);
    }
  });
  it("teaches before it guides, and guides before the learner works alone", () => {
    for (const l of b.lessons) {
      const p = phaseRuns(lessonSteps(b, l)).map((r) => r.phase);
      expect(p.indexOf("teach"), l.lesson_id).toBeGreaterThanOrEqual(0);
      expect(p.indexOf("teach"), l.lesson_id).toBeLessThan(p.indexOf("guided"));
      expect(p.indexOf("guided"), l.lesson_id).toBeLessThan(p.indexOf("independent"));
      expect(p.at(-1)).toBe("check");
    }
  });
  it("is not a multiple-choice app: in every reading lesson learners build, spell and write", () => {
    for (const l of b.lessons.filter((x) => x.stage_id !== "s00")) {
      const kinds = new Set<string | undefined>(lessonSteps(b, l).map((s) => s.exercise?.interaction));
      for (const k of ["build", "spell", "write"]) expect(kinds.has(k), `${l.lesson_id} ${k}`).toBe(true);
    }
  });
  it("has the same Vietnamese and English interface lines", () => expect(Object.keys(lessonStrings.vi).sort()).toEqual(Object.keys(lessonStrings.en).sort()));
});

describe("one exercise", () => {
  it("spelling: never prints the word, says where the slip is, and shows the word after two tries", async () => {
    const { l, at, e } = find((x) => x.interaction === "spell" && x.answer_key![0].length === 3);
    await open(l, at);
    const word = e.answer_key![0];
    const body = () => document.querySelector(".activity")!.textContent!.toLowerCase().split(/[^a-z]+/);
    expect(body()).not.toContain(word);
    const input = screen.getByRole("textbox");
    const slip = `${word.slice(0, 2)}${word[2] === "b" ? "d" : "b"}`;
    await act(async () => fireEvent.change(input, { target: { value: slip } }));
    await press("Kiểm tra");
    expect(screen.getByText(lessonStrings.vi["note.last"])).toBeTruthy();
    expect(body()).not.toContain(word);
    await act(async () => fireEvent.change(input, { target: { value: slip } }));
    await press("Kiểm tra");
    expect((input as HTMLInputElement).value).toBe(word);
    expect(screen.getByRole("button", { name: "Tiếp" })).toBeTruthy();
  });

  it("a sound without a file is never offered as a play button: the adult line takes its place and starts closed", async () => {
    const { l, at, e } = find((x) => x.interaction === "spell");
    const silent = { ...b, assets: b.assets.filter((a) => a.asset_type !== "audio") };
    await open(l, at, silent);
    expect(document.querySelector(".speaker")).toBeNull();
    const adult = screen.getByTestId("adult-reads");
    expect(adult.textContent).not.toContain(e.answer_key![0]);
    await act(async () => fireEvent.click(within(adult).getByRole("button")));
    expect(adult.textContent).toContain(e.answer_key![0]);
  });

  it("a word is never half machine, half person: one missing sound sends the whole word to the adult", async () => {
    const l = b.lessons.find((x) => x.blocks.some((k) => k.metadata.view === "listen_blend"))!;
    const at = lessonSteps(b, l).findIndex((s) => s.block.metadata.view === "listen_blend");
    const word = lessonSteps(b, l)[at].block.examples[0];
    const ids = b.lexicon![word].map((x) => x.audio);
    const file = (id: string) => ({ ...b.assets.find((a) => a.asset_type === "audio")!, asset_id: id, qa_status: "approved" as const });
    const rest = b.assets.filter((a) => !ids.includes(a.asset_id));
    const wordFile = file(`aud-wd-${word}`);
    await open(l, at, { ...b, assets: [...rest.filter((a) => a.asset_id !== wordFile.asset_id), wordFile, ...ids.slice(1).map(file)] });
    expect(screen.queryByRole("button", { name: lessonStrings.vi.slow })).toBeNull();
    await act(async () => fireEvent.click(within(screen.getByTestId("adult-reads")).getByRole("button")));
    expect(within(screen.getByTestId("adult-reads")).getAllByRole("listitem")).toHaveLength(ids.length + 1);
    cleanup();
    await open(l, at, { ...b, assets: [...rest.filter((a) => a.asset_id !== wordFile.asset_id), wordFile, ...ids.map(file)] });
    expect(screen.getByRole("button", { name: lessonStrings.vi.slow })).toBeTruthy();
    expect(screen.queryByTestId("adult-reads")).toBeNull();
  });

  it("media that nobody approved is never played by the official build", () => {
    expect(source).toMatchObject({ mode: "official", learnable: ["published"], media: ["approved"] });
    expect(b.assets.every((a) => a.qa_status === "pending")).toBe(true);
  });

  it("assessment gives no hint, practice does", async () => {
    const wrongOnce = async (phase: string) => {
      const { l, at, e } = find((x) => x.interaction === "pick" && x.phase === phase && !!x.hint && !x.option_images);
      await open(l, at);
      const no = e.options!.find((o) => !e.answer_key!.includes(o.id))!;
      await act(async () => fireEvent.click(screen.getByRole("radio", { name: no.text })));
      await press("Kiểm tra");
      const text = document.querySelector(".feedback .no")!.textContent!;
      cleanup();
      return text.includes(e.hint!);
    };
    expect(await wrongOnce("guided")).toBe(true);
    const withHint = b.exercises.some((x) => x.interaction === "pick" && x.phase === "assessment" && !!x.hint);
    if (withHint) expect(await wrongOnce("assessment")).toBe(false);
  });

  it("handwriting is compared and ticked by people, never marked by the app", async () => {
    const { l, at, e } = find((x) => x.write_mode === "dictate_words");
    await open(l, at);
    const text = () => document.querySelector(".activity")!.textContent!;
    for (const d of e.dictation!) {
      expect(text().split(/[^a-zA-Z]+/)).not.toContain(d.text);
      await act(async () => fireEvent.click(document.querySelector(".stepfoot .primary")!));
    }
    for (const d of e.dictation!) expect(text()).toContain(d.text);
    expect(screen.getAllByRole("checkbox").length).toBe(e.rubric!.checklist.length);
    expect(text()).not.toMatch(/đúng rồi|chưa đúng/i);
  });
});

describe("the map of the pathway", () => {
  const live = { ...b, stages: b.stages.map((s) => ({ ...s, status: "published" as const })), lessons: b.lessons.map((l) => ({ ...l, status: "published" as const })) };
  const facts = (done: string[], last?: string): Facts => {
    const p = (id: string, status: "completed" | "in_progress") => ({ lesson_id: id, status, attempts: 0 }) as never;
    const progress = new Map(done.map((d) => [d, p(d, "completed")]));
    if (last && !progress.has(last)) progress.set(last, p(last, "in_progress"));
    return { progress, tried: new Set(), solved: new Set(), last: last ? progress.get(last)! : null };
  };
  it("starts with the first lesson, resumes the open one, then moves on in order", () => {
    expect(nextLesson(live, facts([]))!.lesson_id).toBe("l00-01");
    expect(nextLesson(live, facts(["l00-01"], "l01-02"))!.lesson_id).toBe("l01-02");
    const order = nextLesson(live, facts(["l00-01"], "l00-01"))!;
    expect(order.lesson_id).toBe(live.lessons.filter((l) => l.stage_id === "s00").sort((x, y) => x.order - y.order)[1].lesson_id);
    expect(nextLesson(live, facts(live.lessons.map((l) => l.lesson_id)))).toBeNull();
  });
  it("shows each stage as finished, current, ready or not open", () => {
    const f = facts(b.lessons.filter((l) => l.stage_id === "s00").map((l) => l.lesson_id));
    const next = nextLesson(live, f);
    expect(live.stages.map((s) => stageState(live, f, s, next))).toEqual(["done", "current", "open", "closed", "closed", "closed", "closed", "closed"]);
  });
  it("counts every exercise for exactly one skill, and all four skills are practised", () => {
    const n: Record<string, number> = {};
    for (const e of b.exercises) n[skillOf(e) ?? "none"] = (n[skillOf(e) ?? "none"] ?? 0) + 1;
    for (const k of ["reading", "spelling", "writing", "comprehension"]) expect(n[k], k).toBeGreaterThan(10);
  });
});

describe("the official app cannot teach from drafts", () => {
  it("has no path from the app source to draft content", () => {
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
    for (const f of walk(join(import.meta.dirname, "../../apps/web/src")).filter((x) => /\.tsx?$/.test(x)))
      expect(readFileSync(f, "utf8"), f).not.toMatch(/from\s+["'][^"']*(content-drafts|draft-import|dist\/)/);
  });
  it("shows no draft lesson as open, even if it is handed the draft bundle", async () => {
    window.location.hash = "";
    render(<I18nProvider initial="vi"><App load={{ ...loadDefaultBundle(), ok: true, bundle: b } as never} /></I18nProvider>);
    expect(screen.getByTestId("draft-banner").textContent).toContain("CHƯA DUYỆT");
    expect(document.querySelector('a[href*="#/lesson/"]')).toBeNull();
    await act(async () => {
      window.location.hash = "#/lesson/l01-01";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(document.querySelector(".cover")).toBeNull();
  });
});

describe("feedback helpers", () => {
  it("finds the first wrong sound, counting sh as one sound", () => {
    expect(spellingNote("sip", ["sh", "i", "p"])).toEqual({ kind: "sound", index: 0, count: 3 });
    expect(spellingNote("shep", ["sh", "i", "p"])).toEqual({ kind: "sound", index: 1, count: 3 });
    expect(spellingNote("sh", ["sh", "i", "p"])).toEqual({ kind: "too_few" });
    expect(spellingNote("ships", ["sh", "i", "p"])).toEqual({ kind: "too_many" });
    expect(spellingNote("ship", ["sh", "i", "p"])).toBeNull();
  });
  it("explains a sentence by word count, word, then end mark", () => {
    expect(sentenceNote("Pat sat", "Pat sat.")).toEqual({ kind: "end_mark" });
    expect(sentenceNote("Pat", "Pat sat.")).toEqual({ kind: "word_count", expected: 2 });
    expect(sentenceNote("Pat sit.", "Pat sat.")).toEqual({ kind: "word", index: 1 });
    expect(sentenceNote("pat sat.", "Pat sat.")).toBeNull();
    expect(missesCapital("pat sat.", "Pat sat.")).toBe(true);
  });
  it("shuffles the same way each time but not always the same way", () => {
    const x = [1, 2, 3, 4];
    expect(shuffled(x, "a")).toEqual(shuffled(x, "a"));
    expect(new Set(Array.from({ length: 20 }, (_, i) => shuffled(x, `s${i}`)[0])).size).toBeGreaterThan(2);
  });
});

describe("the end of a lesson", () => {
  it("offers a skipped exercise again on the last screen, until it is done", async () => {
    const l = lesson("l01-01");
    const steps = lessonSteps(b, l);
    const at = Math.max(...steps.map((s, i) => (s.exercise && s.exercise.interaction !== "write" ? i : 0)));
    await open(l, at);
    for (let i = at; i < steps.length - 1; i++) await act(async () => fireEvent.click(screen.queryByRole("button", { name: "Bỏ qua" }) ?? screen.getByRole("button", { name: "Tiếp" })));
    expect(screen.getByText(/Bỏ qua hoặc nên làm lại/)).toBeTruthy();
    await press(`Bước ${at + 1}`);
    expect(document.querySelector("[data-step]")!.getAttribute("data-step")).toBe(steps[at].id);
  });
  it("points at nothing after a wrong answer in the final check", async () => {
    const x = find((e) => e.phase === "assessment" && e.interaction === "pick" && !e.option_images);
    const right = x.e.options!.find((o) => o.id === x.e.answer_key![0])!.text;
    await open(x.l, x.at);
    await act(async () => fireEvent.click(screen.getAllByRole("radio").find((r) => r.textContent !== right)!));
    await press("Kiểm tra");
    expect(document.querySelector(".feedback .no")!.textContent).toBe("Chưa đúng. Con thử lại nhé.");
  });
});
