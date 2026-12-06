import { validateBundle, ContentBundle } from "../../../../packages/content-schema/src";
import fixture from "../../../../content/synthetic/pathway-fixture.json";

export type LoadResult =
  | { ok: true; bundle: ContentBundle }
  | { ok: false; reason: "invalid" | "error"; issues: string[]; fixtureLabel: string | null };

/** Label of a synthetic fixture, read defensively from input that may have failed validation (TU-03 m-4). */
function fixtureLabelOf(input: unknown): string | null {
  if (typeof input !== "object" || input === null) return null;
  const o = input as { data_class?: unknown; label?: unknown };
  return o.data_class === "synthetic" && typeof o.label === "string" ? o.label : null;
}

/** Validates before use: invalid content is never rendered (spec §11 "schema rejects bad data"). */
export function loadBundle(input: unknown): LoadResult {
  try {
    const issues = validateBundle(input);
    if (issues.length) return { ok: false, reason: "invalid", issues: issues.map((i) => `${i.code} ${i.path}`), fixtureLabel: fixtureLabelOf(input) };
    return { ok: true, bundle: ContentBundle.parse(input) };
  } catch (e) {
    return { ok: false, reason: "error", issues: [String(e)], fixtureLabel: fixtureLabelOf(input) };
  }
}

export const loadDefaultBundle = (): LoadResult => loadBundle(fixture);
