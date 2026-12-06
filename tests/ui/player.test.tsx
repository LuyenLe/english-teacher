// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadBundle, loadDefaultBundle } from "../../apps/web/src/content/load";
import { catalogs } from "../../apps/web/src/i18n/strings";
import { isLocalImageUri, orderedBlocks, resolveAsset } from "../../apps/web/src/player/blocks";
import fixture from "../../content/synthetic/pathway-fixture.json";

const go = (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
const mount = (load = loadDefaultBundle()) =>
  render(
    <I18nProvider initial="en">
      <App load={load} />
    </I18nProvider>,
  );
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next block" }));
beforeEach(() => {
  window.location.hash = "";
});
afterEach(cleanup);

describe("block model", () => {
  const b = (loadDefaultBundle() as { ok: true; bundle: any }).bundle;
  it("uses authored order, not array order", () => {
    const l = b.lessons.find((x: any) => x.lesson_id === "lesson-synth-a1");
    expect(l.blocks[0].block_id).not.toBe("a1-intro"); // array is deliberately shuffled
    expect(orderedBlocks(l).map((k: any) => k.type)).toEqual(["intro_objectives", "explanation", "example", "audio", "static_image", "exercise", "summary_next"]);
  });
  it("asset states: approved image ok, pending not_approved, missing, audio never ok", () => {
    expect(resolveAsset(b, "asset-synth-img-ok", "image").state).toBe("ok");
    expect(resolveAsset(b, "asset-synth-img-pending", "image").state).toBe("not_approved");
    expect(resolveAsset(b, "nope", "image").state).toBe("missing");
    expect(resolveAsset(b, "asset-synth-audio-approved", "audio").state).toBe("no_file");
    expect(resolveAsset(b, "asset-synth-audio-pending", "audio").state).toBe("not_approved");
  });
  it("only local image URIs are usable", () => {
    expect(isLocalImageUri("https://example.com/a.png")).toBe(false);
    expect(isLocalImageUri("//example.com/a.png")).toBe(false);
    expect(isLocalImageUri("placeholder://none")).toBe(false);
    expect(isLocalImageUri("data:image/svg+xml;utf8,x")).toBe(true);
    expect(isLocalImageUri("assets/a.png")).toBe(true);
  });
});

describe("player UI", () => {
  it("renders all 7 block types in order with next/prev and step list", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    const seen: string[] = [];
    for (let n = 0; n < 7; n++) {
      seen.push(document.querySelector("[data-block-type]")!.getAttribute("data-block-type")!);
      if (n < 6) next();
    }
    expect(seen).toEqual(["intro_objectives", "explanation", "example", "audio", "static_image", "exercise", "summary_next"]);
    expect((screen.getByRole("button", { name: "Next block" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Previous block" }));
    expect(document.querySelector("[data-block-type]")!.getAttribute("data-block-type")).toBe("exercise");
    fireEvent.click(screen.getByRole("button", { name: /3\. Examples/ }));
    expect(screen.getByText("PLACEHOLDER example 2")).toBeTruthy();
    expect(screen.getByRole("button", { name: /3\. Examples/ }).getAttribute("aria-current")).toBe("step");
  });
  it("first block: previous disabled; focus moves to block heading after navigation", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    expect((screen.getByRole("button", { name: "Previous block" }) as HTMLButtonElement).disabled).toBe(true);
    next();
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Explanation" }));
  });
  it("audio is an empty labelled slot: no audio element, disabled play", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    fireEvent.click(screen.getByRole("button", { name: /4\. Audio/ }));
    expect(document.querySelector("audio, video, source")).toBeNull();
    expect(screen.getByText(/Audio slot \(empty, FIXTURE\)/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Play/ }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("approved local image renders; exercise block shows only a link to the exercise screen (no prompt/options/key)", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    fireEvent.click(screen.getByRole("button", { name: /5\. Image/ }));
    expect(document.querySelector("img")!.getAttribute("src")).toMatch(/^data:image\//);
    fireEvent.click(screen.getByRole("button", { name: /6\. Exercise/ }));
    expect(screen.getByRole("link", { name: "Open exercise" }).getAttribute("href")).toBe("#/exercise/ex-synth-1");
    expect(screen.queryByText("Exercises are not implemented in this version.")).toBeNull();
    expect(document.body.textContent).not.toMatch(/PLACEHOLDER prompt|PLACEHOLDER A|opt-a/);
    expect(document.querySelector("input")).toBeNull();
  });
  it("summary block links to next published lesson", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    fireEvent.click(screen.getByRole("button", { name: /7\. Summary/ }));
    expect(screen.getAllByRole("link", { name: /Next lesson: PLACEHOLDER lesson A2/ }).length).toBe(2);
  });
  it("unavailable states: unapproved/missing assets show labelled notes, no media", async () => {
    mount();
    await go("#/lesson/lesson-synth-a2");
    expect(screen.getByText("PLACEHOLDER explanation")).toBeTruthy(); // optional missing ref on a text block: no crash
    next();
    expect(screen.getByText("This media has not passed QA and is not shown.")).toBeTruthy();
    next();
    expect(screen.getByText("This optional media is not available.")).toBeTruthy();
    next();
    expect(screen.getByText("This media has not passed QA and is not shown.")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
    next();
    expect(screen.getByText("This optional media is not available.")).toBeTruthy();
  });
  it("lesson without blocks shows empty state", async () => {
    mount();
    await go("#/lesson/lesson-synth-b1");
    expect(screen.getByTestId("no-blocks")).toBeTruthy();
  });
  it("block position resets when switching lessons", async () => {
    mount();
    await go("#/lesson/lesson-synth-a1");
    next();
    await go("#/lesson/lesson-synth-a2");
    expect(screen.getByText(/Block 1 \/ 5/)).toBeTruthy();
  });
});

describe("gating", () => {
  it("draft/blocked/in_review lessons reveal no block content", async () => {
    mount();
    for (const id of ["lesson-synth-a3", "lesson-synth-b2", "lesson-synth-c1"]) {
      await go(`#/lesson/${id}`);
      expect(document.body.textContent).not.toContain("DRAFT-ONLY-SECRET-TEXT");
      expect(document.querySelector("[data-block-type]")).toBeNull();
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("This lesson is not available yet.");
    }
  });
  it("published lesson in a non-published stage stays closed", async () => {
    const c = structuredClone(fixture) as any;
    c.stages[0].status = "draft";
    mount(loadBundle(c));
    await go("#/lesson/lesson-synth-a1");
    expect(document.querySelector("[data-block-type]")).toBeNull();
  });
  it("unknown lesson id shows not-found", async () => {
    mount();
    await go("#/lesson/none");
    expect(screen.getByRole("alert").textContent).toBe("Lesson not found.");
  });
});

describe("i18n and axe", () => {
  it("vi catalog covers every key", () => {
    expect(Object.keys(catalogs.vi).sort()).toEqual(Object.keys(catalogs.en).sort());
  });
  for (const [id, steps] of [["lesson-synth-a1", 6], ["lesson-synth-a2", 4]] as const)
    it(`axe: no violations on every block of ${id} (not a WCAG claim; colour contrast checked in Playwright)`, async () => {
      const { container } = mount();
      await go(`#/lesson/${id}`);
      for (let n = 0; n <= steps; n++) {
        const res = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
        expect(res.violations.map((v) => `${v.id}@${n}`)).toEqual([]);
        if (n < steps) next();
      }
    });
});
