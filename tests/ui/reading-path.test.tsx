// @vitest-environment jsdom
// From letters to a word nobody has read to the learner: the alphabet first, joining an ending, reading alone; and the rhythm around it (DR-003).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ContentBundle } from "../../packages/content-schema/src";
import type { Attempt, Lesson } from "../../packages/content-schema/src/schemas";
import { convert, readSource } from "../../tools/draft-import/convert";
import { AudioProvider } from "../../apps/web/src/media/audio";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { LessonFlow } from "../../apps/web/src/lesson/LessonFlow";
import { lessonSteps } from "../../apps/web/src/lesson/steps";
import type { Facts } from "../../apps/web/src/home/progress";
import { markReviewed, readAge, reviewedToday, RHYTHM, rhythm, saveAge, todaysReview, wordsRead } from "../../apps/web/src/learn/rhythm";

const root = join(import.meta.dirname, "../..");
const parsed = ContentBundle.parse(convert(readSource(root)).bundle);
// Only for these tests: the sounds count as usable, so that playing them can be seen.
const b = { ...parsed, assets: parsed.assets.map((a) => ({ ...a, qa_status: "approved" as const })) };
const lesson = (id: string) => b.lessons.find((l) => l.lesson_id === id)!;
const inOrder = [...b.lessons].sort((x, y) => x.order - y.order);
const played: string[] = [];

async function open(l: Lesson, view: string | ((i: string) => boolean)) {
  const at = lessonSteps(b, l).findIndex((s) => (typeof view === "string" ? s.block.metadata.view === view : view(s.exercise?.exercise_id ?? "")));
  localStorage.setItem(`et-place:main:${l.lesson_id}:${l.content_version}`, JSON.stringify({ at, max: 99 }));
  render(<I18nProvider initial="vi"><AudioProvider b={b}><LessonFlow b={b} lesson={l} completed={false} onComplete={async () => {}} /></AudioProvider></I18nProvider>);
  await act(async () => fireEvent.click(document.querySelector(".cover .primary")!));
  return lessonSteps(b, l)[at];
}
const click = (sel: string, n = 0) => act(async () => fireEvent.click(document.querySelectorAll(sel)[n]));

beforeEach(() => {
  localStorage.clear();
  played.length = 0;
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (this: HTMLMediaElement) { played.push(this.src); });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe("the order of learning", () => {
  it("begins with the alphabet, A to Z, before anything else", () => {
    const first = inOrder.slice(0, 4);
    expect(first.map((l) => l.lesson_id)).toEqual(["l00-11", "l00-12", "l00-13", "l00-14"]);
    const named = first.flatMap((l) => l.blocks.filter((k) => k.metadata.view === "letter_cards" && !k.metadata.mixed).flatMap((k) => k.metadata.letters as string[]));
    expect(named.join("")).toBe("abcdefghijklmnopqrstuvwxyz");
  });
  it("shows at most four new letters before the learner tries them", () => {
    for (const l of inOrder.slice(0, 4)) {
      const s = lessonSteps(b, l);
      s.forEach((x, i) => {
        if (x.block.metadata.view !== "letter_cards" || x.block.metadata.mixed) return;
        expect((x.block.metadata.letters as string[]).length).toBeLessThanOrEqual(4);
        expect(s[i + 1].exercise, `${l.lesson_id} ${x.id}`).toBeTruthy();
      });
    }
  });
  it("every phonics lesson: sound by sound, then ending and first sound, then new words alone", () => {
    for (const l of inOrder.filter((x) => x.stage_id !== "s00")) {
      const v = lessonSteps(b, l).map((s) => s.block.metadata.view);
      expect(v.indexOf("blend"), l.lesson_id).toBeGreaterThan(0);
      expect(v.indexOf("onset_rime"), l.lesson_id).toBeGreaterThan(v.indexOf("blend"));
      expect(v.indexOf("read_cards"), l.lesson_id).toBeGreaterThan(v.indexOf("onset_rime"));
    }
  });
  it("the order of the sounds has not moved", () => {
    const map = JSON.parse(readFileSync(join(root, "content-drafts/curriculum-map/gpc_progression.json"), "utf8"));
    expect(map.gpcs.map((g: { grapheme: string }) => g.grapheme).join(" ")).toBe("s a t p i n m d g o c k e u r h b f l j v w y z x s sh ch ck ff ll ss zz");
  });
});

describe("teaching screens", () => {
  it("a letter card is heard, then said, and the next letter follows", async () => {
    await open(lesson("l00-11"), "letter_cards");
    expect(document.querySelector(".lettercard")!.textContent).toBe("Aa");
    await click(".lettercards .speaker.big");
    expect(screen.getByText("Con đọc to lên nào.")).toBeTruthy();
    await click(".lettercards .secondary");
    expect(document.querySelector(".lettercard")!.textContent).toBe("Bb");
  });
  it("joins the end first, then the first sound, and only then shows the word", async () => {
    await open(lesson("l01-01"), "onset_rime");
    const boxes = () => [...document.querySelectorAll(".joincard .join .box")].map((x) => x.textContent);
    expect(boxes()).toEqual(["a", "t"]);
    expect(document.querySelector(".joincard .reveal")).toBeNull();
    await click(".joincard .speaker.big");
    expect(boxes()).toEqual(["s", "at"]);
    expect(document.querySelector(".joincard .reveal")).toBeNull();
    await click(".joincard .speaker.big");
    expect(document.querySelector(".joincard .reveal")!.textContent).toContain("sat");
    await click(".joincard .onset", 1); // change the first letter: the learner reads again before the word is given
    expect(boxes()).toEqual(["p", "at"]);
    expect(document.querySelector(".joincard .reveal")).toBeNull();
  });
  it("a new word is read before it can be heard", async () => {
    await open(lesson("l01-02"), "read_cards");
    const word = document.querySelector(".readcard")!.getAttribute("data-word")!;
    played.length = 0;
    expect(document.querySelector(".readcard .wordpic")).toBeNull();
    await click(".readcard .ghostbtn");
    expect(played.some((x) => x.includes(`aud-wd-${word}`))).toBe(false);
    await click(".readcard .speaker.big");
    expect(played.some((x) => x.includes(`aud-wd-${word}`))).toBe(true);
  });
  it("answers that are voices are not printed, and tapping one plays it", async () => {
    const l = lesson("l01-01");
    const e = b.exercises.find((x) => x.lesson_id === "l01-01" && x.interaction === "pick_sound")!;
    await open(l, (id) => id === e.exercise_id);
    const voices = [...document.querySelectorAll<HTMLElement>(".voice")];
    expect(voices.map((v) => v.textContent)).toEqual(["1", "2", "3"]);
    for (const v of voices) expect(v.getAttribute("aria-label")).toMatch(/^Tiếng \d$/);
    const right = voices.find((v) => v.dataset.option === e.answer_key![0])!;
    played.length = 0;
    await act(async () => fireEvent.click(right));
    expect(played.at(-1)).toContain(`aud-wd-${e.target!.text}`);
    await click(".stepfoot .primary");
    expect(document.querySelector(".feedback .ok")).toBeTruthy();
    expect(right.textContent).toContain(e.target!.text);
  });
});

describe("rhythm: rest, spacing, words read", () => {
  const facts = (done: string[], when: [string, string][] = []): Facts =>
    ({ progress: new Map(done.map((d) => [d, { lesson_id: d, status: "completed" } as never])), tried: new Set(), solved: new Set(), last: null, when: new Map(when), rows: [] });
  const live = { ...b, lessons: b.lessons.map((l) => ({ ...l, status: "published" as const })) };
  it("offers a rest after a while, keeps the place, and never forces it", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    saveAge("4-5");
    const l = lesson("l00-11");
    await open(l, "letter_cards");
    await click(".stepfoot .primary");
    expect(screen.queryByTestId("rest")).toBeNull();
    vi.setSystemTime(Date.now() + (RHYTHM["4-5"].minutes + 4) * 60000);
    await click(".stepfoot .ghostbtn"); // skip this exercise: a step forward
    expect(screen.getByTestId("rest")).toBeTruthy();
    await click(".restcard .ghostbtn");
    expect(screen.queryByTestId("rest")).toBeNull();
    expect(document.querySelector(".step")).toBeTruthy();
  });
  it("the age is optional and stays in this browser", () => {
    expect(readAge()).toBeNull();
    expect(rhythm()).toEqual(RHYTHM["5-6"]);
    saveAge("9+");
    expect(rhythm().review).toBe(8);
    saveAge(null);
    expect(Object.keys(localStorage)).toEqual([]);
  });
  it("the daily review takes finished lessons only, the longest rested first, one from each before a second", () => {
    expect(todaysReview(live, facts([]), 5)).toEqual([]);
    const ids = (l: string) => live.exercises.filter((e) => e.lesson_id === l).map((e): [string, string] => [e.exercise_id, l === "l00-12" ? "2026-12-01T10:00:00Z" : "2026-12-20T10:00:00Z"]);
    const list = todaysReview(live, facts(["l00-11", "l00-12"], [...ids("l00-11"), ...ids("l00-12")]), 4);
    expect(list.map((e) => e.lesson_id)).toEqual(["l00-12", "l00-11", "l00-12", "l00-11"]);
    for (const e of list) expect(e.type).not.toBe("short_written_response");
    expect(new Set(list.map((e) => e.exercise_id)).size).toBe(4);
  });
  it("the result of a try has no say in what comes back", () => {
    const f = facts(["l01-01"]);
    const x = todaysReview(live, f, 5).map((e) => e.exercise_id);
    const y = todaysReview(live, { ...f, solved: new Set(live.exercises.map((e) => e.exercise_id)) }, 5).map((e) => e.exercise_id);
    expect(y).toEqual(x);
  });
  it("is done once a day", () => {
    const d = new Date(2026, 11, 26, 9);
    expect(reviewedToday(d)).toBe(false);
    markReviewed(d);
    expect(reviewedToday(new Date(2026, 11, 26, 20))).toBe(true);
    expect(reviewedToday(new Date(2026, 11, 27, 9))).toBe(false);
  });
  it("counts a word as read only when the learner read it in print and was right", () => {
    const e = b.exercises.find((x) => x.lesson_id === "l01-01" && x.target?.kind === "word")!;
    const listen = b.exercises.find((x) => x.type === "listen_and_select" && !x.target)!;
    const a = (id: string, ok: boolean): Attempt => ({ attempt_id: `a-${id}-${ok}`, learner_id: "local", exercise_id: id, submitted_answer: null, is_correct: ok, score: null, feedback_id: null, created_at: "2026-12-26T10:00:00Z" }) as never;
    expect(wordsRead(b, [a(e.exercise_id, false), a(listen.exercise_id, true)])).toEqual([]);
    expect(wordsRead(b, [a(e.exercise_id, true), a(e.exercise_id, true)])).toEqual([e.target!.text]);
  });
});
