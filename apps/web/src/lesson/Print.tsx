// How letters and words look. Everything the learner reads uses one letter shape: the one they also learn to write.
import { useState, type ReactNode } from "react";
import { CONTENT_LANG } from "../i18n/strings";
import { useAudio } from "../media/audio";
import { useL, useWords } from "./context";

const VOWELS = "aeiou";
export const kindOf = (g: string) => (g.length > 1 ? "digraph" : VOWELS.includes(g.toLowerCase()) ? "vowel" : "consonant");

export const Print = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`print ${className}`} lang={CONTENT_LANG}>{children}</span>
);

export function Speaker({ ids, label, big = false }: { ids: string[]; label: string; big?: boolean }) {
  const audio = useAudio();
  if (!ids.length || !ids.every(audio.has)) return null;
  const on = audio.playing !== null && ids.includes(audio.playing);
  return (
    <button type="button" className={`speaker${big ? " big" : ""}${on ? (audio.waiting ? " on wait" : " on") : ""}`} aria-busy={on && audio.waiting} onClick={() => (on ? audio.stop() : audio.play(ids))}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <span>{label}</span>
    </button>
  );
}

/** A word in sound boxes: one box for one sound, coloured by kind of letter. Tapping a box plays that sound. */
export function SoundBoxes({ word, upTo, onTap }: { word: string; upTo?: number; onTap?: (i: number) => void }) {
  const t = useL();
  const audio = useAudio();
  const g = useWords().graphemes(word);
  if (!g) return <Print className="word">{word}</Print>;
  return (
    <span className="boxes" role="group" aria-label={`${t("sounds")}: ${g.map((x) => x.g).join(", ")}`}>
      {g.map((x, i) => {
        const on = upTo === undefined ? audio.playing === x.audio : i <= upTo;
        const cls = `box ${kindOf(x.g)}${on ? " on" : ""}`;
        const canTap = onTap || audio.has(x.audio);
        return canTap ? (
          <button type="button" key={i} className={cls} aria-label={x.g} onClick={() => { audio.play([x.audio]); onTap?.(i); }}><Print>{x.g}</Print></button>
        ) : (
          <span key={i} className={cls}><Print>{x.g}</Print></span>
        );
      })}
    </span>
  );
}

/** The meaning of a word, shown only after the learner has read or built it. */
export function WordPicture({ word }: { word: string }) {
  const t = useL();
  const url = useWords().picture(word);
  return url ? <img className="wordpic" src={url} alt={`${t("image")} “${word}”`} width={120} height={120} /> : null;
}

/** Lines of text. Each word can be tapped to see its sounds, so help never means reading it for the learner. */
export function ReadingText({ text }: { text: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const words = useWords();
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  return (
    <div className="reading" lang={CONTENT_LANG}>
      {sentences.map((s, n) => (
        <p key={n} className="print">
          {s.trim().split(/\s+/).map((w, i) => {
            const id = `${n}-${i}`;
            return words.graphemes(w) ? (
              <button type="button" key={i} className="tapword" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>
                {w}
                {open === id && <span className="pop"><SoundBoxesStatic word={w} /></span>}
              </button>
            ) : (
              <span key={i} className="plainword">{w}</span>
            );
          })}
        </p>
      ))}
    </div>
  );
}
function SoundBoxesStatic({ word }: { word: string }) {
  const g = useWords().graphemes(word) ?? [];
  return <span className="boxes small">{g.map((x, i) => <span key={i} className={`box ${kindOf(x.g)}`}>{x.g}</span>)}</span>;
}
