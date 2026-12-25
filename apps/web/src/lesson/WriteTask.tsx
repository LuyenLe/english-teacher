// Handwriting. The app never marks it right or wrong: the learner compares with a model, then checks a short list with an adult.
import { useRef, useState } from "react";
import type { Exercise } from "../../../../packages/content-schema/src/schemas";
import { submitAnswer } from "../../../../packages/exercise-engine/src";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { useAudio } from "../media/audio";
import { store } from "../progress/singleton";
import { useL } from "./context";
import { BASIC, LetterPractice, Pad, StrokeModel, useShape } from "./Pen";
import { Print, Speaker } from "./Print";
import { AdultReads, SayBar } from "./Say";
import { Footer } from "./Activity";
import type { LKey } from "./strings";

type Snap = () => string | null;

function Stroke({ id }: { id: string }) {
  const t = useL();
  const shape = useShape(id)!;
  const name = t(`stroke.${id}` as LKey);
  return <section className="practice" aria-label={name}><div className="model"><StrokeModel shape={shape} name={name} /></div><Pad units={520} label={name} guides={[2, 1, 1, 0, 0].map((strength) => ({ shape, strength: strength as 0 | 1 | 2 }))} /></section>;
}

function Capital({ letters }: { letters: string[] }) {
  return <div className="capitals">{letters.map((l) => <CapitalOne key={l} l={l} />)}</div>;
}
function CapitalOne({ l }: { l: string }) {
  const s = useShape(l);
  return s ? <StrokeModel shape={s} name={l} /> : null;
}

export function WriteTask({ ex, onDone, onNext }: { ex: Exercise; onDone: () => void; onNext: () => void }) {
  const t = useL();
  const { locale } = useI18n();
  const audio = useAudio();
  const mode = ex.write_mode!;
  const dictation = ex.dictation ?? [];
  const [at, setAt] = useState(0); // which dictated word, letter or stroke is on screen
  const [compare, setCompare] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [saved, setSaved] = useState<"no" | "saving" | "yes" | "fail">("no");
  const [pictures, setPictures] = useState<(string | null)[]>([]);
  const snap = useRef<Snap | null>(null);
  const parts: readonly string[] = mode === "strokes" ? Object.keys(BASIC) : mode === "letters" ? ex.letters! : dictation.length ? dictation.map((d) => d.text) : [""];
  const lastPart = at >= parts.length - 1;

  const nextPart = () => {
    const pics = [...pictures];
    pics[at] = snap.current?.() ?? null;
    setPictures(pics);
    if (lastPart) return setCompare(true);
    setAt(at + 1);
    if (dictation[at + 1]) audio.play([dictation[at + 1].audio]);
  };
  const save = async () => {
    setSaved("saving");
    try {
      await submitAnswer(ex, { checked }, { repo: store.attempts });
      setSaved("yes");
      onDone();
    } catch {
      setSaved("fail");
    }
  };

  return (
    <div className={`activity do-${mode}`}>
      <SayBar say={ex.say!} then={dictation[0] ? [dictation[0].audio] : []} />
      {!compare ? (
        <div className="work">
          {parts.length > 1 && <p className="gloss" aria-live="polite">{mode === "dictate_words" ? `${t("word")} ` : ""}{at + 1} / {parts.length}</p>}
          {dictation[at] && <><Speaker big key={`s${at}`} ids={[dictation[at].audio]} label={t("listen")} /><AdultReads key={`a${at}`} ids={[dictation[at].audio]} /></>}
          {mode === "strokes" && <Stroke key={at} id={parts[at]} />}
          {mode === "letters" && <LetterPractice key={at} letter={parts[at]} />}
          {mode === "direction" && (
            <div className="direction">
              <div className="lines" lang={CONTENT_LANG}>{ex.layout!.map((l, i) => <p key={i} className="print">{l.join(" ")}</p>)}</div>
              <Pad units={420} height={190} label={ex.say!.text} padRef={(s) => (snap.current = s)} />
            </div>
          )}
          {ex.capital_models && <Capital letters={ex.capital_models} />}
          {ex.word_bank && <section className="wordbank" aria-label={t("bank")}><p className="gloss">{t("bank")}</p><div>{ex.word_bank.map((w) => <Print key={w} className="chip">{w}</Print>)}</div></section>}
          {(mode === "dictate_words" || mode === "dictate_sentence" || mode === "own_sentence") && <Pad key={`p${at}`} units={mode === "dictate_words" ? 420 : 900} label={ex.say!.text} padRef={(s) => (snap.current = s)} />}
          <p className="gloss">{t("paper")}</p>
        </div>
      ) : (
        <div className="work">
          {(dictation.length > 0 || mode === "own_sentence") && (
            <table className="compare">
              <caption>{t("compare")}</caption>
              <thead><tr><th scope="col">{t("yours")}</th><th scope="col">{t(mode === "own_sentence" ? "example" : "model")}</th></tr></thead>
              <tbody>{(dictation.length ? dictation.map((d) => d.text) : ex.model_responses!.slice(0, 1)).map((x, i) => <tr key={i}><td>{pictures[i] ? <img src={pictures[i]!} alt={t("yours")} /> : "–"}</td><td><Print className={dictation.length > 1 ? "word" : "line"}>{x}</Print></td></tr>)}</tbody>
            </table>
          )}
          <fieldset className="checklist" disabled={saved === "yes"}>
            <legend>{t("checklist")}</legend>
            {ex.rubric!.checklist.map((c) => (
              <label key={c.id}><input type="checkbox" checked={checked.includes(c.id)} onChange={(e) => setChecked(e.target.checked ? [...checked, c.id] : checked.filter((x) => x !== c.id))} /> <span>{c.text[locale]}</span></label>
            ))}
          </fieldset>
        </div>
      )}
      <Footer>
        <div className="feedback" aria-live="polite">{saved === "yes" && <p className="ok"><strong>{t("done")}</strong></p>}{saved === "fail" && <p role="alert">{t("saveError")}</p>}</div>
        {!compare ? <button key={`part${at}`} type="button" className="primary" onClick={nextPart}>{t(lastPart ? "done" : "next")}</button> : saved === "yes" ? <button key="next" type="button" className="primary" onClick={onNext}>{t("next")}</button> : <button key="save" type="button" className="primary" disabled={saved === "saving"} onClick={save}>{t("finishWriting")}</button>}
        {(!compare || saved === "fail") && <button type="button" className="ghostbtn" onClick={onNext}>{t("skip")}</button>}
      </Footer>
    </div>
  );
}
