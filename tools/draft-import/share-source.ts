// The same draft preview, packed for a private web page: pictures inside the page, sounds in one file per lesson.
// Used only with DRAFT_SHARE=1 (npm run draft:share). Never part of the official build.
import { images, packOf, packs } from "virtual:draft-media";
import { source as local } from "./preview-source";
import type { ContentSource } from "../../apps/web/src/content/source";

const bundle = local.pathway as { assets: { uri: string }[] };
const packed = { ...bundle, assets: bundle.assets.map((a) => (images[a.uri] ? { ...a, uri: images[a.uri] } : a)) };

export const source: ContentSource = {
  ...local, pathway: packed, exercises: packed, mediaBase: "",
  openMedia: async (path) => (await packs[packOf[path]]()).default[path],
};
