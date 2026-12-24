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
  /** True from the tap until the sound is really heard: a slow network must not look like a dead button. */
  waiting: boolean;
  /** The list that could not be played (lost network, damaged file), until the next play or stop. */
  broken: string[] | null;
  /** Fetches ahead of the first tap where sounds travel in a pack. */
  warm: (id: string) => void;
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

const Ctx = createContext<AudioApi>({ has: () => false, play: () => {}, stop: () => {}, playing: null, waiting: false, broken: null, warm: () => {}, auto: false, setAuto: () => {} });
export const useAudio = () => useContext(Ctx);

export function AudioProvider({ b, children }: { b: ContentBundle; children: ReactNode }) {
  const urls = useMemo(() => new Map(b.assets.filter((a) => a.asset_type === "audio").map((a) => [a.asset_id, mediaUrl(b, a.asset_id, "audio")])), [b]);
  const el = useRef<HTMLAudioElement | null>(null);
  const run = useRef(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [broken, setBroken] = useState<string[] | null>(null);
  const [auto, setAuto] = useState(true);
  const has = useCallback((id: string) => !!urls.get(id), [urls]);
  const stop = useCallback(() => {
    run.current++;
    el.current?.pause();
    setPlaying(null);
    setWaiting(false);
    setBroken(null);
  }, []);
  const play = useCallback(
    (ids: string[], gapMs = 350) => {
      const mine = ++run.current;
      const list = ids.every((i) => urls.get(i)) ? ids : [];
      el.current ??= new Audio();
      const a = el.current;
      a.pause();
      setBroken(null);
      setWaiting(list.length > 0);
      a.onplaying = null;
      // Stop at the first sound that fails. Going on without it would teach a wrong word ("s, t" for "sat").
      const fail = () => {
        if (mine !== run.current) return;
        run.current++;
        setPlaying(null);
        setWaiting(false);
        setBroken(ids);
      };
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
        a.onerror = fail;
        a.onplaying = () => mine === run.current && setWaiting(false);
        const start = (url: string) => {
          if (mine !== run.current) return;
          a.src = url;
          // Browsers refuse sound before the first tap: stay silent, the play button remains.
          a.play().catch((e: unknown) => {
            if (mine !== run.current) return;
            if ((e as DOMException)?.name === "NotSupportedError") return fail();
            setPlaying(null);
            setWaiting(false);
          });
        };
        const url = urls.get(list[i])!;
        if (source.openMedia) source.openMedia(url).then((u) => (u ? start(u) : fail()), fail);
        else start(url);
      };
      next(0);
    },
    [urls],
  );
  useEffect(() => stop, [stop]);
  // Another app, a locked screen: the voice stops, and the button is ready to play again on return.
  useEffect(() => {
    const hide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [stop]);
  const warm = useCallback((id: string) => void (urls.get(id) && source.openMedia?.(urls.get(id)!).catch(() => {})), [urls]);
  const api = useMemo(() => ({ has, play, stop, playing, waiting, broken, warm, auto, setAuto }), [has, play, stop, playing, waiting, broken, warm, auto]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
