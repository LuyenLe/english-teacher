// Pure lesson-player model (TU-04). Blocks are shown in authored order (FR-03). Asset handling follows FR-06/FR-07:
// only QA-approved assets are references; a missing/unapproved asset yields a labelled state, never other media.
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";

type Lesson = ContentBundle["lessons"][number];
export type Block = Lesson["blocks"][number];
type Asset = ContentBundle["assets"][number];

export const orderedBlocks = (l: Lesson): Block[] => [...l.blocks].sort((a, b) => a.order - b.order);

export type AssetState =
  | { state: "ok"; asset: Asset }
  | { state: "missing" } // not in bundle (only legal for optional refs)
  | { state: "not_approved" } // qa_status != approved: must not be shown/played
  | { state: "no_file" }; // approved but no usable local file

// Local-only: a usable image URI is an inline data:image URI or a relative path. Never http(s)/protocol-relative.
export const isLocalImageUri = (u: string) => /^data:image\//.test(u) || !(/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith("//"));

export function resolveAsset(b: ContentBundle, assetId: string, kind: "audio" | "image"): AssetState {
  const a = b.assets.find((x) => x.asset_id === assetId);
  if (!a || a.asset_type !== kind) return { state: "missing" };
  if (a.qa_status !== "approved") return { state: "not_approved" };
  if (kind === "image" && isLocalImageUri(a.uri)) return { state: "ok", asset: a };
  return { state: "no_file" }; // audio is never played in this build (decision B3: empty labelled slot)
}

/** First asset ref of a block, resolved. A block with no ref resolves to "missing". */
export function blockAsset(b: ContentBundle, k: Block, kind: "audio" | "image"): AssetState {
  const r = k.asset_refs[0];
  return r ? resolveAsset(b, r.asset_id, kind) : { state: "missing" };
}

/** Exercise id a block links to: ContentBlock.metadata.exercise_id (gaps.md Q-6), same convention as progress lessonOfExercise. */
export const exerciseIdOf = (k: Block): string | null => {
  const id = (k.metadata as Record<string, unknown> | undefined)?.exercise_id;
  return typeof id === "string" && id !== "" ? id : null;
};
