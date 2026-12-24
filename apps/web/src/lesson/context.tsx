import { createContext, useContext } from "react";
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";
import { useI18n } from "../i18n/I18nContext";
import { useAudio } from "../media/audio";
import { mediaUrl } from "../media/audio";
import { lessonStrings, type LKey } from "./strings";

export const BundleCtx = createContext<ContentBundle | null>(null);
export function useBundle(): ContentBundle {
  const b = useContext(BundleCtx);
  if (!b) throw new Error("lesson screens need a bundle");
  return b;
}
export function useL() {
  const { locale } = useI18n();
  return (k: LKey) => lessonStrings[locale][k];
}

/** The sounds and picture that belong to a word, when this build has them. */
export function useWords() {
  const b = useBundle();
  const audio = useAudio();
  const key = (w: string) => w.toLowerCase().replace(/[^a-z]/g, "");
  return {
    graphemes: (w: string) => b.lexicon?.[key(w)] ?? null,
    wordAudio: (w: string) => `aud-wd-${key(w)}`,
    canHear: (w: string) => audio.has(`aud-wd-${key(w)}`),
    picture: (w: string) => mediaUrl(b, `img-obj-${key(w)}`, "image"),
  };
}
