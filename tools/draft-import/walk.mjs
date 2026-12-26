// Does every lesson of the draft preview the way a learner would: opens it, answers every exercise on screen, writes on every pad, finishes it.
// Usage: npm run draft:build && npm run draft:preview   then   node tools/draft-import/walk.mjs [--size 390x844] [--lessons l00-01,l01-01] [--shots DIR] [--wrong]
// --wrong answers wrongly twice first and expects help, then the revealed answer.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "@playwright/test";

const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const base = process.env.BASE_URL ?? "http://127.0.0.1:4188";
const [width, height] = arg("--size", "1280x860").split("x").map(Number);
const only = arg("--lessons", "")?.split(",").filter(Boolean);
const shots = arg("--shots", null);
const wrongFirst = process.argv.includes("--wrong");
if (shots) mkdirSync(shots, { recursive: true });
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const b = JSON.parse(readFileSync(new URL("../../dist/draft-import/bundle.json", import.meta.url), "utf8"));
const exOf = new Map(b.exercises.map((e) => [e.exercise_id, e]));
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 600, reducedMotion: "reduce" });
const page = await ctx.newPage();
page.setDefaultTimeout(5000);
const problems = new Set();
let external = 0;
const stats = { lessons: 0, steps: 0, answered: 0, written: 0, played: 0, axePages: 0 };
let where = "";
process.on("uncaughtException", async (e) => { console.log(`STOPPED at ${where}: ${String(e.message).split("\n")[0]}`); for (const p of problems) console.log(p); if (shots) await page.screenshot({ path: `${shots}/stopped.png` }).catch(() => {}); process.exit(2); });
const bad = (m) => problems.add(`${where}: ${m}`);
page.on("pageerror", (e) => bad(`pageerror ${e.message}`));
page.on("console", (m) => m.type() === "error" && bad(`console ${m.text().slice(0, 160)}`));
page.on("request", (r) => !r.url().startsWith(new URL(base).origin) && !/^(data|blob):/.test(r.url()) && external++);
page.on("response", (r) => r.status() >= 400 && bad(`HTTP ${r.status()} ${r.url()}`));

const words = (t) => ` ${t.toLowerCase().replace(/[.,!?“”":]/g, " ").split(/\s+/).join(" ")} `;
const FALSE_CLAIM = /đã được duyệt|đã duyệt|đã xuất bản|\(approved\)|published|fixture|PROPOSAL/i;
async function look() {
  const s = await page.evaluate(() => ({ text: document.body.innerText, wide: document.documentElement.scrollWidth > window.innerWidth + 1, small: [...document.querySelectorAll("main button, main a")].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.height < 40 || r.width < 24) && !x.closest(".reading, .keys, .crumbs, p, h2, h3"); }).map((x) => x.className + "|" + x.innerText.slice(0, 20)) }));
  if (s.wide) bad("horizontal overflow");
  if (s.small.length) bad(`small touch target ${s.small[0]}`);
  if (!s.text.includes("NHÁP – CHƯA DUYỆT")) bad("draft banner missing");
  const ipa = s.text.match(/.{0,15}[\u0250-\u02af\u00e6\u00f0\u03b8\u014b\u02c8\u02d0].{0,15}/);
  if (ipa) bad(`phonetic symbols on screen: ${ipa[0]}`);
  const claim = s.text.replace(/chưa (được )?duyệt/gi, "").match(FALSE_CLAIM);
  if (claim) bad(`false claim "${claim[0]}"`);
  return s.text;
}
async function runAxe() {
  await page.addScriptTag({ content: axe });
  const v = await page.evaluate(async () => (await window.axe.run()).violations.map((x) => `${x.id} ${x.nodes[0].target} ${(x.nodes[0].failureSummary ?? "").split("\n")[1] ?? ""}`));
  stats.axePages++;
  v.forEach((x) => bad(`axe ${x}`));
}
const work = page.locator(".activity");
const print = (t) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);

/** Puts an answer on the screen. `key` is in answer_key form. */
async function answer(e, key) {
  const i = e.interaction;
  if (i === "spell" || i === "write_sentence") {
    if (i === "spell" && key[0].length < 5) {
      const old = await work.locator("input").inputValue();
      for (let n = 0; n < old.length; n++) await work.locator(".erase").click();
      for (const c of key[0]) await work.locator(".keys button").filter({ hasText: print(c) }).click();
    } else await work.locator("input").fill(key[0]);
  } else if (i === "match") {
    for (const k of key) {
      const [l, r] = k.split(":");
      await work.locator(".match .col").nth(0).locator("button").nth(Number(l)).click();
      await work.locator(".match .col").nth(1).locator("button").filter({ hasText: print(e.options.find((o) => o.id === r).text) }).click();
    }
  } else if (i === "tap_order") {
    for (const w of key) await work.locator(`.wordbtn[aria-pressed=false]`).filter({ hasText: print(w) }).first().click();
  } else if (e.type === "ordering") {
    while (await work.locator(".slots .tile").count()) await work.locator(".slots .tile").first().click();
    for (const w of key) await work.locator(".bank .tile:enabled").filter({ hasText: print(w) }).first().click();
  } else if (i === "pick_sound") {
    await work.locator(`.voice[data-option="${key[0]}"]`).click();
  } else if (i === "tap_spot") {
    await work.locator(`.spot[data-option="${key[0]}"]`).click();
  } else {
    if (e.type === "multiple_select") for (const c of await work.locator(".choice[aria-checked=true]").all()) await c.click();
    for (const k of key) {
      const img = e.option_images?.find((x) => x.option === k);
      const o = e.options.find((x) => x.id === k);
      await (img ? work.getByAltText(img.alt) : work.locator(".choice").filter({ hasText: print(o.text) }).first()).click();
    }
  }
}
function wrongKey(e, n) {
  const k = e.answer_key;
  if (e.interaction === "spell") return [n ? k[0] + "x" : (k[0][0] === "z" ? "b" : "z") + k[0].slice(1)];
  if (e.interaction === "write_sentence") return [n ? k[0].split(" ").slice(1).join(" ") : k[0].slice(0, -1)];
  if (e.interaction === "match") return k.map((x, i) => `${x.split(":")[0]}:${k[(i + 1) % k.length].split(":")[1]}`);
  if (e.type === "ordering") { const r = [...k.slice(1), k[0]]; return r.join() === k.join() ? null : r; }
  if (e.type === "multiple_select") { const w = e.options.find((o) => !k.includes(o.id)); return w ? [w.id] : k.slice(1); }
  const w = e.options.filter((o) => !k.includes(o.id))[n];
  return w ? [w.id] : null;
}
async function scribble() {
  const pads = await work.locator("canvas").all();
  for (const c of pads) {
    await c.scrollIntoViewIfNeeded();
    const r = await c.boundingBox();
    if (!r || r.width < 100) { bad("writing area too small"); continue; }
    await page.mouse.move(r.x + r.width * 0.2, r.y + r.height * 0.4);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width * 0.5, r.y + Math.min(r.height * 0.6, 60), { steps: 4 });
    await page.mouse.up();
  }
}
async function doExercise(e) {
  const before = await look();
  // Nothing that must be heard may be readable before the answer.
  const secret = e.interaction === "spell" ? e.answer_key : e.interaction === "write_sentence" ? e.answer_key : (e.dictation ?? []).map((d) => d.text);
  for (const s of secret) if (s !== "a" && s !== "the" && words(before).includes(words(s))) bad(`${e.exercise_id} shows its answer "${s}"`);
  const heard = e.interaction === "write" ? [] : [...e.audio.stimulus];
  const hasAll = heard.every((x) => b.assets.some((a) => a.asset_id === x));
  if (heard.length && !hasAll && !(await work.getByTestId("adult-reads").count())) bad(`${e.exercise_id} needs a sound but offers neither a file nor an adult line`);
  if (heard.length && hasAll) { if (!(await work.locator(".speaker.big").count())) bad(`${e.exercise_id} has sound but no play button`); else stats.played++; }
  if (e.interaction === "write") {
    for (let n = 0; n < 12 && !(await work.locator(".checklist").count()); n++) { if (e.dictation?.[n] && !(await work.locator(".speaker.big").count()) && !(await work.getByTestId("adult-reads").count())) bad(`${e.exercise_id} word ${n + 1} can not be heard`); await scribble(); await work.locator(".stepfoot .primary").click(); }
    await look();
    for (const c of await work.locator(".checklist input").all()) await c.check();
    await work.locator(".stepfoot .primary").click();
    await work.locator(".feedback .ok").waitFor();
    stats.written++;
    return;
  }
  // Picture answers are for learners who can not read yet: every picture can be heard, and no printed word gives it away.
  if (e.option_images && e.option_images.length === e.options.length) {
    const can = e.options.filter((o) => b.assets.some((a) => a.asset_id === `aud-wd-${o.text}`)).length;
    if ((await work.locator(".hearchoice .speaker").count()) !== can) bad(`${e.exercise_id} has pictures without a Listen button`);
    for (const o of e.options) if (o.text !== e.target?.text && words(before).includes(words(o.text)) && !words(e.prompt ?? "").includes(words(o.text))) bad(`${e.exercise_id} prints the picture word "${o.text}"`);
  }
  if (e.interaction === "pick_sound") {
    const asked = e.target.text.toLowerCase();
    for (const v of await work.locator(".voice").all()) if (!/^\d$/.test((await v.innerText()).trim())) bad(`${e.exercise_id} prints its answers`);
    if (!e.options.some((o) => o.text.toLowerCase() === asked)) bad(`${e.exercise_id} has no voice for ${asked}`);
  }
  const go = work.locator(".stepfoot .primary");
  if (wrongFirst) {
    for (const n of [0, 1]) {
      const k = wrongKey(e, n);
      if (!k) break;
      await answer(e, k);
      await go.click();
      if (n === 0) { await work.locator(".feedback .no").waitFor({ timeout: 3000 }).catch(() => bad(`${e.exercise_id} gives no help after a wrong answer`)); await look(); }
      else { await work.locator(".feedback .tell").first().waitFor({ timeout: 3000 }).catch(() => bad(`${e.exercise_id} does not show the answer after two tries`)); await look(); stats.answered++; return; }
    }
  }
  await answer(e, e.answer_key);
  await go.click();
  await work.locator(".feedback .ok").waitFor({ timeout: 3000 }).catch(() => bad(`${e.exercise_id} rejects its own answer`));
  await look();
  stats.answered++;
}

where = "home";
await page.goto(`${base}/`);
await page.waitForTimeout(200);
await look();
await runAxe();
if (shots) await page.screenshot({ path: `${shots}/home.png`, fullPage: true });
for (const s of b.stages) {
  where = s.stage_id;
  await page.goto(`${base}/#/stage/${s.stage_id}`);
  await page.waitForTimeout(80);
  await look();
  if (["s00", "s01", "s05"].includes(s.stage_id)) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${s.stage_id}.png`, fullPage: true }); }
}
/** A child taps twice: only one step may go by, and the feedback must stay. The rest of the walk then runs without the short pause that guards this. */
async function doubleTap() {
  const now = () => page.locator(".step").getAttribute("data-step");
  const first = await now();
  await page.waitForTimeout(600);
  await page.locator(".stepfoot .primary").dblclick();
  await page.waitForTimeout(150);
  const second = await now();
  await page.waitForTimeout(600);
  await page.locator(".stepfoot .ghostbtn").dblclick(); // back, or skip
  await page.waitForTimeout(600);
  const steps = b.lessons.find((x) => x.blocks.some((k) => k.block_id === first)).blocks.slice().sort((x, y) => x.order - y.order).map((k) => k.block_id);
  if (steps.indexOf(second) !== 1) bad("a double tap skipped a step");
  if (Math.abs(steps.indexOf(await now()) - 1) !== 1) bad("a double tap on the small button moved more than one step");
  await page.addStyleTag({ content: ".stepfoot button, .finish a.primary { animation: none !important; }" });
  while ((await now()) !== first) { await page.locator(".flowbar .tracker button").first().click(); await page.waitForTimeout(100); }
}
const seenKinds = new Set();
for (const l of b.lessons.filter((x) => !only.length || only.includes(x.lesson_id))) {
  where = l.lesson_id;
  await page.goto(`${base}/#/lesson/${l.lesson_id}`);
  await page.getByTestId("lesson-cover").waitFor();
  await look();
  if (!stats.lessons) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${l.lesson_id}-cover.png` }); }
  await page.locator(".cover .primary").click();
  if (!stats.lessons) await doubleTap();
  for (const [n, k] of [...l.blocks].sort((x, y) => x.order - y.order).entries()) {
    where = `${l.lesson_id} step ${n + 1}`;
    await page.locator(`[data-step="${k.block_id}"]`).waitFor({ timeout: 4000 });
    stats.steps++;
    const e = exOf.get(k.metadata.exercise_id);
    const kind = e ? `${e.interaction}${e.write_mode ?? ""}${e.passage_block_id ? "p" : ""}` : k.metadata.view;
    const fresh = !seenKinds.has(kind);
    seenKinds.add(kind);
    if (height >= 660) {
      const under = await page.evaluate(() => { const p = document.querySelector(".pad"); return p && window.scrollY === 0 ? p.getBoundingClientRect().bottom - document.querySelector(".stepfoot").getBoundingClientRect().top : 0; });
      if (under > 12) bad(`the bar at the bottom covers ${Math.round(under)} px of the writing area`);
    }
    if (fresh) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${l.lesson_id}-${String(n + 1).padStart(2, "0")}-${kind}.png` }); }
    if (e) {
      await doExercise(e);
      if (fresh) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${l.lesson_id}-${String(n + 1).padStart(2, "0")}-${kind}-after.png` }); }
      await work.locator(".stepfoot .primary").click();
    } else if (k.type === "summary_next") {
      await page.locator(".finish .primary").first().click();
      await page.getByTestId("lesson-completed").waitFor();
      await look();
    } else {
      await look();
      if (k.metadata.view === "blend") { await page.locator(".slider").focus(); for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight"); await page.locator(".reveal.open").waitFor(); if (shots && fresh) await page.screenshot({ path: `${shots}/${l.lesson_id}-blend-after.png` }); }
      if (k.metadata.view === "letter_cards") for (let i = 0; i < k.metadata.letters.length; i++) { await page.locator(".lettercards .speaker.big").click(); await look(); if (i < k.metadata.letters.length - 1) await page.locator(".lettercards .secondary").click(); }
      if (k.metadata.view === "onset_rime") for (const [i] of k.metadata.families.entries()) {
        if (k.metadata.families.length > 1) await page.locator(".joincard .tabs button").nth(i).click();
        await page.locator(".joincard .speaker.big").click(); await look();
        await page.locator(".joincard .speaker.big").click(); await page.locator(".joincard .reveal.open").waitFor(); await look();
        if (fresh && !i) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${l.lesson_id}-join.png` }); }
        for (const o of await page.locator(".onset").all()) { await o.click(); await page.locator(".joincard .speaker.big").click(); }
      }
      if (k.metadata.view === "read_cards") for (const [i, c] of k.metadata.cards.entries()) {
        await page.locator(".readcard .ghostbtn").click(); await look();
        if (fresh && !i) { await runAxe(); if (shots) await page.screenshot({ path: `${shots}/${l.lesson_id}-alone.png` }); }
        await page.locator(".readcard .speaker.big").click();
        if (await page.locator(".readcard").getAttribute("data-word") !== c.word) bad("reading cards out of order");
        if (i < k.metadata.cards.length - 1) await page.locator(".readcard .secondary").click();
      }
      if (k.metadata.view === "passage") { await page.locator(".passage .secondary").click(); await page.locator(".tapword").first().click(); await look(); }
      if (["path_try", "count_words"].includes(k.metadata.view)) for (const w of await page.locator(".wordbtn").all()) await w.click();
      if (["strokes", "formation"].includes(k.metadata.view)) await scribble();
      await page.locator(".stepfoot .primary").click();
    }
  }
  stats.lessons++;
}
where = "end";
await page.goto(`${base}/#/`);
await page.reload();
await page.waitForTimeout(250);
if (shots) await page.screenshot({ path: `${shots}/home-after.png`, fullPage: true });
// The review page: every exercise done above is there, and one can be done again on its own.
where = "review";
await page.goto(`${base}/#/review`);
await page.locator(".practised details").first().waitFor();
await look();
await runAxe();
if (shots) await page.screenshot({ path: `${shots}/review.png`, fullPage: true });
if ((await page.locator(".practised details").count()) !== stats.lessons) bad("a finished lesson is missing");
if (stats.answered + stats.written !== (await page.locator(".practised li").count())) bad("finished exercises are missing");
await page.locator(".practised details[open] li a").first().click();
await page.locator(".flow .step").waitFor();
await look();
await page.locator(".flowbar .close").click();
await page.locator(".practised").waitFor();
// The short review of the day: old exercises only, mixed, then done for today.
where = "today";
await page.goto(`${base}/#/`);
await page.reload();
await page.locator(".todaycard .secondary").click();
let again = 0;
for (; await page.locator(".activity, .today-end").first().waitFor().then(() => work.count()); again++) {
  const e = exOf.get(await work.getAttribute("data-exercise"));
  await answer(e, e.answer_key);
  await work.locator(".stepfoot .primary").click();
  await work.locator(".feedback .ok").waitFor().catch(() => bad(`${e.exercise_id} rejects its own answer`));
  await look();
  await work.locator(".stepfoot .primary").click();
  await page.waitForTimeout(80);
}
if (again !== 5) bad(`the review of the day has ${again} exercises`);
await page.locator(".today-end .primary").click();
await page.locator(".todaycard").waitFor();
await look();
const dbs = await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
if (dbs.join() !== "english-teacher-draft-preview") bad(`unexpected databases ${dbs}`);
if (external) bad(`${external} external requests`);
await browser.close();
console.log(JSON.stringify({ size: `${width}x${height}`, wrongFirst, ...stats, externalRequests: external, problems: problems.size }));
for (const p of [...problems].slice(0, 40)) console.log(p);
process.exit(problems.size ? 1 : 0);
