import { validateBundle, ContentBundle } from "../../../../packages/content-schema/src";
import fixture from "../../../../content/synthetic/pathway-fixture.json";

export type LoadResult =
  | { ok: true; bundle: ContentBundle }
  | { ok: false; reason: "invalid" | "error"; issues: string[] };

/** Validates before use: invalid content is never rendered (spec §11 "schema rejects bad data"). */
export function loadBundle(input: unknown): LoadResult {
  try {
    const issues = validateBundle(input);
    if (issues.length) return { ok: false, reason: "invalid", issues: issues.map((i) => `${i.code} ${i.path}`) };
    return { ok: true, bundle: ContentBundle.parse(input) };
  } catch (e) {
    return { ok: false, reason: "error", issues: [String(e)] };
  }
}

export const loadDefaultBundle = (): LoadResult => loadBundle(fixture);
