// One exercise on the teaching screen. The exercise engine checks and stores every answer; this file only decides how it is shown.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Exercise } from "../../../../packages/content-schema/src/schemas";
import { checkAnswer, submitAnswer } from "../../../../packages/exercise-engine/src";
import { CONTENT_LANG } from "../i18n/strings";
import { mediaUrl, useAudio } from "../media/audio";
import { store } from "../progress/singleton";
import { useBundle, useL, useWords } from "./context";
import { Print, ReadingText, SoundBoxes, Speaker, WordPicture } from "./Print";
import { AdultReads, Gloss, SayBar } from "./Say";
import { PathLines, type ViewMeta } from "./Views";
import { matchColumn, missesCapital, sentenceNote, shuffled, spellingNote } from "./steps";
import type { LKey } from "./strings";
import { WriteTask } from "./WriteTask";

export type Outcome = "right" | "shown" | "written";
type Ans = string | string[] | number[] | Record<string, string>;
interface Face { ex: Exercise; ans: Ans; set: (a: Ans) => void; locked: boolean; tried: string[]; round: number; solved: boolean }

const REVEAL_AFTER = 2; // wrong tries before the answer is shown (PROPOSAL of the draft content, no rule approved yet)
const isWordy = (ex: Exercise) => ex.interaction === "write_sentence" || ex.interaction === "build_sentence";

function Choice({ o, ex, on, many, face }: { o: { id: string; text: string }; ex: Exercise; on: boolean; many: boolean; face: Face }) {
  const b = useBundle();
  const img = ex.option_images?.find((x) => x.option === o.id);
  const url = img ? mediaUrl(b, img.asset_id, "image") : null;
  const right = face.solved && ex.answer_key!.includes(o.id);
  const out = face.tried.includes(o.id) && !many;
  const long = o.text.includes(" ");
  const say = useWords();
  const t = useL();
  const button = (
    <button type="button" role={many ? "checkbox" : "radio"} aria-checked={on} disabled={face.locked || out} className={`choice${on ? " on" : ""}${right ? " right" : ""}${out && !right ? " out" : ""}${long ? " long" : ""}`}
      onClick={() => face.set(many ? (on ? (face.ans as string[]).filter((x) => x !== o.id) : [...(face.ans as string[]), o.id]) : o.id)}>
      {url ? <img src={url} alt={img!.alt} width={96} height={96} /> : <Print>{o.text}</Print>}
    </button>
  );
  // A learner who cannot read must be able to hear every picture's word before choosing.
  return url && say.canHear(o.text) ? <div className="hearchoice">{button}<Speaker ids={[say.wordAudio(o.text)]} label={t("listen")} /></div> : button;
}

/** What the question is about: print, or the picture of a word the learner only hears. */
function Target({ ex }: { ex: Exercise }) {
  const t = useL();
  if (!ex.target) return null;
  if (ex.target.kind === "picture") return <WordPicture word={ex.target.text} />;
  // The place for the missing word is a drawn line on the writing line, and it stays with the mark after it.
  const parts = ex.target.text.split(/(_+[.?!]?)/);
  return <Print className={`target ${ex.target.kind}`}>{parts.map((p, i) => (p.startsWith("_") ? <span key={i} className="gaphold"><span className={`gap${p.startsWith("__") ? "" : " one"}`} role="img" aria-label={t("empty")} />{p.replace(/_/g, "")}</span> : p))}</Print>;
}

function Pick(face: Face & { many?: boolean }) {
  const { ex, many = false, round } = face;
  const t = useL();
  const numbers = ex.options!.every((o) => /^\d+$/.test(o.text));
  const list = useMemo(() => (numbers ? ex.options! : shuffled(ex.options!, `${ex.exercise_id}/${round}`)), [ex, numbers, round]);
  return (
    <>
      <Target ex={ex} />
      {many && <p className="gloss">{t("chooseMany")}</p>}
      <div className="choices" role={many ? "group" : "radiogroup"} aria-label={ex.say!.text} lang={CONTENT_LANG}>
        {list.map((o) => <Choice key={o.id} o={o} ex={ex} many={many} on={many ? (face.ans as string[]).includes(o.id) : face.ans === o.id} face={face} />)}
      </div>
    </>
  );
}

/** The question is print, the answers are voices: tap one to hear it and to choose it. The words stay hidden until the answer is known. */
function PickSound(face: Face) {
  const { ex, round } = face;
  const t = useL();
  const audio = useAudio();
  const list = useMemo(() => shuffled(ex.options!, `${ex.exercise_id}/${round}`), [ex, round]);
  const id = (o: { text: string }) => `aud-${ex.target?.kind === "grapheme" ? "ln" : "wd"}-${o.text.toLowerCase()}`;
  return (
    <>
      <Target ex={ex} />
      <p className="gloss">{t("pickSoundHow")}</p>
      <div className="choices sounds" role="radiogroup" aria-label={ex.say!.text}>
        {list.map((o, i) => {
          const right = face.solved && ex.answer_key!.includes(o.id);
          const out = face.tried.includes(o.id);
          return (
            <button type="button" key={o.id} role="radio" data-option={o.id} aria-checked={face.ans === o.id} aria-label={`${t("voice")} ${i + 1}${face.solved ? `: ${o.text}` : ""}`} disabled={face.locked || out}
              className={`choice voice${face.ans === o.id ? " on" : ""}${right ? " right" : ""}${out && !right ? " out" : ""}${audio.playing === id(o) ? " playing" : ""}`} onClick={() => { face.set(o.id); if (audio.has(id(o))) audio.play([id(o)]); }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              {face.solved ? <Print>{o.text}</Print> : <span aria-hidden="true">{i + 1}</span>}
            </button>
          );
        })}
      </div>
      <AdultReads ids={list.map(id)} />
    </>
  );
}

function CountSounds(face: Face & { beats?: boolean }) {
  const t = useL();
  const [n, setN] = useState(0);
  const max = Math.max(...face.ex.options!.map((o) => Number(o.text)));
  return (
    <>
      <Target ex={face.ex} />
      <div className="counters" role="group" aria-label={t(face.beats ? "countBeats" : "count")}>{Array.from({ length: max + 1 }, (_, i) => <button type="button" key={i} aria-label={`${i + 1}`} aria-pressed={i < n} disabled={face.locked} className={i < n ? "on" : ""} onClick={() => setN(i + 1 === n ? i : i + 1)} />)}</div>
      <p className="gloss">{t(face.beats ? "countBeats" : "count")}</p>
      <Pick {...face} ex={{ ...face.ex, target: undefined }} />
    </>
  );
}

function TapWord(face: Face) {
  const { ex } = face;
  let used: string[] = [];
  return (
    <PathLines layout={ex.layout!} path={false}>
      {(w) => {
        const o = ex.options!.find((x) => x.text === w && !used.includes(x.id));
        if (!o) return <Print className="word">{w}</Print>;
        used = [...used, o.id];
        return <Choice o={o} ex={ex} many={false} on={face.ans === o.id} face={face} />;
      }}
    </PathLines>
  );
}

function TapSpot(face: Face) {
  const { ex } = face;
  const t = useL();
  const spot = (l: number, at: string) => {
    const s = ex.spots!.find((x) => x.line === l && x.at === at);
    if (!s) return null;
    const right = face.solved && ex.answer_key!.includes(s.option);
    return <button type="button" key={at} role="radio" data-option={s.option} aria-checked={face.ans === s.option} aria-label={`${t("spot")} ${ex.spots!.indexOf(s) + 1}`} disabled={face.locked || face.tried.includes(s.option)} className={`spot ${at}${face.ans === s.option ? " on" : ""}${right ? " right" : ""}`} onClick={() => face.set(s.option)} />;
  };
  return (
    <div className="spots" role="radiogroup" aria-label={ex.say!.text}>
      {ex.layout!.map((line, l) => <div key={l} className="spotline">{spot(l, "start")}<Print className="word">{line.join(" ")}</Print>{spot(l, "middle")}{spot(l, "end")}</div>)}
    </div>
  );
}

function TapOrder(face: Face) {
  const t = useL();
  const order = face.ans as number[];
  const items = face.ex.items!;
  // Item i sits where the i-th printed word is; the printed place is the question, so it is never shuffled.
  const flat = face.ex.layout!.flat();
  const left = items.map((_, i) => i);
  const at = flat.map((w) => left.splice(left.findIndex((i) => items[i] === w), 1)[0]);
  return (
    <>
      <PathLines layout={face.ex.layout!} path={false}>
        {(w, _l, _i, f) => {
          const i = at[f];
          const n = order.indexOf(i);
          return <button type="button" disabled={face.locked} aria-pressed={n >= 0} data-n={n >= 0 ? n + 1 : ""} aria-label={`${w}${n >= 0 ? ` ${n + 1}` : ""}`} className={`wordbtn counted${n >= 0 ? " done" : ""}`} onClick={() => face.set(n >= 0 ? order.filter((x) => x !== i) : [...order, i])}><Print>{w}</Print></button>;
        }}
      </PathLines>
      <p className="gloss">{t("tapInOrder")}</p>
    </>
  );
}

/** Letter or word tiles. Tap a tile or drag it to the line; tap a placed tile to take it back. */
function Build(face: Face) {
  const { ex, round } = face;
  const t = useL();
  const items = ex.items!;
  const placed = face.ans as number[];
  const bank = useMemo(() => { const x = shuffled(items.map((_, i) => i), `${ex.exercise_id}/${round}`); return x.map((i) => items[i]).join() === ex.answer_key!.join() ? [...x.slice(1), x[0]] : x; }, [ex, items, round]);
  const [drag, setDrag] = useState<{ i: number; id: number; x: number; y: number; from: [number, number]; moved: boolean } | null>(null);
  const words = ex.interaction === "build_sentence" || items.some((x) => x.includes(" "));
  const tall = items.some((x) => x.split(" ").length > 2);
  const put = (i: number, before?: number) => { const rest = placed.filter((x) => x !== i); const n = before === undefined ? rest.length : before; face.set([...rest.slice(0, n), i, ...rest.slice(n)]); };
  const drop = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const under = document.elementFromPoint?.(e.clientX, e.clientY)?.closest("[data-slot],[data-line]") as HTMLElement | null;
    if (drag.moved && under) put(drag.i, under.dataset.slot ? Number(under.dataset.slot) : undefined);
    setDrag(null);
  };
  // The finger may let go anywhere on the screen, so the end of a drag is heard by the window, not by this box.
  const latest = useRef(drop);
  latest.current = drop;
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const up = (e: PointerEvent) => latest.current(e);
    const cancel = () => setDrag(null);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); };
  }, [dragging]);
  return (
    <div className={`build${words ? " words" : ""}${tall ? " tall" : ""}`} onPointerMove={(e) => drag && e.pointerId === drag.id && setDrag({ ...drag, x: e.clientX, y: e.clientY, moved: drag.moved || Math.hypot(e.clientX - drag.from[0], e.clientY - drag.from[1]) > 8 })}>
      <ol className="slots" data-line aria-label={t("typed")}>
        {items.map((_, n) => (
          <li key={n} data-slot={n}>
            {placed[n] === undefined ? <span className="hole" aria-label={`${t("place")} ${n + 1}: ${t("empty")}`} role="img" /> : (
              <button type="button" className={`tile ${face.solved ? "right" : ""}`} disabled={face.locked} aria-label={`${t("remove")}: ${items[placed[n]]}`} onClick={() => face.set(placed.filter((x) => x !== placed[n]))}><Print>{items[placed[n]]}</Print></button>
            )}
          </li>
        ))}
      </ol>
      <div className="bank" role="group" aria-label={t("letters")}>
        {bank.map((i) => <button type="button" key={i} className={`tile${drag?.i === i && drag.moved ? " lifted" : ""}`} disabled={face.locked || placed.includes(i)} onPointerDown={(e) => { e.currentTarget.releasePointerCapture?.(e.pointerId); setDrag({ i, id: e.pointerId, x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], moved: false }); }} onClick={() => !placed.includes(i) && put(i)}><Print>{items[i]}</Print></button>)}
      </div>
      {drag?.moved && <span className="tile ghosttile" style={{ left: drag.x, top: drag.y }}><Print>{items[drag.i]}</Print></span>}
    </div>
  );
}

function Match(face: Face) {
  const { ex, round } = face;
  const t = useL();
  const ans = face.ans as Record<string, string>;
  const [cur, setCur] = useState<number | null>(0);
  const right = useMemo(() => matchColumn(ex, round), [ex, round]);
  const choose = (id: string) => {
    if (cur === null) return;
    const next = Object.fromEntries(Object.entries(ans).filter(([, v]) => v !== id));
    next[cur] = id;
    face.set(next);
    const free = ex.items!.findIndex((_, i) => !next[i]);
    setCur(free < 0 ? null : free);
  };
  return (
    <div className="match">
      <p className="gloss">{t("pickFirst")}</p>
      <div className="col" role="group">
        {ex.items!.map((x, i) => {
          const o = ex.options!.find((p) => p.id === ans[i]);
          return <button type="button" key={i} disabled={face.locked} aria-pressed={cur === i} className={`pair c${i % 6}${cur === i ? " now" : ""}${o ? " linked" : ""}`} onClick={() => setCur(i)}><Print>{x}</Print>{o && <><span className="sr-only"> {t("pair")} </span><Print className="partner">{o.text}</Print></>}</button>;
        })}
      </div>
      <div className="col" role="group">
        {right.map((o) => { const i = Object.entries(ans).find(([, v]) => v === o.id)?.[0]; return <button type="button" key={o.id} disabled={face.locked} className={`pair ${i !== undefined ? `linked c${Number(i) % 6}` : ""}`} onClick={() => choose(o.id)}><Print>{o.text}</Print></button>; })}
      </div>
    </div>
  );
}

const ABC = "abcdefghijklmnopqrstuvwxyz";
/** Spelling from hearing. In guided practice the empty boxes show how many sounds there are; later that help is gone. */
function Spell(face: Face) {
  const { ex } = face;
  const t = useL();
  const g = useWords().graphemes(ex.answer_word ?? "");
  const v = face.ans as string;
  return (
    <div className="spell">
      {ex.phase === "guided" && g && <span className="boxes empty" aria-hidden="true">{g.map((_, i) => <span key={i} className="box" />)}</span>}
      <input className="print" aria-label={t("typed")} value={v} disabled={face.locked} onChange={(e) => face.set(e.target.value)} inputMode="none" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} lang={CONTENT_LANG} />
      <div className="keys" role="group" aria-label={t("letters")}>
        {[...ABC].map((c) => <button type="button" key={c} disabled={face.locked} className={kindClass(c)} onClick={() => face.set(v + c)}><Print>{c}</Print></button>)}
        <button type="button" className="erase" disabled={face.locked || !v} aria-label={t("erase")} onClick={() => face.set(v.slice(0, -1))}>⌫</button>
      </div>
    </div>
  );
}
const kindClass = (c: string) => ("aeiou".includes(c) ? "vowel" : "consonant");

function WriteSentence(face: Face) {
  const t = useL();
  return <div className="spell"><input className="print long" aria-label={t("typedSentence")} value={face.ans as string} disabled={face.locked} onChange={(e) => face.set(e.target.value)} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} lang={CONTENT_LANG} /></div>;
}

const FACES: Record<string, (f: Face) => ReactNode> = {
  pick: (f) => <Pick {...f} />, pick_many: (f) => <Pick {...f} many />, count_sounds: (f) => <CountSounds {...f} />, count_beats: (f) => <CountSounds {...f} beats />, pick_sound: (f) => <PickSound {...f} />, tap_word: (f) => <TapWord {...f} />, tap_spot: (f) => <TapSpot {...f} />,
  tap_order: (f) => <TapOrder {...f} />, build: (f) => <Build {...f} />, build_sentence: (f) => <Build {...f} />, match: (f) => <Match {...f} />, spell: (f) => <Spell {...f} />, write_sentence: (f) => <WriteSentence {...f} />,
};
export const knownInteractions = [...Object.keys(FACES), "write"];

const byIndex = (ex: Exercise) => ex.type === "ordering";
const blank = (ex: Exercise): Ans => (ex.type === "matching" ? {} : ex.type === "multiple_select" || byIndex(ex) ? [] : "");
const toEngine = (ex: Exercise, a: Ans) => (byIndex(ex) ? (a as number[]).map((i) => ex.items![i]) : a);
const ready = (ex: Exercise, a: Ans) => ex.type === "matching" ? Object.keys(a as object).length === ex.items!.length : byIndex(ex) ? (a as number[]).length === ex.items!.length : (a as string).length > 0;
function keyAnswer(ex: Exercise): Ans {
  const k = ex.answer_key!;
  if (ex.type === "matching") return Object.fromEntries(k.map((x) => x.split(":")));
  if (ex.type === "multiple_select") return k;
  if (!byIndex(ex)) return k[0];
  const left = ex.items!.map((_, i) => i);
  return k.map((x) => left.splice(left.findIndex((i) => ex.items![i] === x), 1)[0]);
}

export function Activity({ ex, round, onDone, onNext, isLast }: { ex: Exercise; round: number; onDone: (o: Outcome) => void; onNext: () => void; isLast?: boolean }) {
  if (ex.interaction === "write") return <WriteTask ex={ex} onDone={() => onDone("written")} onNext={onNext} />;
  return <Checked ex={ex} round={round} onDone={onDone} onNext={onNext} isLast={isLast} />;
}

function Checked({ ex, round, onDone, onNext }: { ex: Exercise; round: number; onDone: (o: Outcome) => void; onNext: () => void; isLast?: boolean }) {
  const t = useL();
  const b = useBundle();
  const audio = useAudio();
  const words = useWords();
  const [ans, setAns] = useState<Ans>(() => blank(ex));
  const [wrong, setWrong] = useState(0);
  const [state, setState] = useState<"answer" | "wrong" | "right" | "shown">("answer");
  const [tried, setTried] = useState<string[]>([]);
  const [last, setLast] = useState<Ans | null>(null);
  const [failed, setFailed] = useState(false);
  const solved = state === "right" || state === "shown";
  const passage = ex.passage_block_id ? b.lessons.flatMap((l) => l.blocks).find((k) => k.block_id === ex.passage_block_id) : undefined;
  const text = (passage?.metadata as unknown as ViewMeta | undefined)?.passage;
  const fb = ex.feedback?.[0];
  const explain = fb && <><span lang={CONTENT_LANG}>{fb.text}</span><Gloss vi={fb.text_vi} /></>;
  const hintAllowed = ex.phase !== "assessment";

  const check = () => {
    const given = toEngine(ex, ans);
    const r = checkAnswer(ex, given);
    if (r.status !== "checked") return;
    setFailed(false);
    submitAnswer(ex, given, { repo: store.attempts }).catch(() => setFailed(true));
    setLast(ans);
    if (r.is_correct) {
      setState("right");
      onDone("right");
      if (ex.audio?.explanation) audio.play([ex.audio.explanation]);
      return;
    }
    const n = wrong + 1;
    setWrong(n);
    if (typeof ans === "string" && ex.options) setTried([...tried, ans]);
    if (n >= REVEAL_AFTER) {
      setState("shown");
      setAns(keyAnswer(ex));
      onDone("shown");
      if (ex.audio?.explanation) audio.play([ex.audio.explanation]);
    } else {
      setState("wrong");
      if (typeof ans === "string" && ex.options) setAns("");
      if (ex.interaction === "tap_order") setAns([]); // start again at the first word
      if (hintAllowed && ex.audio?.hint) audio.play([ex.audio.hint, ...(ex.audio.stimulus.every(audio.has) ? ex.audio.stimulus : [])]);
    }
  };
  const face: Face = { ex, ans, set: (a) => { setAns(a); if (state === "wrong") setState("answer"); }, locked: solved, tried, round, solved };
  // The feedback comes up from the bottom of the screen. On a small phone it would lie over the answers: move them above it.
  const work = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = work.current;
    const foot = w?.closest(".activity")?.querySelector(".stepfoot");
    if (!w || !foot || (!wrong && !solved)) return;
    const box = w.getBoundingClientRect();
    const hidden = box.bottom - foot.getBoundingClientRect().top + 8;
    const room = box.top - 64; // never push the top of the task under the bar with the lesson steps
    if (hidden > 0 && room > 0) window.scrollBy?.(0, Math.min(hidden, room));
  }, [wrong, solved]);
  const Shown = FACES[ex.interaction ?? "pick"] ?? FACES.pick;

  return (
    <div className={`activity do-${ex.interaction}`} data-exercise={ex.exercise_id} onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat && e.target instanceof HTMLInputElement && !solved && ready(ex, ans)) { e.preventDefault(); check(); } }}>
      <SayBar say={ex.say!} then={ex.audio!.stimulus} />
      <div className={text ? "withtext" : undefined}>
        {text && <section className="passage" aria-label={text.title}>{text.title !== text.text && <Print className="ptitle">{text.title}</Print>}<ReadingText text={text.text} /></section>}
        <div className="work" ref={work}>
          {ex.audio!.stimulus.length > 0 && <Speaker big ids={ex.audio!.stimulus} label={t("listen")} />}
          <AdultReads ids={ex.audio!.stimulus} />
          {Shown(face)}
        </div>
      </div>
      <Footer>
        <div className="feedback" aria-live="polite">
          {state === "right" && <p className="ok"><strong>{t("right")}</strong> {explain}</p>}
          {state === "shown" && <p className="tell"><strong>{t("shown")}</strong> {explain}</p>}
          {wrong > 0 && !solved && (hintAllowed ? <Help ex={ex} last={last} /> : <p className="no"><strong>{t("wrong")}</strong></p>)}
          {solved && ex.answer_word && <div className="answerword"><SoundBoxes word={ex.answer_word} /><Speaker ids={[words.wordAudio(ex.answer_word)]} label={t("listen")} /><WordPicture word={ex.answer_word} /></div>}
          {state === "right" && isWordy(ex) && ex.interaction === "write_sentence" && missesCapital(ans as string, ex.answer_key![0]) && <p className="tell">{t("capital")} <Print>{ex.answer_key![0]}</Print></p>}
          {failed && <p role="alert">{t("saveError")}</p>}
        </div>
        {solved ? <button key="next" type="button" className="primary" onClick={onNext} autoFocus>{t("next")}</button> : <button key="check" type="button" className="primary" disabled={!ready(ex, ans)} onClick={check}>{t("check")}</button>}
        {!solved && <button type="button" className="ghostbtn" onClick={onNext}>{t("skip")}</button>}
      </Footer>
    </div>
  );
}

export const Footer = ({ children }: { children: ReactNode }) => <div className="stepfoot">{children}</div>;

/** After a wrong answer: what exactly to look at again. It never gives the answer away. Not used in the check at the end, which shows what the learner can do alone. */
function Help({ ex, last }: { ex: Exercise; last: Ans | null }) {
  const t = useL();
  const audio = useAudio();
  const words = useWords();
  const lines: ReactNode[] = [];
  let mine: string[] = [];
  if (ex.interaction === "spell" || (ex.interaction === "build" && ex.answer_word)) {
    const g = words.graphemes(ex.answer_word ?? "");
    const n = g && spellingNote(ex.interaction === "spell" ? (last as string) : (toEngine(ex, last!) as string[]).join(""), g.map((x) => x.g));
    if (n) lines.push(t((n.kind === "sound" ? `note.${n.index === 0 ? "first" : n.index === n.count - 1 ? "last" : "middle"}` : `note.${n.kind}`) as LKey));
  } else if (isWordy(ex)) {
    const s = ex.interaction === "write_sentence" ? ex.answer_key![0] : ex.answer_key!.join(" ");
    const n = sentenceNote(ex.interaction === "write_sentence" ? (last as string) : (toEngine(ex, last!) as string[]).join(" "), s);
    if (n?.kind === "word_count") lines.push(`${t("note.word_count")} ${n.expected}.`);
    if (n?.kind === "word") lines.push(`${t("note.word")} ${n.index + 1}.`);
    if (n?.kind === "end_mark") lines.push(t("note.end_mark"));
  } else if (typeof last === "string" && ex.options) {
    const text = ex.options.find((o) => o.id === last)?.text ?? "";
    mine = [...(ex.target?.kind === "grapheme" && ex.interaction === "pick_sound" ? [] : [`aud-wd-${text.toLowerCase()}`]), ...(ex.interaction === "pick_sound" || ex.audio!.stimulus[0]?.startsWith("aud-ln-") ? [`aud-ln-${text}`] : [`aud-ph-${text}`])].filter(audio.has).slice(0, 1);
    if (ex.interaction !== "tap_spot" && ex.interaction !== "pick_sound" && !ex.option_images) lines.push(<>{t("yourChoice")}: <Print>{text}</Print></>);
  }
  return (
    <div className="no">
      <strong>{t("wrong")}</strong>
      {lines.map((l, i) => <p key={i}>{l}</p>)}
      {mine.length > 0 && <Speaker ids={mine} label={t("listenChoice")} />}
      {ex.hint && <p>{t("hint")}: <span lang={CONTENT_LANG}>{ex.hint}</span><Gloss vi={ex.hint_vi} /></p>}
    </div>
  );
}
