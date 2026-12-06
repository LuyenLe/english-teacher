import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

test("attempts and resume survive reload (real IndexedDB in Chrome); review lists raw results; local-only notice; no external requests", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && u.protocol.startsWith("http")) external.push(r.url());
  });
  await page.goto("/#/review");
  await expect(page.getByText("No attempts recorded yet.")).toBeVisible();
  await expect(page.getByText(/not synchronised to other devices/)).toBeVisible();

  await page.goto("/#/exercise/ex-synth-single");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: incorrect")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByLabel("PLACEHOLDER B").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();

  await page.goto("/#/lesson/lesson-synth-a1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(200);

  // Full reload: new page load, data must come back from IndexedDB.
  await page.goto("/#/review");
  await page.reload();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(3); // header + 2 attempts
  await expect(page.getByRole("cell", { name: "incorrect" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "correct", exact: true })).toBeVisible();

  await page.goto("/#/");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Continue learning" })).toBeVisible();
  await expect(page.getByText(/Mastery state: not evaluated/)).toBeVisible();

  for (const hash of ["/#/review", "/#/"]) {
    await page.goto(hash);
    await page.reload();
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => ((await (window as any).axe.run()).violations as { id: string }[]).map((v) => v.id));
    expect(violations, hash).toEqual([]);
  }
  expect(external).toEqual([]);
});
