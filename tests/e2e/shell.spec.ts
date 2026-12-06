import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

test("pathway, navigation, gating and no external requests", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && u.protocol.startsWith("http")) external.push(r.url());
  });
  await page.goto("/");
  await expect(page.getByRole("note")).toContainText("FIXTURE – NOT EDUCATIONAL CONTENT");
  await expect(page.getByRole("list", { name: "Learning pathway" }).getByRole("listitem")).toHaveCount(8);
  await page.getByRole("link", { name: "PLACEHOLDER stage 00" }).click();
  await expect(page.getByRole("link", { name: "PLACEHOLDER lesson A1" })).toBeVisible();
  await expect(page.getByRole("link", { name: /A3/ })).toHaveCount(0);
  await page.getByRole("link", { name: "PLACEHOLDER lesson A1" }).click();
  await page.getByRole("link", { name: /Next lesson/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PLACEHOLDER lesson A2");
  await page.goto("/#/search?q=a3");
  await expect(page.getByText("No matching lessons.")).toBeVisible();
  expect(external).toEqual([]);
});

test("keyboard: skip link reachable first", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
});

for (const route of ["/", "/#/stage/stage-00", "/#/lesson/lesson-synth-a1", "/#/search?q=lesson"]) {
  test(`axe (automated, incl. colour contrast; not a WCAG claim) ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await (window as any).axe.run()).violations.map((v: any) => `${v.id}: ${v.nodes.length}`));
    expect(violations).toEqual([]);
  });
}

test("mobile width has no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(over).toBe(false);
});

test("lesson player: blocks, empty audio slot, gating, no external requests", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob|about):/.test(r.url())) external.push(r.url());
  });
  await page.goto("/#/lesson/lesson-synth-a1");
  await expect(page.locator("#blk-h")).toHaveText("Introduction and objectives");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next block" }).click();
  await expect(page.locator("#blk-h")).toHaveText("Audio");
  await expect(page.getByText("Audio slot (empty, FIXTURE)")).toBeVisible();
  expect(await page.locator("audio").count()).toBe(0);
  await page.getByRole("button", { name: "Next block" }).click();
  await expect(page.locator("img")).toBeVisible();
  await page.getByRole("button", { name: "Next block" }).click();
  await expect(page.getByRole("link", { name: "Open exercise" })).toBeVisible();
  await page.goto("/#/lesson/lesson-synth-a3");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This lesson is not available yet.");
  await expect(page.getByText("DRAFT-ONLY-SECRET-TEXT")).toHaveCount(0);
  expect(external).toEqual([]);
});

for (const [route, steps] of [["/#/lesson/lesson-synth-a1", 6], ["/#/lesson/lesson-synth-a2", 4]] as const) {
  test(`axe (automated, incl. colour contrast; not a WCAG claim) every block ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.addScriptTag({ content: axeSource });
    for (let n = 0; n <= steps; n++) {
      const v = await page.evaluate(async () => (await (window as any).axe.run()).violations.map((x: any) => `${x.id}: ${x.nodes.length}`));
      expect(v, `block ${n}`).toEqual([]);
      if (n < steps) await page.getByRole("button", { name: "Next block" }).click();
    }
  });
}

test("player at 360px: no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/#/lesson/lesson-synth-a1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
