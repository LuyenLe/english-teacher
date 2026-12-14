// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadDefaultBundle } from "../../apps/web/src/content/load";
import { store } from "../../apps/web/src/progress/singleton";

// TU-09 (CEO decisions 1 and 4). Fixture content only: "NOT EDUCATIONAL CONTENT".
const go = (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
const mount = () =>
  render(
    <I18nProvider initial="en">
      <App load={loadDefaultBundle()} />
    </I18nProvider>,
  );
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next block" }));
beforeEach(() => {
  window.location.hash = "";
});
afterEach(cleanup);

describe("lesson completion is learner-initiated (TU-09)", () => {
  it("shows Mark complete only after every block was viewed; pressing it persists completed with no score", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    expect(screen.queryByRole("button", { name: "Mark complete" })).toBeNull();
    expect(screen.getByText(/View every block/)).toBeTruthy();
    for (let i = 0; i < 6; i++) next();
    const btn = await screen.findByRole("button", { name: "Mark complete" });
    expect((await store.service.getLessonProgress("lesson-synth-a1"))?.status).not.toBe("completed");
    await act(async () => fireEvent.click(btn));
    await screen.findByTestId("lesson-completed");
    expect(screen.queryByRole("button", { name: "Mark complete" })).toBeNull();
    const p = await store.service.getLessonProgress("lesson-synth-a1");
    expect(p).toMatchObject({ status: "completed", best_score: null, last_score: null, attempts: 0 });
  });
  it("jumping to the last block via the step list does not count the skipped blocks as viewed", async () => {
    mount();
    await go("#/lesson/lesson-synth-a2");
    const steps = screen.getAllByRole("button", { name: /^\d+\. / });
    fireEvent.click(steps[steps.length - 1]);
    expect(steps.length).toBeGreaterThan(2);
    expect(screen.queryByRole("button", { name: "Mark complete" })).toBeNull();
  });
  it("a lesson completed earlier shows the completed state on reopen", async () => {
    await store.service.markLessonCompleted("lesson-synth-a1");
    mount();
    await go("#/lesson/lesson-synth-a1");
    await waitFor(() => expect(screen.getByTestId("lesson-completed")).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Mark complete" })).toBeNull();
  });
});

describe("exercise block links to the exercise screen (TU-09)", () => {
  it("link points at the exercise route; checking an answer is unchanged and does not complete the lesson", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    for (let i = 0; i < 5; i++) next();
    const a = screen.getByRole("link", { name: "Open exercise" });
    expect(a.getAttribute("href")).toBe("#/exercise/ex-synth-1");
    const before = (await store.service.getLessonProgress("lesson-synth-a1"))?.status ?? null;
    await go("#/exercise/ex-synth-1");
    fireEvent.click(screen.getByLabelText("PLACEHOLDER A"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Check answer" })));
    await screen.findByText("Result: correct");
    // a correct answer neither completes nor un-completes the lesson (singleton store is shared across tests: compare, not assume)
    const after = (await store.service.getLessonProgress("lesson-synth-a1"))?.status ?? null;
    expect(after === "completed").toBe(before === "completed");
  });
});
