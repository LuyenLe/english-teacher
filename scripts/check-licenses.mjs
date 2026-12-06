// Lists licenses of installed packages; flags runtime (production) deps outside MIT/Apache-2.0/BSD/ISC.
import { readFileSync, existsSync } from "node:fs";
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const RUNTIME_OK = /^(MIT|Apache-2\.0|ISC|BSD-[23]-Clause)$/;
const DEV_OK = /^(MIT|Apache-2\.0|ISC|BSD-[23]-Clause|MPL-2\.0|BlueOak-1\.0\.0)$/;
let bad = 0;
const counts = {};
for (const [path, meta] of Object.entries(lock.packages)) {
  if (!path) continue;
  const lic = typeof meta.license === "string" ? meta.license : "UNKNOWN";
  const dev = !!meta.dev;
  const key = `${dev ? "dev" : "runtime"}:${lic}`;
  counts[key] = (counts[key] ?? 0) + 1;
  const ok = (dev ? DEV_OK : RUNTIME_OK).test(lic) || /^\(?(MIT|Apache-2\.0|ISC|BSD-[23]-Clause)( OR (MIT|Apache-2\.0|ISC|BSD-[23]-Clause))*\)?$/.test(lic);
  if (!ok) { bad++; console.log(`NOT ALLOWED ${key} ${path}`); }
}
console.log(counts);
console.log(bad ? `FAIL: ${bad}` : "license check OK");
process.exit(bad ? 1 : 0);
