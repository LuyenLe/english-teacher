// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadDefaultBundle } from "../../apps/web/src/content/load";

const go = (hash: string) => act(async () => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent("hashchange")); });
const mount = () => render(<I18nProvider initial="en"><App load={loadDefaultBundle()} /></I18nProvider>);
beforeEach(() => { window.location.hash = ""; });
afterEach(cleanup);

describe("progress and review UI (IndexedDB via fake-indexeddb)", () => {
  it("review is empty at first, announces local-only, then lists an attempt with raw result; no recommendation text", async () => {
    mount();
    await go("#/review");
    expect(await screen.findByText("No attempts recorded yet.")).toBeTruthy();
    expect(screen.getByText(/not synchronised to other devices/)).toBeTruthy();
    await go("#/exercise/ex-synth-single");
    fireEvent.click(screen.getByLabelText("PLACEHOLDER A"));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Result: incorrect");
    await go("#/review");
    await waitFor(() => expect(screen.getByRole("table")).toBeTruthy());
    expect(screen.getByRole("link", { name: "ex-synth-single" })).toBeTruthy();
    expect(screen.getByText("incorrect")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/recommend|you should|weak|mastered/i);
    const r = await axe.run(document.body, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
  it("opening a learnable lesson records it and home shows Continue learning with mastery not evaluated", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    await screen.findByRole("heading", { level: 1 });
    await new Promise((r) => setTimeout(r, 50));
    await go("#/");
    expect(await screen.findByRole("heading", { name: "Continue learning" })).toBeTruthy();
    expect(screen.getByText(/Mastery state: not evaluated/)).toBeTruthy();
  });
});
