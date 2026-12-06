// TU-11: the app now starts in Vietnamese (CEO decision 7). The pre-existing E2E specs assert the English labels, so this
// wrapper switches the UI language to "en" after each navigation. The Vietnamese default is covered by tu11.spec.ts.
import { test as base, expect } from "@playwright/test";

export const test = base.extend({
  page: async ({ page }, use) => {
    const toEn = async () => {
      if (page.url().startsWith("about:")) return;
      const sel = page.locator("header select");
      await sel.waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
      if ((await sel.count()) > 0 && (await sel.inputValue()) !== "en") await sel.selectOption("en");
    };
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = (async (...a: Parameters<typeof goto>) => { const r = await goto(...a); await toEn(); return r; }) as typeof page.goto;
    page.reload = (async (...a: Parameters<typeof reload>) => { const r = await reload(...a); await toEn(); return r; }) as typeof page.reload;
    await use(page);
  },
});
export { expect };
