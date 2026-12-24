// The line the lesson says, what it means for the adult, and the way out when a sound has no file yet.
import { useEffect, useState } from "react";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { useAudio } from "../media/audio";
import { useBundle, useL } from "./context";
import { Speaker } from "./Print";

export interface SayLine { text: string; vi: string; audio: string }

export function SayBar({ say, then = [], as: H = "h1" }: { say: SayLine; then?: string[]; as?: "h1" | "h2" }) {
  const t = useL();
  const { locale } = useI18n();
  const audio = useAudio();
  // The instruction and what it points to are two lists: one can be heard without the other.
  const ids = [[say.audio], then].filter((x) => x.every(audio.has)).flat();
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

/** What an English line means, for the adult who reads Vietnamese. */
export function Gloss({ vi }: { vi?: string }) {
  const { locale } = useI18n();
  return locale === "vi" && vi ? <span className="gloss">{vi}</span> : null;
}

/** For sounds without a file: the adult opens the lines and reads ALL of them, in order, so that a word is never half machine, half person. It starts closed because it can hold the answer. */
export function AdultReads({ ids }: { ids: string[] }) {
  const t = useL();
  const { locale } = useI18n();
  const b = useBundle();
  const audio = useAudio();
  const [open, setOpen] = useState(false);
  const lines = ids.every(audio.has) ? [] : ids.filter((i) => b.read_aloud?.[i]);
  if (!lines.length) return null;
  return (
    <div className="adultreads" data-testid="adult-reads">
      <p>{t("noAudio")} <button type="button" className="ghostbtn" aria-expanded={open} onClick={() => setOpen(!open)}>{t(open ? "hideLine" : "showLine")}</button></p>
      {open && <ul>{lines.map((i, n) => <li key={n}>{b.read_aloud![i][locale]}</li>)}</ul>}
    </div>
  );
}

/** A sound that should have played but did not. One place for the whole lesson, because any button can meet a lost network. */
export function BrokenSound() {
  const t = useL();
  const { locale } = useI18n();
  const b = useBundle();
  const { broken, play } = useAudio();
  const [open, setOpen] = useState(false);
  const key = broken?.join();
  useEffect(() => setOpen(false), [key]);
  if (!broken) return null;
  const lines = broken.filter((i) => b.read_aloud?.[i]);
  return (
    <div className="adultreads" role="status" data-testid="sound-failed">
      <p>{t("soundFailed")} <button type="button" className="ghostbtn" onClick={() => play(broken)}>{t("tryAgain")}</button>{lines.length > 0 && <button type="button" className="ghostbtn" aria-expanded={open} onClick={() => setOpen(!open)}>{t(open ? "hideLine" : "showLine")}</button>}</p>
      {open && <ul>{lines.map((i, n) => <li key={n}>{b.read_aloud![i][locale]}</li>)}</ul>}
    </div>
  );
}

export function AdultNote({ note }: { note?: { en: string; vi: string } }) {
  const t = useL();
  const { locale } = useI18n();
  if (!note) return null;
  return <aside className="adult"><strong>{t("adult")}</strong><p>{note[locale]}</p></aside>;
}
