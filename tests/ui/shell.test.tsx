// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { App } from "../../apps/web/src/App";
import { I18nProvider } from "../../apps/web/src/i18n/I18nContext";
import { loadBundle, loadDefaultBundle } from "../../apps/web/src/content/load";
import { catalogs } from "../../apps/web/src/i18n/strings";
import { neighbours, searchLessons } from "../../apps/web/src/pathway/model";
import fixture from "../../content/synthetic/pathway-fixture.json";
import tu02 from "../fixtures/valid/synthetic-bundle.json";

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

beforeEach(() => {
  window.location.hash = "";
});
afterEach(cleanup);

describe("pathway from fixture", () => {
  it("shows the synthetic fixture label and all stages from data, in order", () => {
    mount();
    expect(screen.getByRole("note").textContent).toContain("FIXTURE – NOT EDUCATIONAL CONTENT");
    const items = within(screen.getByRole("list", { name: /pathway/i })).getAllByRole("listitem");
    expect(items).toHaveLength(8);
    expect(items[0].textContent).toContain("PLACEHOLDER stage 00");
    expect(items[7].textContent).toContain("PLACEHOLDER stage 07");
  });

  it("changing the fixture changes the UI (no hardcoded curriculum)", () => {
    const changed = structuredClone(fixture) as typeof fixture;
    changed.stages[0].title = "CHANGED TITLE XYZ";
    changed.stages = changed.stages.slice(0, 3);
    changed.qa_approved_lessons = changed.qa_approved_lessons.filter((x) => x !== "none");
    mount(loadBundle(changed));
    expect(screen.getByRole("link", { name: "CHANGED TITLE XYZ" })).toBeTruthy();
    expect(within(screen.getByRole("list", { name: /pathway/i })).getAllByRole("listitem")).toHaveLength(3);
  });

  it("works with the TU-02 synthetic fixture too", () => {
    mount(loadBundle(tu02));
    expect(screen.getByRole("note").textContent).toContain("FIXTURE – NOT EDUCATIONAL CONTENT");
    expect(screen.getAllByRole("listitem")).toBeTruthy();
  });

  it("invalid content is not rendered", () => {
    const bad = structuredClone(fixture) as typeof fixture;
    bad.lessons[0].stage_id = "nope";
    mount(loadBundle(bad));
    expect(screen.getByRole("alert").textContent).toMatch(/failed validation/);
    expect(screen.queryByText(/PLACEHOLDER stage/)).toBeNull();
  });

  it("empty bundle shows empty state", async () => {
    const e = structuredClone(fixture) as typeof fixture;
    e.stages = [];
    e.lessons = [];
    e.qa_approved_lessons = [];
    mount(loadBundle(e));
    expect(screen.getByText(/No stages/).getAttribute("role")).toBe("status");
    expect(await screen.findByText("No lesson is ready yet.")).toBeTruthy();
  });
});

describe("status gating and search", () => {
  it("only published lessons are openable in the catalogue", async () => {
    mount();
    await go("#/stage/stage-00");
    expect(screen.getByRole("link", { name: "PLACEHOLDER lesson A1" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /A3/ })).toBeNull();
    expect(screen.getByText(/A3 \(draft\)/)).toBeTruthy();
  });

  it("direct URL to a draft lesson reveals nothing", async () => {
    mount();
    await go("#/lesson/lesson-synth-a3");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not available/);
    expect(document.body.textContent).not.toContain("A3");
    expect(document.body.textContent).not.toContain("PLACEHOLDER objective");
  });

  it("a published lesson in a non-published stage is not learnable", async () => {
    mount();
    await go("#/stage/stage-02");
    expect(screen.getByText(/not available for learning/)).toBeTruthy();
  });

  it("search finds published titles only and never draft/blocked ones", async () => {
    const b = (loadDefaultBundle() as { ok: true; bundle: any }).bundle;
    expect(searchLessons(b, "lesson").map((l) => l.lesson_id)).toEqual(["lesson-synth-a1", "lesson-synth-a2", "lesson-synth-b1"]);
    expect(searchLessons(b, "draft")).toEqual([]);
    expect(searchLessons(b, "blocked")).toEqual([]);
    expect(searchLessons(b, "")).toEqual([]);
    mount();
    await go("#/search?q=A3");
    expect(screen.getByText(/No matching/)).toBeTruthy();
  });

  it("lesson page has breadcrumbs and previous/next among published lessons", async () => {
    const b = (loadDefaultBundle() as { ok: true; bundle: any }).bundle;
    expect(neighbours(b, "lesson-synth-a1").next?.lesson_id).toBe("lesson-synth-a2");
    expect(neighbours(b, "lesson-synth-a2").next).toBeUndefined();
    mount();
    await go("#/lesson/lesson-synth-a2");
    const crumbs = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(within(crumbs).getByRole("link", { name: "PLACEHOLDER stage 00" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Previous lesson/ })).toBeTruthy();
    expect(screen.getByRole("region", { name: /Explanation/ })).toBeTruthy(); // player replaces the TU-03 stub
  });

  it("unknown route and unknown ids show not-found states", async () => {
    mount();
    await go("#/nope");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not found/i);
    await go("#/stage/zzz");
    expect(screen.getByRole("alert")).toBeTruthy();
  });
});

describe("i18n and source hygiene", () => {
  it("catalogs have identical keys", () => {
    expect(Object.keys(catalogs.vi).sort()).toEqual(Object.keys(catalogs.en).sort());
  });

  it("no curriculum strings or external URLs in UI source", () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css|html)$/.test(n) && files.push(p);
      }
    };
    walk("apps/web");
    const titles = [...(fixture.stages as any[]), ...(fixture.lessons as any[])].map((x) => x.title as string);
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const t of titles) expect(src, `${f} contains fixture title ${t}`).not.toContain(t);
      expect(src, f).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
      expect(src, f).not.toMatch(/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b/);
    }
  });
});

describe("axe-core automated checks (not a WCAG conformance claim)", () => {
  const routes = ["#/", "#/stage/stage-00", "#/lesson/lesson-synth-a1", "#/search?q=lesson"];
  for (const r of routes) {
    it(`no automated violations on ${r}`, async () => {
      window.location.hash = r;
      const { container } = mount();
      const res = await axe.run(container, { rules: { "color-contrast": { enabled: false } } }); // jsdom cannot compute colour
      expect(res.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});
