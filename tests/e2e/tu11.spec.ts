// TU-11 (CEO decisions 5, 6, 7). Evidence is SIMULATED (headless system Chrome, CDP CPU throttle + network profile);
// it is NOT a measurement on a real Android device and NOT a WCAG conformance claim.
import { chromium, type Page } from "@playwright/test";
import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const ROUTES = [
  "/", "/#/stage/stage-00", "/#/lesson/lesson-synth-a1", "/#/lesson/lesson-synth-a2", "/#/lesson/lesson-synth-a3", "/#/lesson/lesson-synth-b2",
  "/#/search", "/#/search?q=lesson", "/#/review", "/#/exercises",
  "/#/exercise/ex-synth-single", "/#/exercise/ex-synth-multi", "/#/exercise/ex-synth-matching", "/#/exercise/ex-synth-ordering",
  "/#/exercise/ex-synth-typed", "/#/exercise/ex-synth-listen", "/#/exercise/ex-synth-passage", "/#/exercise/ex-synth-1",
  "/#/exercise/does-not-exist", "/#/nope", "/#/lesson/%E0%A4%A",
];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test("TU-11 default UI is Vietnamese, <html lang=vi>, learning content marked lang=en (no switching needed)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("heading", { level: 1, name: "Lộ trình học" })).toBeVisible();
  await expect(page.locator('main h2 a[lang="en"]').first()).toBeVisible();
});

test("TU-11 axe WCAG 2.1 A/AA rule set incl. colour contrast, every route, Vietnamese UI (automated part only)", async ({ page }) => {
  const results: Record<string, unknown> = {};
  const problems: string[] = [];
  await page.goto("/#/exercise/ex-synth-1");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByText("Kết quả: đúng")).toBeVisible();
  for (const route of ROUTES) {
    await page.goto(route);
    await page.reload();
    await expect(page.locator("main")).toBeVisible();
    await page.waitForTimeout(100);
    await page.addScriptTag({ content: axeSource });
    const r = await page.evaluate(async (tags) => {
      const a = await (window as any).axe.run(document, { runOnly: { type: "tag", values: tags } });
      return { violations: a.violations.map((x: any) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length })), incomplete: a.incomplete.map((x: any) => ({ id: x.id, nodes: x.nodes.length })) };
    }, WCAG_TAGS);
    results[route] = r;
    // page-has-heading-one is a best-practice rule, not in the WCAG tag set, so it is not expected here.
    if (r.violations.length) problems.push(`${route}: ${JSON.stringify(r.violations)}`);
  }
  writeFileSync(
    "docs/evidence/TU-11-axe-wcag21aa.json",
    JSON.stringify({ tool: "axe-core " + (await page.evaluate(() => (window as any).axe.version)), tags: WCAG_TAGS, locale: "vi", routes: ROUTES.length, note: "Automated rules only. Not a WCAG 2.1 AA conformance claim; see docs/qa/TU-11-wcag-manual-checklist.md for the manual checks that were done and those still open.", results }, null, 2) + "\n",
  );
  expect(problems).toEqual([]);
});

test("TU-11 export: pressing the button downloads a valid JSON file; nothing is exported or sent before that; no import control", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.hostname !== "127.0.0.1" && !/^(data|blob|about):/.test(r.url())) external.push(r.url()); });
  const downloads: string[] = [];
  page.on("download", (d) => downloads.push(d.suggestedFilename()));
  await page.goto("/#/exercise/ex-synth-1");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByText("Kết quả: đúng")).toBeVisible();
  await page.goto("/#/review");
  await page.reload();
  const btn = page.getByRole("button", { name: "Xuất tiến độ (JSON)" });
  await expect(btn).toBeVisible();
  expect(downloads).toEqual([]);
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), btn.click()]);
  expect(dl.suggestedFilename()).toMatch(/^english-teacher-progress-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await dl.path();
  const data = JSON.parse(readFileSync(path!, "utf8"));
  expect(data.format).toBe("english-teacher.progress-export");
  expect(data.version).toBe(1);
  expect(data.attempts.length).toBeGreaterThanOrEqual(1);
  expect(data.attempts[0].exercise_id).toBe("ex-synth-1");
  await expect(page.getByText("Đã tạo tệp xuất.")).toBeVisible();
  expect(external).toEqual([]);
});

test("TU-11 keyboard: export button has visible focus and is operable with Enter", async ({ page }) => {
  await page.goto("/#/review");
  const btn = page.getByRole("button", { name: "Xuất tiến độ (JSON)" });
  await expect(btn).toBeVisible();
  await btn.focus();
  const outline = await btn.evaluate((e) => getComputedStyle(e).outlineStyle + " " + getComputedStyle(e).outlineWidth);
  expect(outline).not.toMatch(/^none/);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.keyboard.press("Enter")]);
  expect(dl.suggestedFilename()).toMatch(/\.json$/);
});

test("TU-11 reflow (manual-check helper for WCAG 1.4.10): no horizontal scroll at 320px wide with root font 200%", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const bad: string[] = [];
  for (const route of ROUTES) {
    await page.goto(route);
    await page.reload();
    await expect(page.locator("main")).toBeVisible();
    await page.addStyleTag({ content: "html{font-size:200%!important}" });
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) bad.push(route);
  }
  expect(bad).toEqual([]);
});

// ---- Performance: SIMULATION ONLY ----
// Profile (assumption, documented in docs/qa/TU-11-performance-simulation.md): CPU 4x slowdown (Lighthouse "mobile" setting,
// stand-in for a mid-range Android) and network 1.6 Mbps down / 750 Kbps up / 150 ms RTT (Lighthouse "Slow 4G" profile, a
// conservative 4G stand-in). Cold load = fresh browser context per run (empty HTTP cache, empty IndexedDB, no service worker).
const PROFILE = { cpuSlowdown: 4, downloadKbps: 1600, uploadKbps: 750, rttMs: 150 };
const RUNS = 7;
const TARGET_MS = 3000;

async function oneColdRun(url: string) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page: Page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: PROFILE.rttMs, downloadThroughput: (PROFILE.downloadKbps * 1024) / 8, uploadThroughput: (PROFILE.uploadKbps * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: PROFILE.cpuSlowdown });
    await page.addInitScript(() => {
      const w = window as any;
      w.__t = { h1: 0, interactive: 0 };
      const mo = new MutationObserver(() => {
        const h1 = document.querySelector("main h1");
        if (h1 && !w.__t.h1) {
          w.__t.h1 = performance.now();
          // "Interactive" = the first screen is rendered AND a React event handler responds: switch the language select to en
          // and observe <html lang> change (needs hydration/mount + handler + re-render), measured from navigation start.
          const sel = document.querySelector("header select") as HTMLSelectElement | null;
          const obs = new MutationObserver(() => { if (document.documentElement.lang === "en" && !w.__t.interactive) { w.__t.interactive = performance.now(); obs.disconnect(); } });
          obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
          if (sel) { sel.value = "en"; sel.dispatchEvent(new Event("change", { bubbles: true })); }
          mo.disconnect();
        }
      });
      mo.observe(document, { childList: true, subtree: true });
    });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => (window as any).__t.interactive > 0, undefined, { timeout: 30000 });
    const m = await page.evaluate(() => {
      const w = window as any;
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      return { first_screen_rendered_ms: w.__t.h1, interactive_ms: w.__t.interactive, load_event_ms: nav.loadEventEnd, transfer_bytes: nav.encodedBodySize + res.reduce((a, r) => a + r.encodedBodySize, 0) };
    });
    return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.round(v as number)]));
  } finally {
    await browser.close();
  }
}

test("TU-11 performance (SIMULATED, not a real device): first screen interactive <= 3000 ms under CPU 4x + Slow-4G profile, cold load", async ({ baseURL }) => {
  test.setTimeout(180000);
  const runs: Record<string, number>[] = [];
  for (let i = 0; i < RUNS; i++) runs.push((await oneColdRun(baseURL + "/")) as Record<string, number>);
  const inter = runs.map((r) => r.interactive_ms).sort((a, b) => a - b);
  const summary = { median_interactive_ms: inter[Math.floor(inter.length / 2)], max_interactive_ms: inter[inter.length - 1], min_interactive_ms: inter[0], target_ms: TARGET_MS, within_target_in_simulation: inter[inter.length - 1] <= TARGET_MS };
  writeFileSync(
    "docs/evidence/TU-11-perf-simulated.json",
    JSON.stringify(
      {
        kind: "SIMULATION ONLY (mô phỏng). Not measured on a real Android device; does not establish the CEO target on real hardware.",
        environment: "headless system Chrome via Playwright, local preview server on 127.0.0.1 (production build), mobile viewport 360x740, DPR 2",
        profile: PROFILE,
        cold_load: "fresh browser context per run, cache disabled, empty IndexedDB",
        definitions: { first_screen_rendered_ms: "navigation start to first <h1> in main (client-rendered)", interactive_ms: "navigation start to a React event handler visibly taking effect (language select -> <html lang>)" },
        runs: RUNS,
        summary,
        samples: runs,
      },
      null,
      2,
    ) + "\n",
  );
  expect(summary.max_interactive_ms).toBeLessThanOrEqual(TARGET_MS);
});
