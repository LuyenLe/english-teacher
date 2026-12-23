// Usage: npx tsx tools/draft-import/build-bundle.ts   -> dist/draft-import/{bundle.json,report.json} (git-ignored)
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { validateBundle } from "../../packages/content-schema/src/index";
import { convert, readSource } from "./convert";

const root = join(import.meta.dirname, "../..");
const { bundle, report } = convert(readSource(root));
const issues = validateBundle(bundle);
if (issues.length) {
  console.error(issues.slice(0, 40));
  process.exit(1);
}
const out = join(root, "dist/draft-import");
mkdirSync(out, { recursive: true });
const json = JSON.stringify(bundle, null, 1);
writeFileSync(join(out, "bundle.json"), json);
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 1));
const n = (v: unknown) => (Array.isArray(v) ? v.length : v);
console.log("validator: 0 issues");
console.log(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, n(v)])));
console.log("sha256", createHash("sha256").update(json).digest("hex"));
