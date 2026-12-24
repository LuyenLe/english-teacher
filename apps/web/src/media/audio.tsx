// Plays the local sound files of the bundle. A sound without an allowed file is never offered as playable.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";
import { source } from "../content/source";
import { isLocalImageUri } from "../player/blocks";

interface AudioApi {
  /** True when this build has a sound file for the slot that it may play. */
  has: (id: string) => boolean;
  /** Plays the sounds one after another. All or nothing: "s, (gap), t" would teach a wrong word, so a list with a missing file is not played. */
  play: (ids: string[], gapMs?: number) => void;
  stop: () => void;
  playing: string | null;
  /** Instructions start by themselves when a step opens. */
  auto: boolean;
  setAuto: (v: boolean) => void;
}

export function mediaUrl(b: ContentBundle, id: string, kind: "audio" | "image"): string | null {
  const a = b.assets.find((x) => x.asset_id === id);
  if (!a || a.asset_type !== kind || !source.media.includes(a.qa_status)) return null;
  if (a.uri.startsWith("data:")) return a.uri;
  return isLocalImageUri(a.uri) ? source.mediaBase + a.uri : null;
}

// Nothing to hear. Safari on phones lets an audio element play later only if it was started inside the tap, and a sound pack arrives after the tap.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

const Ctx = createContext<AudioApi>({ has: () => false, play: () => {}, stop: () => {}, playing: null, auto: false, setAuto: () => {} });
export const useAudio = () => useContext(Ctx);

export function AudioProvider({ b, children }: { b: ContentBundle; children: ReactNode }) {
  const urls = useMemo(() => new Map(b.assets.filter((a) => a.asset_type === "audio").map((a) => [a.asset_id, mediaUrl(b, a.asset_id, "audio")])), [b]);
  const el = useRef<HTMLAudioElement | null>(null);
  const run = useRef(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const [auto, setAuto] = useState(true);
  const has = useCallback((id: string) => !!urls.get(id), [urls]);
  const stop = useCallback(() => {
    run.current++;
    el.current?.pause();
    setPlaying(null);
  }, []);
  const play = useCallback(
    (ids: string[], gapMs = 350) => {
      const mine = ++run.current;
      const list = ids.every((i) => urls.get(i)) ? ids : [];
      el.current ??= new Audio();
      const a = el.current;
      a.pause();
      if (source.openMedia && list.length) {
        a.onended = a.onerror = null;
        a.src = SILENCE;
        a.play().catch(() => {});
      }
      const next = (i: number) => {
        if (mine !== run.current) return;
        if (i >= list.length) return setPlaying(null);
        setPlaying(list[i]);
        a.onended = () => window.setTimeout(() => next(i + 1), gapMs);
        a.onerror = () => next(i + 1);
        const start = (url: string) => {
          if (mine !== run.current) return;
          a.src = url;
          // Browsers refuse sound before the first tap: stay silent, the play button remains.
          a.play().catch(() => mine === run.current && setPlaying(null));
        };
        const url = urls.get(list[i])!;
        if (source.openMedia) source.openMedia(url).then(start, () => next(i + 1));
        else start(url);
      };
      next(0);
    },
    [urls],
  );
  useEffect(() => stop, [stop]);
  const api = useMemo(() => ({ has, play, stop, playing, auto, setAuto }), [has, play, stop, playing, auto]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
