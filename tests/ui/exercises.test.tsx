// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadDefaultBundle } from "../../apps/web/src/content/load";
import { ExercisePlayer } from "../../apps/web/src/exercises/ExercisePlayer";
import { ContentBundle, type Exercise } from "../../packages/content-schema/src";
import { InMemoryAttemptRepository } from "../../packages/exercise-engine/src";
import fixture from "../../content/synthetic/exercise-fixture.json";

const exs = ContentBundle.parse(fixture).exercises;
const get = (id: string) => exs.find((e) => e.exercise_id === id)!;
const repoOf = () => new InMemoryAttemptRepository();
const mountEx = (e: Exercise, repo = repoOf()) => render(<I18nProvider initial="en"><main><ExercisePlayer exercise={e} repo={repo} /></main></I18nProvider>);
const go = (hash: string) => act(async () => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent("hashchange")); });
const check = async () => { fireEvent.click(screen.getByRole("button", { name: "Check answer" })); await screen.findByText(/^Result:/); };

beforeEach(() => { window.location.hash = ""; });
afterEach(cleanup);

async function axeOk(node: Element) {
  const r = await axe.run(node as HTMLElement, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  expect(r.violations.map((v) => v.id)).toEqual([]);
}

describe("ExercisePlayer", () => {
  it("single choice: wrong then retry then right; attempts recorded; no score shown; only Exercise feedback", async () => {
    const repo = repoOf();
    mountEx(get("ex-synth-single"), repo);
    fireEvent.click(screen.getByLabelText("PLACEHOLDER A"));
    await check();
    expect(screen.getByText("Result: incorrect")).toBeTruthy();
    expect(screen.getByText("PLACEHOLDER feedback (single choice)")).toBeTruthy();
    expect(screen.getByText(/Score: not available/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(screen.getByLabelText("PLACEHOLDER B"));
    await check();
    expect(screen.getByText("Result: correct")).toBeTruthy();
    expect((await repo.listByLearner("learner-local")).map((a) => a.is_correct)).toEqual([false, true]);
  });
  it("typed: normalised answer is correct; wrong answer shows its specific feedback, else general (synthetic)", async () => {
    const base = get("ex-synth-typed");
    const e = { ...base, answer_key: ["Hello, World"], accepted_answers: undefined, feedback: [
      { feedback_id: "fb-g", text: "PLACEHOLDER general" },
      { feedback_id: "fb-s", text: "PLACEHOLDER specific", for_wrong_answer: "bad" },
    ] } as Exercise;
    const { unmount } = mountEx(e);
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "  hello,   WORLD " } }); await check();
    expect(screen.getByText("Result: correct")).toBeTruthy();
    expect(screen.queryByText("PLACEHOLDER specific")).toBeNull();
    unmount();
    mountEx(e);
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Bad" } }); await check();
    expect(screen.getByText("PLACEHOLDER specific")).toBeTruthy();
    expect(screen.queryByText("PLACEHOLDER general")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "hello world" } }); await check();
    expect(screen.getByText("PLACEHOLDER general")).toBeTruthy();
    expect(screen.queryByText("PLACEHOLDER specific")).toBeNull();
  });
  it("submitting nothing shows rejection and records nothing", async () => {
    const repo = repoOf();
    mountEx(get("ex-synth-single"), repo);
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect((await screen.findByRole("alert")).textContent).toContain("INVALID_SUBMISSION");
    expect(await repo.listByLearner("learner-local")).toHaveLength(0);
  });
  it("multiple select, matching, ordering, typed, listen, passage can be answered correctly", async () => {
    mountEx(get("ex-synth-multi")); fireEvent.click(screen.getByLabelText("PLACEHOLDER A")); fireEvent.click(screen.getByLabelText("PLACEHOLDER C")); await check();
    expect(screen.getByText("Result: correct")).toBeTruthy(); cleanup();

    mountEx(get("ex-synth-matching"));
    const sels = screen.getAllByRole("combobox");
    fireEvent.change(sels[0], { target: { value: "opt-x" } }); fireEvent.change(sels[1], { target: { value: "opt-y" } }); await check();
    expect(screen.getByText("Result: correct")).toBeTruthy(); cleanup();

    mountEx(get("ex-synth-ordering")); // authored order is item 3,1,2; move item 3 down twice
    fireEvent.click(screen.getByRole("button", { name: "Move down: PLACEHOLDER item 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Move down: PLACEHOLDER item 3" }));
    await check();
    expect(screen.getByText("Result: correct")).toBeTruthy(); cleanup();

    mountEx(get("ex-synth-typed")); fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "placeholder-variant" } }); await check();
    expect(screen.getByText("Result: correct")).toBeTruthy(); cleanup();

    mountEx(get("ex-synth-listen"));
    expect(screen.getByText("Audio is not available.")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("PLACEHOLDER A")); await check();
    expect(screen.getByText("Result: correct")).toBeTruthy(); cleanup();

    mountEx(get("ex-synth-passage")); fireEvent.click(screen.getByLabelText("PLACEHOLDER A")); await check();
    expect(screen.getByText("Result: incorrect")).toBeTruthy();
  });
  it("short_written_response shows not-implemented and no form controls", () => {
    const swr = { exercise_id: "ex-swr", type: "short_written_response", prompt: "PLACEHOLDER", scoring: null, retry_policy: null, skill_tags: [] } as Exercise;
    mountEx(swr);
    expect(screen.getByRole("status").textContent).toContain("not implemented");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
  it("axe: 0 violations for every implemented type (contrast checked in Chrome E2E)", async () => {
    for (const e of exs) { const { container, unmount } = mountEx(e); await axeOk(container); unmount(); }
  });
});

describe("routes", () => {
  it("lists exercises and opens one; unknown id shows not found", async () => {
    render(<I18nProvider initial="en"><App load={loadDefaultBundle()} /></I18nProvider>);
    await go("#/exercises");
    expect(screen.getAllByRole("listitem").some((li) => li.textContent === "ex-synth-single")).toBe(true);
    await go("#/exercise/ex-synth-typed");
    await waitFor(() => expect(screen.getByLabelText("Your answer")).toBeTruthy());
    await go("#/exercise/nope");
    expect(screen.getByRole("alert").textContent).toContain("not found");
  });
});
