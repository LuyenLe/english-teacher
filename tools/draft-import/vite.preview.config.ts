// Internal preview of DRAFT content. One module is swapped (content/source.ts); everything else is the real app.
// The normal `npm run build` does not use this file. Rollback = stop the preview and delete dist/draft-preview and dist/draft-share.
import { cpSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const repo = join(import.meta.dirname, "../..");
const share = process.env.DRAFT_SHARE === "1";
const outDir = join(repo, share ? "dist/draft-share" : "dist/draft-preview");
const TITLE = "NHÁP: English Teacher, bản xem thử nội bộ";
const read = () => JSON.parse(readFileSync(join(repo, "dist/draft-import/bundle.json"), "utf8"));

function draftSource(): Plugin {
  let swapped = false;
  return {
    name: "draft-source",
    enforce: "pre",
    resolveId(source, importer) {
      if (/(^|\/)content\/source$|^\.\/source$/.test(source) && importer?.includes("/apps/web/src/")) {
        swapped = true;
        return join(repo, "tools/draft-import", share ? "share-source.ts" : "preview-source.ts");
      }
    },
    transformIndexHtml: (html) =>
      html.replace(/<title>.*<\/title>/, `<title>${TITLE}</title>\n    <meta name="claude:search" content="Bản xem thử nội bộ của English Teacher, ứng dụng dạy đọc và viết tiếng Anh từ đầu bằng cách ghép âm. Có lộ trình chặng 00 đến 07 và ${read().lessons.length} bài học nháp với âm thanh máy, tập viết trên dòng kẻ, nghe viết và bài đọc. Nội dung chưa được duyệt.">`),
    buildEnd() {
      if (!swapped) this.error("draft preview: content/source.ts was not replaced");
    },
    closeBundle() {
      if (!existsSync(join(outDir, "index.html"))) throw new Error("no preview was built");
      if (share) return;
      // Only files the bundle names are copied: a draft clip that failed its check has no file and no entry.
      const { assets } = read();
      for (const a of assets) cpSync(join(repo, "content-drafts", a.uri), join(outDir, "media", a.uri));
      console.log(`draft preview: ${assets.length} media files copied`);
    },
  };
}

/** Sounds grouped by the first lesson that uses them. */
function draftMedia(): Plugin {
  const MAIN = "\0draft-media";
  const plan = () => {
    const b = read();
    const order: string[] = [...b.lessons].sort((x, y) => x.lesson_id.localeCompare(y.lesson_id)).map((l) => l.lesson_id);
    const text = order.map((id) => {
      const l = b.lessons.find((x: { lesson_id: string }) => x.lesson_id === id);
      const words = l.blocks.flatMap((k: { examples: string[]; metadata: { words?: { word: string }[] } }) => [...k.examples, ...(k.metadata.words ?? []).map((w) => w.word)]);
      return JSON.stringify([l, b.exercises.filter((e: { lesson_id: string }) => e.lesson_id === id), words.map((w: string) => b.lexicon[w])]);
    });
    const packOf: Record<string, number> = {};
    for (const a of b.assets) if (a.asset_type === "audio") packOf[a.uri] = Math.max(0, text.findIndex((t) => t.includes(`"${a.asset_id}"`)));
    return { b, packOf, count: order.length };
  };
  const data = (uri: string, mime: string) => `data:${mime};base64,${readFileSync(join(repo, "content-drafts", uri)).toString("base64")}`;
  return {
    name: "draft-media",
    resolveId: (id) => (id === "virtual:draft-media" ? MAIN : id.startsWith("virtual:draft-pack/") ? `\0${id}` : undefined),
    load(id) {
      if (id === MAIN) {
        const { b, packOf, count } = plan();
        const images = Object.fromEntries(b.assets.filter((a: { asset_type: string }) => a.asset_type === "image").map((a: { uri: string }) => [a.uri, data(a.uri, "image/svg+xml")]));
        return `export const images=${JSON.stringify(images)};export const packOf=${JSON.stringify(packOf)};export const packs=[${Array.from({ length: count }, (_, i) => `()=>import("virtual:draft-pack/${i}")`).join()}];`;
      }
      if (id.startsWith("\0virtual:draft-pack/")) {
        const n = Number(id.split("/")[1]);
        const { packOf } = plan();
        return `export default ${JSON.stringify(Object.fromEntries(Object.keys(packOf).filter((u) => packOf[u] === n).map((u) => [u, data(u, "audio/mpeg")])))}`;
      }
    },
  };
}

export default defineConfig({
  root: join(repo, "apps/web"),
  base: "./", // works on localhost and under a sub-path
  plugins: [draftSource(), ...(share ? [draftMedia()] : []), react()],
  build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 4000 },
  preview: { host: "127.0.0.1", port: share ? 4189 : 4188, strictPort: true },
});
