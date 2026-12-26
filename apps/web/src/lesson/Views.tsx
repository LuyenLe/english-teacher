// Teaching screens. Each block of a lesson names its view; the words, letters and lines all come from the lesson data.
import { useEffect, useState, type ReactNode } from "react";
import type { ContentBlock } from "../../../../packages/content-schema/src/schemas";
import { useAudio, mediaUrl } from "../media/audio";
import { useBundle, useL, useWords } from "./context";
import { LetterCards, NameSound, OnsetRime, ReadCards } from "./JoinViews";
import { LetterPractice, Pad, StrokeModel, useShape } from "./Pen";
import { Print, ReadingText, SoundBoxes, Speaker, WordPicture, kindOf } from "./Print";
import { AdultReads, SayBar, type SayLine } from "./Say";
import type { LKey } from "./strings";

export interface ViewMeta {
  view: string;
  title: string;
  title_vi?: string;
  say: SayLine;
  play?: string[];
  adult?: { en: string; vi: string };
  layout?: string[][];
  letters?: string[];
  words?: { word: string; heart?: number[] }[];
  units?: { kind: string; text: string }[];
  strokes?: string[];
  word?: string;
  image?: string;
  grapheme?: string;
  keyword?: string;
  position?: "start" | "middle" | "end";
  passage?: { title: string; text: string };
  ordered?: boolean;
  groups?: { words: string[]; sound?: string }[];
  beats?: { word: string; n: number }[];
  mixed?: boolean;
  families?: { text: string; audio: string; words: string[] }[];
  cards?: { word: string; rime: string; rime_audio: string }[];
}
type V = { k: ContentBlock; m: ViewMeta };

const upper = (l: string) => l.toUpperCase();

/** Lines of print with the reading path drawn between them. */
export function PathLines({ layout, children, path = true }: { layout: string[][]; children?: (word: string, line: number, index: number, flat: number) => ReactNode; path?: boolean }) {
  const t = useL();
  let flat = -1;
  return (
    <div className={`path${path ? " show" : ""}`}>
      {layout.map((line, l) => (
        <div className="pathline" key={l}>
          {path && <span className="go" aria-label={l === 0 ? t("startHere") : t("nextLine")} role="img" />}
          {line.map((w, i) => {
            flat++;
            return children ? <span key={i}>{children(w, l, i, flat)}</span> : <Print key={i} className="word">{w}</Print>;
          })}
          {path && <svg className="arrow" viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10H52M44 3l9 7-9 7" /></svg>}
        </div>
      ))}
    </div>
  );
}

/** What is new today, as letters and words to look at. */
function Intro({ k }: V) {
  const b = useBundle();
  const l = b.lessons.find((x) => x.blocks.includes(k));
  const g = [...new Set(l?.new_graphemes ?? [])];
  const w = l?.new_tricky_words ?? [];
  const demo = !g.length && !w.length ? l?.blocks.find((x) => x.metadata.layout ?? x.metadata.units ?? x.metadata.letters)?.metadata : undefined;
  const letters = (demo?.letters as string[] | undefined) ?? [];
  const layout = demo?.layout as string[][] | undefined;
  const units = demo?.units as { text: string }[] | undefined;
  return (
    <div className="today">
      {g.map((x) => <span key={x} className={`box ${kindOf(x)}`}><Print>{x}</Print></span>)}
      {w.map((x) => <span key={x} className="box hearted"><Print>{x}</Print></span>)}
      {letters.length > 0 && <Print className="line">{letters.map((x) => upper(x) + x).join(" ")}</Print>}
      {layout && <PathLines layout={layout} />}
      {units && <Print className="line">{units.map((u) => u.text).join("   ")}</Print>}
    </div>
  );
}

function PicturePrint({ m }: V) {
  const t = useL();
  const b = useBundle();
  const url = m.image ? mediaUrl(b, m.image, "image") : null;
  return (
    <div className="duo">
      <figure>{url && <img src={url} alt={`${t("image")} “${m.word}”`} width={170} height={170} />}<figcaption>{t("picture")}</figcaption></figure>
      <figure><Print className="huge">{m.word}</Print><figcaption>{t("print")}</figcaption></figure>
    </div>
  );
}

function ReadAlong({ m }: V) {
  const t = useL();
  const audio = useAudio();
  const layout = m.layout!;
  const total = layout.flat().length;
  const [at, setAt] = useState(-1);
  const on = !!m.play?.some((p) => audio.playing === p);
  useEffect(() => {
    if (!on) return setAt(-1);
    setAt(0);
    const id = window.setInterval(() => setAt((n) => Math.min(n + 1, total - 1)), 330);
    return () => window.clearInterval(id);
  }, [on, total]);
  return (
    <>
      <PathLines layout={layout}>{(w, _l, _i, n) => <Print className={`word${n === at ? " lit" : ""}`}>{w}</Print>}</PathLines>
      <Speaker big ids={m.play ?? []} label={t("listen")} />
      <AdultReads ids={m.play ?? []} />
    </>
  );
}

function PathTry({ m }: V) {
  const t = useL();
  const words = useWords();
  const audio = useAudio();
  const [n, setN] = useState(0);
  return (
    <PathLines layout={m.layout!}>
      {(w, _l, _i, f) => (
        <button type="button" className={`wordbtn${f < n ? " done" : ""}${f === n ? " now" : ""}`} aria-label={`${t("touch")}: ${w}`} onClick={() => { if (f === n) setN(n + 1); if (f <= n && words.canHear(w)) audio.play([words.wordAudio(w)]); }}>
          <Print>{w}</Print>
        </button>
      )}
    </PathLines>
  );
}

function Units({ m }: V) {
  const t = useL();
  const name: Record<string, LKey> = { letter: "letter", word: "word1", one_letter_word: "oneLetterWord", sentence: "sentence" };
  return <ul className="units">{m.units!.map((u, i) => <li key={i} className={u.kind}><Print className="word">{u.text}</Print><span>{t(name[u.kind])}</span></li>)}</ul>;
}

function EndMarks({ k, m }: V) {
  const t = useL();
  const slug = (s: string) => `aud-sn-${s.toLowerCase().replace(/[^a-z ]/g, "").replace(/ /g, "-")}`;
  return (
    <ul className="marks">
      {k.examples.map((s) => {
        const mark = s.slice(-1);
        const id = slug(s);
        return (
          <li key={s}>
            <Print className="line">{s.slice(0, -1)}<b className="mark">{mark}</b></Print>
            <span className="gloss">{t(`mark.${mark}` as LKey)}</span>
            {mark !== "!" && m.play?.includes(id) && <Speaker ids={[id]} label={t("listen")} />}
          </li>
        );
      })}
    </ul>
  );
}

function CountWords({ m }: V) {
  const t = useL();
  const [n, setN] = useState(0);
  return (
    <PathLines layout={m.layout!} path={false}>
      {(w, _l, _i, f) => (
        <button type="button" className={`wordbtn counted${f < n ? " done" : ""}${f === n ? " now" : ""}`} data-n={f < n ? f + 1 : ""} aria-label={`${t("touch")}: ${w}${f < n ? ` ${f + 1}` : ""}`} onClick={() => f === n && setN(n + 1)}>
          <Print>{w}</Print>
        </button>
      )}
    </PathLines>
  );
}

function BasicStrokes({ m }: V) {
  const t = useL();
  return <div className="strokelist">{m.strokes!.map((s) => <StrokeRow key={s} id={s} name={t(`stroke.${s}` as LKey)} />)}</div>;
}
function StrokeRow({ id, name, tries = 3 }: { id: string; name: string; tries?: number }) {
  const t = useL();
  const shape = useShape(id)!;
  const [round, setRound] = useState(0);
  return (
    <section aria-label={name} className="practice">
      <div className="model"><StrokeModel shape={shape} name={name} round={round} /><button type="button" className="ghostbtn" onClick={() => setRound(round + 1)}>{t("watch")}</button></div>
      <Pad units={330} label={name} guides={Array.from({ length: tries }, (_, i) => ({ shape, strength: ([2, 1, 0] as const)[i] }))} />
    </section>
  );
}

function LetterNames({ m }: V) {
  const audio = useAudio();
  const t = useL();
  const [on, setOn] = useState<string | null>(null);
  const missing = m.letters!.map((l) => `aud-ln-${l}`);
  return (
    <>
      <ul className={`alphabet${m.ordered ? " ordered" : ""}`}>
        {m.letters!.map((l) => (
          <li key={l}>
            <button type="button" className={`${on === l ? "on" : ""}${audio.has(`aud-ln-${l}`) ? "" : " silent"}`} onClick={() => { setOn(l); audio.play([`aud-ln-${l}`]); }}>
              <Print>{upper(l)}</Print>{" "}<Print>{l}</Print>
            </button>
          </li>
        ))}
      </ul>
      {m.ordered && <Speaker ids={missing} label={t("listen")} />}
      {on ? <AdultReads key={on} ids={[`aud-ln-${on}`]} /> : <AdultReads ids={missing.filter((i) => !audio.has(i))} />}
    </>
  );
}

function Formation({ m }: V) {
  const [at, setAt] = useState(0);
  const letters = m.letters!;
  return (
    <>
      {letters.length > 1 && (
        <div className="tabs" role="group" aria-label={letters.join(", ")}>
          {letters.map((l, i) => <button type="button" key={l} aria-pressed={i === at} onClick={() => setAt(i)}><Print>{l}</Print></button>)}
        </div>
      )}
      <LetterPractice key={letters[at]} letter={letters[at]} />
    </>
  );
}

/** One new sound: the letter, its sound, and a word that has it. The mouth cue is for the adult. */
function Sound({ m }: V) {
  const t = useL();
  const audio = useAudio();
  const words = useWords();
  const [sound, word] = m.play!;
  const [heard, setHeard] = useState(false);
  const g = words.graphemes(m.keyword!) ?? [];
  const at = m.position === "start" ? 0 : m.position === "end" ? g.length - 1 : 1;
  return (
    <div className="soundcard">
      {audio.has(sound) ? (
        <button type="button" className={`bigletter ${kindOf(m.grapheme!)}`} onClick={() => audio.play([sound])} aria-label={`${t("listen")}: ${m.grapheme}`}><Print>{m.grapheme}</Print></button>
      ) : (
        <span className={`bigletter ${kindOf(m.grapheme!)}`}><Print>{m.grapheme}</Print></span>
      )}
      <div className="keyword">
        <span className="boxes" lang="en">{g.map((x, i) => <span key={i} className={`box ${i === at ? `${kindOf(x.g)} on` : "quiet"}`}><Print>{x.g}</Print></span>)}</span>
        <div className="row"><Speaker ids={[sound]} label={t("listen")} /><span onClick={() => setHeard(true)}><Speaker ids={[word]} label={t("whole")} /></span></div>
        {(heard || !audio.has(word)) && <WordPicture word={m.keyword!} />}
      </div>
      <AdultReads ids={m.play!} />
    </div>
  );
}

function WordTabs({ words, at, setAt }: { words: string[]; at: number; setAt: (n: number) => void }) {
  if (words.length < 2) return null;
  return <div className="tabs" role="group" aria-label={words.join(", ")}>{words.map((w, i) => <button type="button" key={w} aria-pressed={i === at} aria-label={`${i + 1}`} onClick={() => setAt(i)}>{i + 1}</button>)}</div>;
}

/** The learner only listens here: sound by sound, then the whole word. */
function ListenBlend({ k }: V) {
  const t = useL();
  const words = useWords();
  const audio = useAudio();
  const [at, setAt] = useState(0);
  const w = k.examples[at];
  const ids = (words.graphemes(w) ?? []).map((x) => x.audio);
  const all = ids.every(audio.has);
  return (
    <div className="stage-card">
      <WordTabs words={k.examples} at={at} setAt={setAt} />
      <SoundBoxes key={w} word={w} />
      <div className="row">{all && <Speaker big ids={[...ids, words.wordAudio(w)]} label={t("slow")} />}<Speaker ids={[words.wordAudio(w)]} label={t("whole")} /></div>
      <AdultReads key={`a${w}`} ids={[...ids, words.wordAudio(w)]} />
    </div>
  );
}

/** Blending: slide under the letters, then hear and see the word. The picture appears only after the slide is finished. */
function Blend({ m }: V) {
  const t = useL();
  const words = useWords();
  const audio = useAudio();
  const list = m.words!.map((w) => w.word);
  const [at, setAt] = useState(0);
  const [pos, setPos] = useState(-1);
  const w = list[at];
  const g = words.graphemes(w) ?? [];
  const done = pos >= g.length;
  const move = (n: number) => {
    if (n > pos && n < g.length) audio.play([g[n].audio]);
    if (n >= g.length && pos < g.length) audio.play([words.wordAudio(w)]);
    setPos(n);
  };
  return (
    <div className="stage-card">
      <WordTabs words={list} at={at} setAt={(n) => { setAt(n); setPos(-1); }} />
      <SoundBoxes key={w} word={w} upTo={pos} />
      <input className="slider" type="range" min={-1} max={g.length} step={1} value={pos} aria-label={t("slide")} aria-valuetext={pos < 0 ? t("start") : done ? w : g[pos].g} onChange={(e) => move(Number(e.target.value))} />
      <p className="gloss">{t("slide")}</p>
      <div className={`reveal${done ? " open" : ""}`} aria-live="polite">{done && <><Print className="word">{w}</Print><Speaker ids={[words.wordAudio(w)]} label={t("listen")} /><WordPicture word={w} /></>}</div>
      <AdultReads key={`a${w}`} ids={[...g.map((x) => x.audio), words.wordAudio(w)]} />
    </div>
  );
}

function Tricky({ m }: V) {
  const t = useL();
  return (
    <ul className="tricky">
      {m.words!.map(({ word, heart = [] }) => (
        <li key={word}>
          <Print className="huge">
            {[...word].map((c, i) => <span key={i} className={heart.includes(i) ? "heart" : ""}>{c}{heart.includes(i) && <svg viewBox="0 0 24 22" role="img" aria-label={t("heart")}><path d="M12 21C5 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 19 15 12 21Z" /></svg>}</span>)}
          </Print>
          <Speaker ids={[`aud-wd-${word.toLowerCase()}`]} label={t("listen")} />
          <AdultReads ids={[`aud-wd-${word.toLowerCase()}`]} />
        </li>
      ))}
    </ul>
  );
}

function Digraph({ m }: V) {
  const t = useL();
  const words = useWords();
  return (
    <div className="duo wide">
      {m.words!.map(({ word }) => <figure key={word}><SoundBoxes word={word} /><figcaption><Speaker ids={[words.wordAudio(word)]} label={t("whole")} /></figcaption><AdultReads ids={[words.wordAudio(word)]} /></figure>)}
    </div>
  );
}

const Comma = ({ k }: V) => (
  <div className="stage-card"><Print className="huge comma">,</Print>{k.examples.map((e) => <Print key={e} className="line">{e.split(",").map((p, i, a) => <span key={i}>{p}{i < a.length - 1 && <b className="mark">,</b>}</span>)}</Print>)}</div>
);

/** Read first, listen after: the recording only becomes available when the learner says they have read the text. */
function Passage({ m }: V) {
  const t = useL();
  const [read, setRead] = useState(false);
  return (
    <div className="passage">
      {m.passage!.title !== m.passage!.text && <Print className="ptitle">{m.passage!.title}</Print>}
      <ReadingText text={m.passage!.text} />
      <p className="gloss">{t("tapWord")}</p>
      {!read ? <button type="button" className="secondary" onClick={() => setRead(true)}>{t("iRead")}</button> : <><Speaker big ids={m.play ?? []} label={t("listenCheck")} /><AdultReads ids={m.play ?? []} /></>}
    </div>
  );
}

/** Sound play for learners who cannot read yet: pictures to tap and hear. The words are not printed. */
function PictureWords({ m }: V) {
  const t = useL();
  const words = useWords();
  const audio = useAudio();
  return (
    <div className="picgroups">
      {m.groups!.map((g, n) => {
        const ids = [...(g.sound ? [g.sound] : []), ...g.words.map(words.wordAudio)];
        return (
          <section key={n} className="picgroup" aria-label={g.words.join(", ")}>
            {g.words.map((w) => (
              <button type="button" key={w} className={`picword${audio.playing === words.wordAudio(w) ? " on" : ""}`} aria-label={`${t("listen")}: ${w}`} disabled={!words.canHear(w)} onClick={() => audio.play([words.wordAudio(w)])}><WordPicture word={w} /></button>
            ))}
            <div className="row">{g.sound && <Speaker ids={[g.sound]} label={t("firstSound")} />}<Speaker ids={ids} label={t(g.sound ? "soundThenWord" : "together")} /></div>
            <AdultReads ids={ids} />
          </section>
        );
      })}
    </div>
  );
}

/** One circle for each beat of a spoken word. */
function Beats({ m }: V) {
  const t = useL();
  const words = useWords();
  const [at, setAt] = useState(0);
  const [n, setN] = useState(0);
  const x = m.beats![at];
  return (
    <div className="stage-card">
      <WordTabs words={m.beats!.map((b) => b.word)} at={at} setAt={(i) => { setAt(i); setN(0); }} />
      <WordPicture word={x.word} />
      <Speaker big ids={[words.wordAudio(x.word)]} label={t("listen")} />
      <div className="counters" role="group" aria-label={t("countBeats")}>{Array.from({ length: x.n }, (_, i) => <button type="button" key={i} aria-label={`${i + 1}`} aria-pressed={i < n} className={i < n ? "on" : ""} onClick={() => setN(i + 1 === n ? i : i + 1)} />)}</div>
      <p className="gloss">{t("countBeats")}</p>
      <AdultReads key={x.word} ids={[words.wordAudio(x.word)]} />
    </div>
  );
}

const VIEWS: Record<string, (v: V) => ReactNode> = {
  intro: Intro, picture_print: PicturePrint, path: ({ m }) => <PathLines layout={m.layout!} />, read_along: ReadAlong, path_try: PathTry, units: Units, end_marks: EndMarks,
  count_words: CountWords, strokes: BasicStrokes, letter_names: LetterNames, formation: Formation, sound: Sound, listen_blend: ListenBlend, blend: Blend, tricky: Tricky,
  digraph: Digraph, picture_words: PictureWords, beats: Beats, comma: Comma, passage: Passage,
  letter_cards: LetterCards, name_sound: NameSound, onset_rime: OnsetRime, read_cards: ReadCards,
};
export const knownViews = Object.keys(VIEWS);

export function BlockView({ k }: { k: ContentBlock }) {
  const m = k.metadata as unknown as ViewMeta;
  const View = VIEWS[m.view];
  // The word or sound itself follows the instruction only where hearing it first is the point of the screen.
  const then = m.view === "sound" ? (m.play ?? []) : [];
  return <><SayBar key={k.block_id} say={m.say} then={then} />{View ? <View key={`v${k.block_id}`} k={k} m={m} /> : null}</>;
}
