import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

test("exercise flow in Chrome: wrong, retry, right; ordering by keyboard buttons; axe incl. contrast; no external requests", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && u.protocol.startsWith("http")) external.push(r.url());
  });
  await page.goto("/#/exercise/ex-synth-single");
  await page.getByLabel("PLACEHOLDER A").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: incorrect")).toBeVisible();
  await expect(page.getByText("PLACEHOLDER feedback (single choice)")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByLabel("PLACEHOLDER B").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();

  await page.goto("/#/exercise/ex-synth-ordering");
  await page.getByRole("button", { name: "Move down: PLACEHOLDER item 3" }).click();
  await page.getByRole("button", { name: "Move down: PLACEHOLDER item 3" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Result: correct")).toBeVisible();

  await page.goto("/#/exercise/ex-synth-listen");
  await expect(page.getByText("Audio is not available.")).toBeVisible();

  for (const hash of ["#/exercises", "#/exercise/ex-synth-matching", "#/exercise/ex-synth-multi", "#/exercise/ex-synth-typed", "#/exercise/ex-synth-single"]) {
    await page.goto("/" + hash);
    await page.evaluate(axeSource);
    const res = await page.evaluate(() => (window as any).axe.run(document));
    expect(res.violations.map((v: any) => `${hash} ${v.id}`)).toEqual([]);
  }
  expect(external).toEqual([]);
});
