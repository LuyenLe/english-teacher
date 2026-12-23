// Browser walk of the draft preview. Usage: start `vite preview --config tools/draft-import/vite.preview.config.ts`, then
// node tools/draft-import/walk.mjs [screenshot-dir]
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://127.0.0.1:4188";
const bundle = JSON.parse(readFileSync(new URL("../../dist/draft-import/bundle.json", import.meta.url), "utf8"));
const shots = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const problems = [];
let external = 0;
page.on("pageerror", (e) => problems.push(`pageerror ${page.url()} ${e.message}`));
page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("favicon.ico") && problems.push(`console ${page.url()} ${m.text()}`));
page.on("request", (r) => !r.url().startsWith(new URL(base).origin) && !r.url().startsWith("data:") && external++);
// No screen may claim the content is approved or published, or call it a fixture.
const FALSE_CLAIM = /đã được duyệt|đã duyệt|đã xuất bản|\(approved\)|published|fixture/i;
const banner = async () => {
  if (!(await page.getByTestId("draft-banner").isVisible())) problems.push(`no banner ${page.url()}`);
  const text = await page.locator("body").innerText();
  const hit = text.replace(/chưa (được )?duyệt/gi, "").match(FALSE_CLAIM);
  if (hit) problems.push(`claim "${hit[0]}" at ${page.url()}`);
};
const overflow = async () => (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) && problems.push(`horizontal overflow ${page.url()}`);

await page.goto(`${base}/`);
await banner();
if (shots) await page.screenshot({ path: `${shots}/home.png` });
for (const s of bundle.stages) {
  await page.goto(`${base}/#/stage/${s.stage_id}`);
  await banner();
}
let blocks = 0;
for (const l of bundle.lessons) {
  await page.goto(`${base}/#/lesson/${l.lesson_id}`);
  await page.getByRole("heading", { level: 1 }).filter({ hasText: "[NHÁP]" }).waitFor({ timeout: 5000 });
  for (let i = 0; i < l.blocks.length; i++) {
    await page.locator("ol.steps button").nth(i).click();
    await banner();
    await overflow();
    blocks++;
  }
  if (shots && l.lesson_id === "l01-01") await page.screenshot({ path: `${shots}/lesson.png` });
}
let exercises = 0;
for (const e of bundle.exercises) {
  await page.goto(`${base}/#/exercise/${e.exercise_id}`);
  await page.locator("form").first().waitFor({ timeout: 5000 });
  await banner();
  await overflow();
  exercises++;
}
if (shots) {
  await page.goto(`${base}/#/exercise/ex-l00-01-01`);
  await page.screenshot({ path: `${shots}/exercise.png` });
}
for (const route of ["review", "exercises", "search?q=a"]) {
  await page.goto(`${base}/#/${route}`);
  await banner();
}
const dbs = await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
await browser.close();
console.log(JSON.stringify({ lessons: bundle.lessons.length, blocks, exercises, externalRequests: external, databases: dbs, problems: problems.length }));
for (const p of [...new Set(problems)].slice(0, 30)) console.log(p);
process.exit(problems.length ? 1 : 0);
