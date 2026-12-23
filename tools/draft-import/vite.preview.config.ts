// Internal preview of DRAFT content. App sources are not edited: the changes below exist only inside this build.
// The normal `npm run build` does not use this file. Rollback = stop the preview and delete dist/draft-preview.
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const repo = join(import.meta.dirname, "../..");
const bundle = join(repo, "dist/draft-import/bundle.json");

function draftPreview(): Plugin {
  const applied = new Set<string>();
  const swap = (code: string, from: string | RegExp, to: string, name: string) => {
    const out = code.replace(from, to);
    if (out === code) throw new Error(`draft preview: patch "${name}" no longer matches the app source`);
    applied.add(name);
    return out;
  };
  return {
    name: "draft-preview",
    enforce: "pre",
    resolveId(source) {
      if (/content\/synthetic\/(pathway|exercise)-fixture\.json$/.test(source)) {
        applied.add(source.includes("pathway") ? "pathway" : "exercise");
        return bundle;
      }
    },
    transform(code, id) {
      if (id.endsWith("/apps/web/src/pathway/model.ts"))
        return swap(code, 's.status === "published"', 's.status === "published" || s.status === "draft"', "learnable");
      // Separate browser database: preview progress never mixes with the normal app.
      if (id.endsWith("/apps/web/src/progress/singleton.ts"))
        return swap(code, "lessonOfExercise(load.ok ? load.bundle : null))", 'lessonOfExercise(load.ok ? load.bundle : null), "english-teacher-draft-preview")', "database");
      // The normal interface says the English content is approved and calls the exercises a fixture: both false here.
      if (id.endsWith("/apps/web/src/i18n/strings.ts")) {
        const en = swap(code, "learning content is English (approved).", "learning content is English (DRAFT, not approved).", "notice-en");
        const vi = swap(en, "nội dung học bằng tiếng Anh (đã được duyệt).", "nội dung học bằng tiếng Anh (BẢN NHÁP, chưa được duyệt).", "notice-vi");
        const s1 = swap(vi, "Searches published lesson titles only.", "Searches draft lesson titles (internal preview).", "search-en");
        const s2 = swap(s1, "Chỉ tìm theo tên bài học đã xuất bản.", "Tìm theo tên bài học nháp (bản chạy thử).", "search-vi");
        const a1 = swap(s2, "Audio slot (empty, FIXTURE)", "Audio slot (empty, DRAFT)", "audio-en");
        const a2 = swap(a1, "Ô âm thanh (trống, FIXTURE)", "Ô âm thanh (trống, NHÁP)", "audio-vi");
        const i1 = swap(a2, "Fixture placeholder image", "Draft placeholder image", "image-en");
        return swap(i1, "Hình giữ chỗ fixture", "Hình giữ chỗ (NHÁP)", "image-vi");
      }
      if (id.endsWith("/apps/web/src/exercises/strings.ts")) {
        const en = swap(code, "Exercises (synthetic fixture)", "Exercises (DRAFT)", "heading-en");
        return swap(en, "Bài tập (fixture tổng hợp)", "Bài tập (NHÁP)", "heading-vi");
      }
    },
    transformIndexHtml: (html) =>
      swap(html, "<body>", '<body><div role="note" data-testid="draft-banner" style="position:sticky;top:0;z-index:9;background:#7a1f1f;color:#fff;padding:6px 12px;font-weight:700;text-align:center">NHÁP – CHƯA DUYỆT · bản chạy thử nội bộ</div>', "banner"),
    buildEnd() {
      const missing = ["pathway", "exercise", "learnable", "database", "notice-en", "notice-vi", "heading-en", "heading-vi", "search-en", "search-vi", "audio-en", "audio-vi", "image-en", "image-vi"].filter((n) => !applied.has(n));
      if (missing.length) this.error(`draft preview: patches not applied: ${missing.join(", ")}`);
    },
  };
}

export default defineConfig({
  root: join(repo, "apps/web"),
  base: "./", // works on localhost and under a GitHub Pages sub-path
  plugins: [draftPreview(), react()],
  build: { outDir: join(repo, "dist/draft-preview"), emptyOutDir: true },
  preview: { host: "127.0.0.1", port: 4188, strictPort: true },
});
