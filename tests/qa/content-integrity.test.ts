// TU-07 content-integrity scan (Rev 2.3 D06/TU-07): every file under content/ and tests/fixtures/ carries data_class;
// nothing is approved_content (no AI-seat commit may touch approved content); synthetic data carries the label.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = [...walk("content"), ...walk("tests/fixtures")].filter((f) => !/\.(md|gitkeep)$/.test(f));

describe("content-integrity scan", () => {
  it("finds the fixture files", () => expect(files.length).toBeGreaterThanOrEqual(4));
  for (const f of files) {
    it(`${f}: has data_class, is synthetic and labelled`, () => {
      const d = JSON.parse(readFileSync(f, "utf8"));
      expect(d.data_class, "data_class missing").toBeTruthy();
      expect(d.data_class).toBe("synthetic");
      expect(d.label).toMatch(/FIXTURE/);
    });
  }
});
