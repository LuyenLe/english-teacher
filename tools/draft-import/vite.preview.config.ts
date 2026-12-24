// Internal preview of DRAFT content. One module is swapped (content/source.ts -> preview-source.ts); everything else is the real app.
// The normal `npm run build` does not use this file. Rollback = stop the preview and delete dist/draft-preview.
import { cpSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const repo = join(import.meta.dirname, "../..");
const outDir = join(repo, "dist/draft-preview");

function draftSource(): Plugin {
  let swapped = false;
  return {
    name: "draft-source",
    enforce: "pre",
    resolveId(source, importer) {
      if (/(^|\/)content\/source$|^\.\/source$/.test(source) && importer?.includes("/apps/web/src/")) {
        swapped = true;
        return join(repo, "tools/draft-import/preview-source.ts");
      }
    },
    buildEnd() {
      if (!swapped) this.error("draft preview: content/source.ts was not replaced");
    },
    closeBundle() {
      // Only files the bundle names are copied: a draft clip that failed its check has no file and no entry.
      const bundle = JSON.parse(readFileSync(join(repo, "dist/draft-import/bundle.json"), "utf8"));
      for (const a of bundle.assets) cpSync(join(repo, "content-drafts", a.uri), join(outDir, "media", a.uri));
      if (!existsSync(join(outDir, "index.html"))) throw new Error("no preview was built");
      console.log(`draft preview: ${readdirSync(join(outDir, "media")).join(", ")} copied (${bundle.assets.length} files)`);
    },
  };
}

export default defineConfig({
  root: join(repo, "apps/web"),
  base: "./", // works on localhost and under a sub-path
  plugins: [draftSource(), react()],
  build: { outDir, emptyOutDir: true },
  preview: { host: "127.0.0.1", port: 4188, strictPort: true },
});
