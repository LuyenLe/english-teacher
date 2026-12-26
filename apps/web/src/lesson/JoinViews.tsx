// From the name of a letter to a word nobody has read to the learner yet: letter cards, name and sound, joining an ending, reading alone.
import { useState } from "react";
import type { ContentBlock } from "../../../../packages/content-schema/src/schemas";
import { useAudio } from "../media/audio";
import { useL, useWords } from "./context";
import { Print, Speaker, WordPicture, kindOf } from "./Print";
import { AdultReads } from "./Say";

export interface JoinMeta {
  letters?: string[];
  mixed?: boolean;
  play?: string[];
  families?: { text: string; audio: string; words: string[] }[];
  cards?: { word: string; rime: string; rime_audio: string }[];
}
type V = { k: ContentBlock; m: JoinMeta };

/** Which card of how many. Dots only: nothing here is a score. */
function Dots({ at, all, go, label }: { at: number; all: number; go: (n: number) => void; label: string }) {
  return <div className="dots" role="group" aria-label={label}>{Array.from({ length: all }, (_, i) => <button type="button" key={i} aria-label={`${i + 1}`} aria-pressed={i === at} onClick={() => go(i)} />)}</div>;
}

/** One letter at a time. In order: hear it, then say it. Out of order: say it first, then hear it to check. */
export function LetterCards({ m }: V) {
  const t = useL();
  const audio = useAudio();
  const letters = m.letters!;
  const [at, setAt] = useState(0);
  const [heard, setHeard] = useState(false);
  const l = letters[at];
  const id = `aud-ln-${l}`;
  const go = (n: number) => { audio.stop(); setAt(n); setHeard(false); };
  const hear = () => { setHeard(true); audio.play([id]); };
  const last = at === letters.length - 1;
  return (
    <div className="stage-card lettercards" data-letter={l}>
      <Dots at={at} all={letters.length} go={go} label={t("letters")} />
      <div className={`lettercard ${kindOf(l)}`}><Print>{l.toUpperCase()}</Print><Print>{l}</Print></div>
      <p className="gloss" aria-live="polite">{t(m.mixed ? (heard ? "checkedName" : "sayNameFirst") : heard ? "sayNameNow" : "hearNameFirst")}</p>
      <div className="row">
        <button type="button" className="speaker big" onClick={hear}><SoundIcon /><span>{t(m.mixed && !heard ? "iSaidIt" : "listen")}</span></button>
        {!last && <button type="button" className="secondary" onClick={() => go(at + 1)}>{t("nextLetter")}</button>}
        {last && heard && <button type="button" className="secondary" onClick={() => go(0)}>{t("cardsAgain")}</button>}
      </div>
      <AdultReads key={l} ids={[id]} />
    </div>
  );
}
const SoundIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

/** The same letter, two different things to hear. */
export function NameSound({ m }: V) {
  const t = useL();
  const letters = m.letters!;
  const [at, setAt] = useState(0);
  const l = letters[at];
  const sound = m.play![at * 2 + 1];
  return (
    <div className="stage-card">
      <div className="tabs" role="group" aria-label={letters.join(", ")}>{letters.map((x, i) => <button type="button" key={x} aria-pressed={i === at} onClick={() => setAt(i)}><Print>{x}</Print></button>)}</div>
      <span className={`bigletter ${kindOf(l)}`}><Print>{l}</Print></span>
      <div className="row"><Speaker ids={[`aud-ln-${l}`]} label={t("letterName")} /><Speaker big ids={[sound]} label={t("letterSound")} /></div>
      <AdultReads key={l} ids={[`aud-ln-${l}`, sound]} />
    </div>
  );
}

const Tile = ({ g, wide = false, lit = false }: { g: string; wide?: boolean; lit?: boolean }) => (
  <span className={`box ${wide ? "rimebox" : kindOf(g)}${lit ? " on" : ""}`}><Print>{g}</Print></span>
);

/** a – t – at, then s – at – sat. Then only the first letter changes. */
export function OnsetRime({ m }: V) {
  const t = useL();
  const audio = useAudio();
  const words = useWords();
  const fam = m.families!;
  const [f, setF] = useState(0);
  const [w, setW] = useState(0);
  const [step, setStep] = useState(0); // 0: vowel and end apart; 1: the ending joined, first sound waiting; 2: the whole word
  const { text, audio: ending, words: list } = fam[f];
  const word = list[w];
  const g = words.graphemes(word) ?? [];
  const seq = [[...g.slice(1).map((x) => x.audio), ending], [g[0]?.audio, ending, words.wordAudio(word)]];
  const play = (ids: string[]) => { if (ids.every(audio.has)) audio.play(ids); };
  const pick = (n: number) => { audio.stop(); setW(n); setStep(1); };
  const family = (n: number) => { audio.stop(); setF(n); setW(0); setStep(0); };
  const join = () => { play(seq[Math.min(step, 1)]); setStep(Math.min(step + 1, 2)); };
  return (
    <div className="stage-card joincard" data-step-join={step}>
      {fam.length > 1 && <div className="tabs" role="group" aria-label={t("endings")}>{fam.map((x, i) => <button type="button" key={x.text} aria-pressed={i === f} onClick={() => family(i)}><Print>-{x.text}</Print></button>)}</div>}
      <span className={`boxes join s${step}`} role="img" aria-label={step === 0 ? g.slice(1).map((x) => x.g).join(", ") : step === 1 ? `${g[0]?.g}, ${text}` : word}>
        {step > 0 && <Tile g={g[0]?.g ?? ""} lit={step === 2} />}
        {step === 0 ? g.slice(1).map((x, i) => <Tile key={i} g={x.g} />) : <Tile g={text} wide lit={step === 2} />}
      </span>
      {step < 2 ? (
        <><p className="gloss">{t(step === 0 ? "joinEndHow" : "joinWordHow")}</p><button type="button" className="speaker big" onClick={join}><SoundIcon /><span>{t(step === 0 ? "joinEnd" : "joinWord")}</span></button></>
      ) : (
        <div className="reveal open" aria-live="polite"><Print className="word">{word}</Print><Speaker ids={seq[1]} label={t("joinAgain")} /><WordPicture word={word} /></div>
      )}
      {step > 0 && list.length > 1 && (
        <div className="row family" role="group" aria-label={t("changeFirst")}>
          <span className="gloss">{t("changeFirst")}</span>
          {list.map((x, i) => <button type="button" key={x} className="onset" aria-pressed={i === w} onClick={() => pick(i)}><Print>{words.graphemes(x)?.[0]?.g ?? x[0]}</Print></button>)}
        </div>
      )}
      <AdultReads key={`${word}${step}`} ids={seq[Math.min(step, 1)]} />
    </div>
  );
}

/** Words the learner has not met. Reading comes first; the recording is only the check. */
export function ReadCards({ m }: V) {
  const t = useL();
  const audio = useAudio();
  const words = useWords();
  const cards = m.cards!;
  const [at, setAt] = useState(0);
  const [read, setRead] = useState(false);
  const [help, setHelp] = useState(false);
  const c = cards[at];
  const g = words.graphemes(c.word) ?? [];
  const id = words.wordAudio(c.word);
  const go = (n: number) => { audio.stop(); setAt(n); setRead(false); setHelp(false); };
  const parts = [...g.slice(1).map((x) => x.audio), c.rime_audio, g[0]?.audio, c.rime_audio];
  return (
    <div className="stage-card readcard" data-word={c.word}>
      <Dots at={at} all={cards.length} go={go} label={t("word")} />
      <Print className="huge">{c.word}</Print>
      {help && <span className="boxes" role="img" aria-label={`${g[0]?.g}, ${c.rime}`}><Tile g={g[0]?.g ?? ""} /><Tile g={c.rime} wide /></span>}
      {help && !read && <Speaker ids={parts} label={t("joinParts")} />}
      {!read ? (
        <><p className="gloss">{t("readAlone")}</p><div className="row"><button type="button" className="speaker big" onClick={() => { setRead(true); if (audio.has(id)) audio.play([id]); }}><SoundIcon /><span>{t("iReadWord")}</span></button>{!help && <button type="button" className="ghostbtn" onClick={() => setHelp(true)}>{t("helpJoin")}</button>}</div></>
      ) : (
        <><div className="reveal open" aria-live="polite"><Speaker ids={[id]} label={t("listenCheck")} /><WordPicture word={c.word} /></div>{at < cards.length - 1 && <button type="button" className="secondary" onClick={() => go(at + 1)}>{t("nextWord")}</button>}</>
      )}
      {read && <AdultReads key={c.word} ids={[id]} />}
    </div>
  );
}
