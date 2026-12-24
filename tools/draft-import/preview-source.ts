// Takes the place of apps/web/src/content/source.ts in the internal preview build ONLY (see vite.preview.config.ts).
// Draft content, clearly labelled, in its own browser database. The official build never reads this file.
import bundle from "../../dist/draft-import/bundle.json";
import type { ContentSource } from "../../apps/web/src/content/source";

export const source: ContentSource = {
  mode: "draft", pathway: bundle, exercises: bundle, learnable: ["published", "draft"], media: ["approved", "pending"], mediaBase: "media/", dbName: "english-teacher-draft-preview",
};
