// The line the lesson says, what it means for the adult, and the way out when a sound has no file yet.
import { useEffect, useState } from "react";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { useAudio } from "../media/audio";
import { useBundle, useL } from "./context";
import { Speaker } from "./Print";

export interface SayLine { text: string; vi: string; audio: string }

export function SayBar({ say, then = [], as: H = "h2" }: { say: SayLine; then?: string[]; as?: "h1" | "h2" }) {
  const t = useL();
  const { locale } = useI18n();
  const audio = useAudio();
  const ids = [say.audio, ...then];
  const key = ids.join();
  useEffect(() => {
    if (audio.auto) audio.play(ids);
    return audio.stop;
    // Plays once per step; later changes of the sound switch must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div className="say">
      <Speaker ids={ids} label={t("again")} />
      <div>
        <H lang={CONTENT_LANG} tabIndex={-1} data-step-heading>{say.text}</H>
        {locale === "vi" && <p className="gloss">{say.vi}</p>}
      </div>
    </div>
  );
}

/** For sounds without a file: the adult opens the line and reads it aloud. It starts closed because it can hold the answer. */
export function AdultReads({ ids }: { ids: string[] }) {
  const t = useL();
  const { locale } = useI18n();
  const b = useBundle();
  const audio = useAudio();
  const [open, setOpen] = useState(false);
  const missing = [...new Set(ids)].filter((i) => !audio.has(i) && b.read_aloud?.[i]);
  if (!missing.length) return null;
  return (
    <div className="adultreads" data-testid="adult-reads">
      <p>{t("noAudio")} <button type="button" className="ghostbtn" aria-expanded={open} onClick={() => setOpen(!open)}>{t(open ? "hideLine" : "showLine")}</button></p>
      {open && <ul>{missing.map((i) => <li key={i}>{b.read_aloud![i][locale]}</li>)}</ul>}
    </div>
  );
}

export function AdultNote({ note }: { note?: { en: string; vi: string } }) {
  const t = useL();
  const { locale } = useI18n();
  if (!note) return null;
  return <aside className="adult"><strong>{t("adult")}</strong><p>{note[locale]}</p></aside>;
}
