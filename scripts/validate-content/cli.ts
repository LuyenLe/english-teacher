// Usage: tsx scripts/validate-content/cli.ts <file-or-dir>...  (exit 1 on any issue)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { validateBundle } from "../../packages/content-schema/src/index";

function collect(p: string): string[] {
  if (statSync(p).isDirectory())
    return readdirSync(p).flatMap((f) => collect(join(p, f)));
  return p.endsWith(".json") ? [p] : [];
}

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error("usage: validate-content <file-or-dir>...");
  process.exit(2);
}
let failed = 0;
for (const f of targets.flatMap(collect)) {
  let issues;
  try {
    issues = validateBundle(JSON.parse(readFileSync(f, "utf8")));
  } catch (e) {
    issues = [{ code: "PARSE", path: "", message: String(e) }];
  }
  if (issues.length === 0) console.log(`OK   ${f}`);
  else {
    failed++;
    console.log(`FAIL ${f}`);
    for (const i of issues) console.log(`  [${i.code}] ${i.path}: ${i.message}`);
  }
}
process.exit(failed ? 1 : 0);
