// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadDefaultBundle } from "../../apps/web/src/content/load";
import { CONTENT_LANG, DEFAULT_LOCALE } from "../../apps/web/src/i18n/strings";

const go = (hash: string) => act(async () => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent("hashchange")); });
const mount = () => render(<I18nProvider><App load={loadDefaultBundle()} /></I18nProvider>); // default locale on purpose
beforeEach(() => { window.location.hash = ""; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("TU-11 decision 7: Vietnamese UI, English learning content", () => {
  it("default locale is vi and <html lang> is vi", () => {
    expect(DEFAULT_LOCALE).toBe("vi");
    mount();
    expect(document.documentElement.lang).toBe("vi");
    expect(screen.getByRole("heading", { level: 1, name: "Lộ trình học" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ôn lại" })).toBeTruthy();
  });
  it("learning content from data is marked lang=en inside the Vietnamese UI", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    const h1 = await screen.findByRole("heading", { level: 1 });
    expect(h1.getAttribute("lang")).toBe(CONTENT_LANG);
    expect(document.documentElement.lang).toBe("vi");
  });
  it("axe on the review page in vi: no violations (automated only; not a WCAG claim)", async () => {
    mount();
    await go("#/review");
    await screen.findByRole("button", { name: "Xuất tiến độ (JSON)" });
    const r = await axe.run(document.body, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});

describe("TU-11 decision 5: export JSON only on learner action; no import", () => {
  it("does nothing until the button is pressed, then downloads a JSON file; no file input exists", async () => {
    let blob: Blob | null = null;
    const create = vi.fn((b: Blob) => { blob = b; return "blob:test"; });
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    mount();
    await go("#/review");
    const btn = await screen.findByRole("button", { name: "Xuất tiến độ (JSON)" });
    expect(create).not.toHaveBeenCalled();
    expect(document.querySelector('input[type="file"]')).toBeNull();
    fireEvent.click(btn);
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(screen.getByText("Đã tạo tệp xuất.")).toBeTruthy();
    const d = JSON.parse(await (blob as unknown as Blob).text());
    expect(d.format).toBe("english-teacher.progress-export");
    expect(Array.isArray(d.attempts)).toBe(true);
  });
  it("reports failure visibly", async () => {
    Object.assign(URL, { createObjectURL: () => { throw new Error("x"); }, revokeObjectURL: vi.fn() });
    mount();
    await go("#/review");
    fireEvent.click(await screen.findByRole("button", { name: "Xuất tiến độ (JSON)" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});
