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
import { isTeachingLesson, lessonSteps, matchColumn, missesCapital, phaseRuns, sentenceNote, shuffled, spellingNote } from "../../apps/web/src/lesson/steps";
import { nextLesson, skillOf, stageState, type Facts } from "../../apps/web/src/home/progress";
import { loadDefaultBundle } from "../../apps/web/src/content/load";
import { source } from "../../apps/web/src/content/source";
import { keepSaved, store } from "../../apps/web/src/progress/singleton";
import { practised } from "../../apps/web/src/progress/ReviewLessons";
import { nextOnPathway, searchLessons } from "../../apps/web/src/pathway/model";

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

describe("help for a Vietnamese family", () => {
  it("puts a Vietnamese line under every hint and explanation", async () => {
    for (const e of b.exercises) {
      if (e.hint) expect(e.hint_vi, e.exercise_id).toBeTruthy();
      for (const f of e.feedback ?? []) expect(f.text_vi, e.exercise_id).toBeTruthy();
    }
    const { l, at, e } = find((x) => x.interaction === "pick" && !!x.hint && x.phase === "guided" && x.options!.length > 2);
    await open(l, at);
    const wrong = e.options!.find((o) => !e.answer_key!.includes(o.id))!;
    await act(async () => fireEvent.click([...document.querySelectorAll<HTMLElement>(".choice")].find((c) => c.textContent === wrong.text)!));
    await press("Kiểm tra");
    expect(document.querySelector(".feedback")!.textContent).toContain(e.hint_vi);
    expect(document.querySelector(".feedback")!.textContent).not.toContain(e.feedback![0].text); // the explanation would give the answer away
  });
  it("draws the place of a missing word instead of printing underscores", async () => {
    const { l, at } = find((x) => !!x.target?.text.includes("___"));
    await open(l, at);
    expect(document.querySelector(".target")!.textContent).not.toContain("_");
    expect(screen.getByRole("img", { name: "trống" })).toBeTruthy();
  });
});

describe("small things a real child does", () => {
  it("returns to the last screen after a skipped step was done again", async () => {
    const l = lesson("l01-01");
    const steps = lessonSteps(b, l);
    const at = steps.findIndex((s) => s.exercise);
    await open(l, at);
    await press("Bỏ qua");
    await press("Kiểm tra lại"); // straight to the last part
    while (document.querySelector("[data-step]")!.getAttribute("data-step") !== steps.at(-1)!.id) await act(async () => fireEvent.click(document.querySelector(".stepfoot .ghostbtn")!));
    await press(`Bước ${at + 1}`);
    expect(document.querySelector("[data-step]")!.getAttribute("data-step")).toBe(steps[at].id);
    await press("Bỏ qua");
    expect(document.querySelector("[data-step]")!.getAttribute("data-step")).toBe(steps.at(-1)!.id);
  });
});

describe("sound play, for learners who cannot read yet", () => {
  // This build plays and shows approved media only, so the test says that these files are there and approved.
  const withSound = (ids: string[]) => {
    const like = b.assets.find((a) => a.asset_type === "audio")!;
    const rest = b.assets.filter((a) => !ids.includes(a.asset_id)).map((a) => (a.asset_type === "image" ? { ...a, qa_status: "approved" as const } : a));
    return { ...b, assets: [...rest, ...ids.map((id) => ({ ...like, asset_id: id, qa_status: "approved" as const }))] };
  };
  it("shows pictures to choose from, lets each one be heard, and prints none of the words", async () => {
    const { l, at, e } = find((x) => x.interaction === "pick" && x.target?.kind === "picture" && x.option_images?.length === x.options!.length && x.phase === "guided");
    await open(l, at, withSound(e.options!.map((o) => `aud-wd-${o.text}`)));
    const area = document.querySelector(".activity")!;
    expect(area.querySelectorAll(".hearchoice .speaker")).toHaveLength(e.options!.length);
    const printed = area.textContent!.toLowerCase().split(/[^a-z]+/);
    for (const w of [e.target!.text, ...e.options!.map((o) => o.text)]) expect(printed).not.toContain(w);
  });
  it("counts beats with circles and accepts only the right number", async () => {
    const { l, at, e } = find((x) => x.interaction === "count_beats" && x.phase !== "assessment");
    await open(l, at);
    const wrong = e.options!.find((o) => !e.answer_key!.includes(o.id))!;
    const right = e.options!.find((o) => e.answer_key!.includes(o.id))!;
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: wrong.text })));
    await press("Kiểm tra");
    expect(document.querySelector(".feedback .no")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: right.text })));
    await press("Kiểm tra");
    expect(document.querySelector(".feedback .ok")).toBeTruthy();
  });
  it("looks back before anything new in every lesson after the first", () => {
    for (const l of b.lessons.slice(1)) {
      const p = phaseRuns(lessonSteps(b, l)).map((r) => r.phase);
      expect(p.includes("review"), l.lesson_id).toBe(true);
      expect(p.filter((x) => x === "review"), l.lesson_id).toHaveLength(1);
      expect(p.indexOf("review"), l.lesson_id).toBeLessThan(p.indexOf("guided"));
    }
  });
});

describe("doing old exercises again", () => {
  const open2 = { ...b, stages: b.stages.map((x) => ({ ...x, status: "published" as const })), lessons: b.lessons.map((l) => ({ ...l, status: "published" as const })) };
  const try_ = (exercise_id: string, created_at: string, is_correct: boolean | null) => ({ attempt_id: `${exercise_id}${created_at}`, exercise_id, created_at, is_correct }) as unknown as Parameters<typeof practised>[1][number];
  it("lists facts by lesson: newest lesson first, exercises in lesson order, the last try and how many", () => {
    const list = practised(open2, [try_("ex-l00-01-02", "2026-12-24T10:00:00Z", false), try_("ex-l00-01-02", "2026-12-24T10:01:00Z", true), try_("ex-l00-01-01", "2026-12-24T10:02:00Z", false), try_("ex-l00-02-01", "2026-12-24T11:00:00Z", true)]);
    expect(list.map((x) => x.lesson.lesson_id)).toEqual(["l00-02", "l00-01"]);
    expect(list[1].items.map((x) => [x.ex.exercise_id, x.times, x.last.is_correct])).toEqual([["ex-l00-01-01", 1, false], ["ex-l00-01-02", 2, true]]);
  });
  it("never lists a lesson that is not open to learners", () => expect(practised(b, [try_("ex-l00-01-01", "2026-12-24T10:00:00Z", true)])).toEqual([]));
  it("opens one exercise on its own and leaves the learner's place in the lesson alone", async () => {
    const { l, at, e } = find((x) => x.interaction === "pick" && x.phase === "guided");
    const key = `${LS}${l.lesson_id}:${l.content_version}`;
    localStorage.setItem(key, JSON.stringify({ at: 2, max: 3 }));
    await act(async () => void render(<I18nProvider initial="vi"><AudioProvider b={b}><LessonFlow b={b} lesson={l} only={e.exercise_id} completed={false} onComplete={async () => {}} /></AudioProvider></I18nProvider>));
    expect(document.querySelector("[data-step]")!.getAttribute("data-step")).toBe(lessonSteps(b, l)[at].id);
    expect(document.querySelector(".tracker")).toBeNull();
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ at: 2, max: 3 });
    await press("Bỏ qua");
    expect(window.location.hash).toBe("#/review");
    window.location.hash = "";
  });
  it("finds a lesson by its Vietnamese name, with or without the marks", () => {
    const l = open2.lessons.find((x) => x.lesson_id === "l00-05")!;
    expect(searchLessons(open2, l.title_vi!)).toContain(l);
    expect(searchLessons(open2, "viet chu tron")).toContain(l);
    expect(searchLessons(b, "viet chu tron")).toEqual([]);
  });
});

describe("the page for the adult", () => {
  it("is one tap away and names the buttons exactly as the lessons show them", () => {
    window.location.hash = "#/guide";
    render(<I18nProvider initial="vi"><App load={{ ok: true, bundle: b }} /></I18nProvider>);
    expect(screen.getByRole("heading", { level: 1, name: "Dành cho người lớn đi kèm" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Người lớn" }).getAttribute("href")).toBe("#/guide");
    const text = document.querySelector(".guide")!.textContent!;
    for (const k of ["complete", "showLine", "adult"] as const) expect(text).toContain(`“${lessonStrings.vi[k]}”`);
    window.location.hash = "";
  });
});

describe("no dead ends and no solution on show", () => {
  it("never lays out a matching task already solved, in any round", () => {
    const all = b.exercises.filter((e) => e.interaction === "match");
    expect(all.length).toBeGreaterThan(5);
    for (const e of all) for (let round = 0; round < 20; round++) {
      const col = matchColumn(e, round);
      expect(col.map((o) => o.id).sort()).toEqual(e.options!.map((o) => o.id).sort());
      expect(e.items!.every((_, i) => e.answer_key!.includes(`${i}:${col[i].id}`)), `${e.exercise_id} round ${round}`).toBe(false);
    }
  });
  it("shows a new button after the check, so that a double tap cannot skip the feedback", async () => {
    const { l, at, e } = find((x) => x.interaction === "spell");
    await open(l, at);
    const check = screen.getByRole("button", { name: lessonStrings.vi.check });
    fireEvent.change(document.querySelector(".spell input")!, { target: { value: e.answer_key![0] } });
    await act(async () => fireEvent.click(check));
    const next = screen.getByRole("button", { name: lessonStrings.vi.next });
    expect(next).not.toBe(check);
    const css = readFileSync(join(import.meta.dirname, "../../apps/web/src/styles.css"), "utf8");
    expect(css).toMatch(/@keyframes arm \{ from, to \{ pointer-events: none; \} \}/);
    expect(css).toMatch(/\.stepfoot button[^{]*\{ animation: arm /);
  });
  it("lets the learner go on when writing cannot be saved", async () => {
    vi.spyOn(store.attempts, "add").mockRejectedValue(new Error("full"));
    const { l, at } = find((e) => e.write_mode === "own_sentence");
    await open(l, at);
    await press(lessonStrings.vi.done);
    expect(screen.queryByRole("button", { name: lessonStrings.vi.skip })).toBeNull();
    await press(lessonStrings.vi.finishWriting);
    expect(screen.getByRole("alert").textContent).toBe(lessonStrings.vi.saveError);
    const title = document.querySelector(".say h1")!.textContent;
    await press(lessonStrings.vi.skip);
    expect(document.querySelector(".say h1")?.textContent).not.toBe(title);
  });
});

describe("the voice and the rest of the phone", () => {
  it("stops when the learner leaves for another app", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const l = b.lessons.find((x) => x.blocks.some((k) => k.metadata.view === "listen_blend"))!;
    await open(l, lessonSteps(b, l).findIndex((s) => s.block.metadata.view === "listen_blend"), { ...b, assets: b.assets.map((a) => ({ ...a, qa_status: "approved" as const })) });
    pause.mockClear();
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(pause).toHaveBeenCalled();
    hidden.mockRestore();
  });
});

describe("a sound that fails while the lesson is open", () => {
  it("stops the word instead of skipping a sound, says so, and lets the adult read or try again", async () => {
    const l = b.lessons.find((x) => x.blocks.some((k) => k.metadata.view === "listen_blend"))!;
    const at = lessonSteps(b, l).findIndex((s) => s.block.metadata.view === "listen_blend");
    const bundle = { ...b, assets: b.assets.map((a) => ({ ...a, qa_status: "approved" as const })) };
    const played: string[] = [];
    let el: HTMLAudioElement | undefined;
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLAudioElement) { el = this; played.push(this.src); return Promise.resolve(); });
    const word = lessonSteps(b, l)[at].block.examples[0];
    for (const x of [`aud-wd-${word}`, ...b.lexicon![word].map((s) => s.audio)]) if (!bundle.assets.some((a) => a.asset_id === x)) bundle.assets.push({ ...bundle.assets.find((a) => a.asset_type === "audio")!, asset_id: x, uri: `audio/${x}.mp3` });
    await open(l, at, bundle);
    await press(lessonStrings.vi.slow);
    const before = played.length;
    expect(screen.queryByTestId("sound-failed")).toBeNull();
    await act(async () => el!.onerror!(new Event("error")));
    expect(played).toHaveLength(before);
    const box = screen.getByTestId("sound-failed");
    expect(box.textContent).toContain(lessonStrings.vi.soundFailed);
    await act(async () => fireEvent.click(within(box).getByRole("button", { name: lessonStrings.vi.showLine })));
    expect(within(box).getAllByRole("listitem").length).toBeGreaterThan(1);
    await act(async () => fireEvent.click(within(box).getByRole("button", { name: lessonStrings.vi.tryAgain })));
    expect(screen.queryByTestId("sound-failed")).toBeNull();
    expect(played.length).toBeGreaterThan(before);
  });
});

describe("the map of the pathway", () => {
  const live = { ...b, stages: b.stages.map((s) => ({ ...s, status: "published" as const })), lessons: b.lessons.map((l) => ({ ...l, status: "published" as const })) };
  const facts = (done: string[], last?: string): Facts => {
    const p = (id: string, status: "completed" | "in_progress") => ({ lesson_id: id, status, attempts: 0 }) as never;
    const progress = new Map(done.map((d) => [d, p(d, "completed")]));
    if (last && !progress.has(last)) progress.set(last, p(last, "in_progress"));
    return { progress, tried: new Set(), solved: new Set(), last: last ? progress.get(last)! : null, when: new Map(), rows: [] };
  };
  it("starts with the first lesson, resumes the open one, then moves on in order", () => {
    expect(nextLesson(live, facts([]))!.lesson_id).toBe("l00-11");
    expect(nextLesson(live, facts(["l00-01"], "l01-02"))!.lesson_id).toBe("l01-02");
    const order = nextLesson(live, facts(["l00-11"], "l00-11"))!;
    expect(order.lesson_id).toBe(live.lessons.filter((l) => l.stage_id === "s00").sort((x, y) => x.order - y.order)[1].lesson_id);
    expect(nextLesson(live, facts(live.lessons.map((l) => l.lesson_id)))).toBeNull();
  });
  it("shows each stage as finished, current, ready or not open", () => {
    const f = facts(b.lessons.filter((l) => l.stage_id === "s00").map((l) => l.lesson_id));
    const next = nextLesson(live, f);
    expect(live.stages.map((s) => stageState(live, f, s, next))).toEqual(["sofar", "current", "open", "closed", "closed", "closed", "closed", "closed"]);
  });
  it("calls a stage finished only when none of its lessons is still to be written", () => {
    const f = facts(b.lessons.filter((l) => l.stage_id !== "s02").map((l) => l.lesson_id));
    const next = nextLesson(live, f);
    expect(live.stages.slice(0, 2).map((s) => stageState(live, f, s, next))).toEqual(["sofar", "done"]);
  });
  it("leads from the last lesson of a stage to the next stage, and stops at the last lesson that is ready", () => {
    expect(nextOnPathway(live, "l00-10")?.lesson_id).toBe("l01-01");
    expect(nextOnPathway(live, "l02-02")).toBeUndefined();
    expect(nextOnPathway(b, "l00-10")).toBeUndefined();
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

describe("keeping the progress", () => {
  afterEach(() => { store.persistent = true; vi.unstubAllGlobals(); });

  it("says before a lesson starts, and on the home page, that this browser saves nothing", async () => {
    store.persistent = false;
    render(<I18nProvider initial="vi"><AudioProvider b={b}><LessonFlow b={b} lesson={lesson("l00-01")} completed={false} onComplete={async () => {}} /></AudioProvider></I18nProvider>);
    expect(screen.getByTestId("lesson-cover").querySelector(".notsaved")!.textContent).toMatch(/Tiến độ sẽ mất/);
    cleanup();
    window.location.hash = "#/";
    render(<App load={{ ok: true, bundle: b }} />);
    expect(await screen.findAllByText(/Tiến độ sẽ mất/)).toHaveLength(1);
  });

  it("says nothing of the kind when the progress is saved", () => {
    render(<I18nProvider initial="vi"><AudioProvider b={b}><LessonFlow b={b} lesson={lesson("l00-01")} completed={false} onComplete={async () => {}} /></AudioProvider></I18nProvider>);
    expect(document.querySelector(".notsaved")).toBeNull();
  });

  it("asks the browser once to keep the data, and lives with a refusal", async () => {
    const persist = vi.fn(async () => false);
    vi.stubGlobal("navigator", { storage: { persisted: async () => false, persist } });
    keepSaved();
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
    vi.stubGlobal("navigator", { storage: { persisted: async () => true, persist } });
    keepSaved();
    await Promise.resolve();
    expect(persist).toHaveBeenCalledTimes(1);
    vi.stubGlobal("navigator", {});
    expect(keepSaved).not.toThrow();
  });
});
