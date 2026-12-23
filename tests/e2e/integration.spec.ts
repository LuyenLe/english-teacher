// TU-07 end-to-end: shell -> lesson player -> exercise -> attempt stored in IndexedDB -> review (synthetic fixtures only).
import type { Page } from "@playwright/test";
import { test, expect } from "./base";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const trackExternal = (page: Page) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob|about):/.test(r.url())) external.push(r.url());
  });
  return external;
};
const idbDump = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ attempts: any[]; progress: any[] }>((resolve, reject) => {
        const open = indexedDB.open("english-teacher-local");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(["attempts", "progress"], "readonly");
          const a = tx.objectStore("attempts").getAll();
          const p = tx.objectStore("progress").getAll();
          tx.oncomplete = () => {
            db.close();
            resolve({ attempts: a.result, progress: p.result });
          };
        };
      }),
  );

test("journey A/B/C: shell -> lesson player -> exercise -> attempt in IndexedDB -> review -> retry -> resume; no console errors", async ({ page }) => {
  const external = trackExternal(page);
  const consoleErrors: string[] = [];
  // Known minor defect DEF-TU07-02: no favicon, so Chrome logs one "Failed to load resource ... 404" per load. Page-issued
  // requests with status >= 400 are still caught by the response handler below.
  page.on("console", (m) => m.type() === "error" && !/^Failed to load resource: the server responded with a status of 404/.test(m.text()) && consoleErrors.push(m.text()));
  page.on("pageerror", (e) => consoleErrors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && consoleErrors.push(`HTTP ${r.status()} ${r.url()}`));
  // shell
  await page.goto("/");
  await expect(page.getByRole("note")).toContainText("FIXTURE – NOT EDUCATIONAL CONTENT");
  await page.getByRole("link", { name: "PLACEHOLDER stage 00" }).click();
  await page.getByRole("link", { name: "PLACEHOLDER lesson A1" }).click();
  // lesson player: walk every block up to the exercise block, which is a stub in TU-04 (T4-3)
  await expect(page.locator("#blk-h")).toHaveText("Introduction and objectives");
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Next block" }).click();
  // TU-09: the exercise block links to the exercise screen (no prompt/answer shown in the player)
  await page.getByRole("link", { name: "Open exercise" }).click();
  await expect(page).toHaveURL(/#\/exercise\/ex-synth-1$/);
  await page.getByLabel("PLACEHOLDER B").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: incorrect")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();
  // stored in real IndexedDB, raw facts only
  await expect.poll(async () => (await idbDump(page)).attempts.length).toBe(2);
  const db = await idbDump(page);
  expect(db.attempts.map((a) => a.is_correct).sort()).toEqual([false, true]);
  expect(db.attempts.every((a) => a.score === null)).toBe(true);
  expect(db.progress).toHaveLength(1);
  expect(db.progress[0]).toMatchObject({ lesson_id: "lesson-synth-a1", attempts: 2, status: "in_progress", mastery_state: "not_evaluated", best_score: null, last_score: null });
  // full reload, then review
  await page.goto("/#/review");
  await page.reload();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(3);
  await expect(page.getByRole("cell", { name: "incorrect" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "correct", exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/recommend|you should|weak|mastered/i);
  // review -> reopen exercise
  await page.getByRole("link", { name: "ex-synth-1" }).first().click();
  await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
  // journey C: retry from review adds a third raw attempt and updates the progress counter (no scoring, no recommendation)
  await page.getByLabel("PLACEHOLDER B").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: incorrect")).toBeVisible();
  await expect.poll(async () => (await idbDump(page)).progress[0]?.attempts).toBe(3);
  // resume on home (journey B)
  await page.goto("/#/");
  await page.reload();
  const cont = page.getByRole("region", { name: "Continue learning" });
  await expect(cont).toContainText("PLACEHOLDER lesson A1");
  await expect(cont).toContainText("Attempts: 3");
  await expect(cont).toContainText("Mastery state: not evaluated");
  await cont.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PLACEHOLDER lesson A1");
  expect(external).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("journey D: draft/blocked/in_review content is marked unavailable and shows no draft text", async ({ page }) => {
  for (const id of ["lesson-synth-a3", "lesson-synth-b2", "lesson-synth-c1"]) {
    await page.goto(`/#/lesson/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This lesson is not available yet.");
    await expect(page.getByRole("button", { name: "Next block" })).toHaveCount(0);
  }
  await page.goto("/#/stage/stage-00");
  await expect(page.getByRole("link", { name: /A3/ })).toHaveCount(0);
});

test("FR-04 stays not implemented and an exercise without link does not create progress", async ({ page }) => {
  await page.goto("/#/exercise/ex-synth-single");
  await page.getByLabel("PLACEHOLDER B").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();
  await expect.poll(async () => (await idbDump(page)).attempts.length).toBe(1);
  expect((await idbDump(page)).progress).toHaveLength(0);
  await page.goto("/#/");
  await expect(page.getByText("No recent lesson yet.")).toBeVisible();
});

test("IndexedDB unavailable: warning shown, exercise still works in memory", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "indexedDB", { value: undefined, configurable: true }));
  await page.goto("/#/exercise/ex-synth-1");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();
  await page.goto("/#/review");
  await expect(page.getByText(/will be lost when the page is reloaded/)).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(2);
});

test("malformed URL escape shows not-found and <html lang> follows locale", async ({ page }) => {
  await page.goto("/#/lesson/%E0%A4%A");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/not found/i);
  await page.locator("header select").selectOption("vi");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

// Known, documented defect (not fixed in TU-07: outside the agreed hardening scope): the exercise-not-found page has no <h1>.
const KNOWN_AXE = new Set(["/#/exercise/does-not-exist"]);

const ROUTES = [
  "/", "/#/stage/stage-00", "/#/lesson/lesson-synth-a1", "/#/lesson/lesson-synth-a2", "/#/lesson/lesson-synth-a3", "/#/lesson/lesson-synth-b2",
  "/#/search", "/#/search?q=lesson", "/#/review", "/#/exercises",
  "/#/exercise/ex-synth-single", "/#/exercise/ex-synth-multi", "/#/exercise/ex-synth-matching", "/#/exercise/ex-synth-ordering",
  "/#/exercise/ex-synth-typed", "/#/exercise/ex-synth-listen", "/#/exercise/ex-synth-passage", "/#/exercise/ex-synth-1",
  "/#/exercise/does-not-exist", "/#/nope", "/#/lesson/%E0%A4%A",
];

test("axe (automated only; not a WCAG claim) on every route, en and vi, plus mobile overflow", async ({ page }) => {
  const results: Record<string, unknown> = {};
  const problems: string[] = [];
  // seed one attempt so the review table is covered
  await page.goto("/#/exercise/ex-synth-1");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();
  for (const locale of ["en", "vi"]) {
    for (const route of ROUTES) {
      await page.goto(route);
      await page.reload();
      if (locale === "vi") await page.locator("header select").selectOption("vi");
      await expect(page.locator("main")).toBeVisible();
      await page.waitForTimeout(100);
      await page.addScriptTag({ content: axeSource });
      const v = await page.evaluate(async () => (await (window as any).axe.run()).violations.map((x: any) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length })));
      results[`${locale} ${route}`] = v;
      if (v.length && !(KNOWN_AXE.has(route) && v.every((x: { id: string }) => x.id === "page-has-heading-one"))) problems.push(`${locale} ${route}: ${JSON.stringify(v)}`);
    }
  }
  await page.setViewportSize({ width: 360, height: 700 });
  const overflow: string[] = [];
  for (const route of ROUTES) {
    await page.goto(route);
    await page.reload();
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) overflow.push(route);
  }
  writeFileSync("docs/evidence/TU-07-axe-results.json", JSON.stringify({ tool: "axe-core (automated only, not a WCAG conformance claim)", routes: ROUTES.length, locales: ["en", "vi"], violations: results, overflow360: overflow }, null, 2) + "\n");
  expect(problems).toEqual([]);
  expect(overflow).toEqual([]);
});

test("informational metrics (no thresholds: G-10 is [ĐỀ XUẤT])", async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__lcp = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as any).__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    await page.goto("about:blank");
    await page.goto("/");
    await expect(page.getByRole("list", { name: "Learning pathway" })).toBeVisible();
    await page.waitForTimeout(300);
    samples.push(Math.round(await page.evaluate(() => (window as any).__lcp)));
  }
  writeFileSync("docs/evidence/TU-07-lcp.json", JSON.stringify({ note: "Informational only: headless system Chrome, local 127.0.0.1 preview server, no throttling. G-10 is [ĐỀ XUẤT]; no threshold is set.", route: "/", lcp_ms_samples: samples }, null, 2) + "\n");
  expect(samples.length).toBe(5);
});

test("TU-09: learner marks a lesson complete after viewing all blocks; persists across reload; independent of score", async ({ page }) => {
  await page.goto("/#/lesson/lesson-synth-a1");
  await expect(page.getByRole("button", { name: "Mark complete" })).toHaveCount(0);
  for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Next block" }).click();
  await page.getByRole("button", { name: "Mark complete" }).click();
  await expect(page.getByTestId("lesson-completed")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("lesson-completed")).toBeVisible();
  const dump = await idbDump(page);
  expect(dump.progress.find((p: any) => p.lesson_id === "lesson-synth-a1")).toMatchObject({ status: "completed", best_score: null, last_score: null });
});
