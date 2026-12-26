// The lesson as the learner meets it: one step on screen, the parts of the lesson above, one clear way forward.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ContentBundle, Lesson } from "../../../../packages/content-schema/src/schemas";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { NotSaved } from "../progress/ProgressPages";
import { useAudio } from "../media/audio";
import { source } from "../content/source";
import { href } from "../router";
import { Activity, Footer, type Outcome } from "./Activity";
import { BundleCtx, useL } from "./context";
import { Print } from "./Print";
import { AdultNote, BrokenSound, SayBar } from "./Say";
import { BlockView, type ViewMeta } from "./Views";
import { rhythm } from "../learn/rhythm";
import { lessonSteps, phaseRuns } from "./steps";
import type { LKey } from "./strings";

/** Where the learner stopped. A convenience only: losing it loses no progress. */
const place = {
  key: (l: Lesson) => `et-place:${source.dbName ?? "main"}:${l.lesson_id}:${l.content_version}`,
  read(l: Lesson): { at: number; max: number } {
    try {
      const v = JSON.parse(localStorage.getItem(this.key(l)) ?? "null");
      return Number.isInteger(v?.at) && Number.isInteger(v?.max) ? v : { at: 0, max: 0 };
    } catch {
      return { at: 0, max: 0 };
    }
  },
  write(l: Lesson, v: { at: number; max: number }) {
    try {
      localStorage.setItem(this.key(l), JSON.stringify(v));
    } catch {
      /* private mode: start from the beginning next time */
    }
  },
};
export const lessonPlace = (l: Lesson) => place.read(l);

const ICON: Record<string, string> = {
  teach: "M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM22 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z", review: "M4 12a8 8 0 1 0 3-6.200M4 4v5h5", guided: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 12a2.500 2.500 0 1 0 0-5M3 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 5 2 5 5",
  independent: "M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 21c0-4 3-7 7-7s7 3 7 7", reading: "M4 6h16M4 11h16M4 16h10", writing: "M4 20l1-5L16 4l4 4L9 19z", check: "M4 12l5 6L20 5",
};

interface FlowProps { b: ContentBundle; lesson: Lesson; completed: boolean; onComplete: () => Promise<void>; next?: Lesson; /** Opens this one exercise and returns to the review page after it. */ only?: string }
export function LessonFlow(p: FlowProps) {
  return <BundleCtx.Provider value={p.b}><Flow {...p} /></BundleCtx.Provider>;
}

function Flow({ b, lesson, completed, onComplete, next, only }: FlowProps) {
  const t = useL();
  const { locale } = useI18n();
  const audio = useAudio();
  const steps = useMemo(() => lessonSteps(b, lesson), [b, lesson]);
  const runs = useMemo(() => phaseRuns(steps), [steps]);
  const [saved] = useState(() => { const p = place.read(lesson); return { at: Math.min(p.at, steps.length - 1), max: Math.min(p.max, steps.length - 1) }; });
  const alone = only ? steps.findIndex((s) => s.exercise?.exercise_id === only) : -1;
  const [open, setOpen] = useState(alone >= 0);
  const [at, setAt] = useState(Math.max(alone, 0));
  const [max, setMax] = useState(saved.max);
  const [round, setRound] = useState<Record<string, number>>({});
  const [missed, setMissed] = useState<string[]>([]);
  const answered = useRef(new Set<string>()); // finished in this visit, so that leaving a step without an answer can be told apart
  const [fail, setFail] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const since = useRef(Date.now()); // when this sitting began; a rest is offered after a while, never forced
  const [rest, setRest] = useState<number | null>(null);
  const retry = useRef(false); // opened from the last screen to try one step again: return there after it

  useEffect(() => {
    if (!open) return;
    if (alone < 0) place.write(lesson, { at, max: Math.max(max, at) });
    if (moved.current) box.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true });
    window.scrollTo?.(0, 0);
  }, [at, open, lesson, max, alone]);

  const { warm } = audio;
  const firstSound = (steps[at]?.block.metadata as unknown as ViewMeta | undefined)?.say?.audio ?? steps[at]?.exercise?.say?.audio;
  useEffect(() => { if (!open && firstSound) warm(firstSound); }, [open, firstSound, warm]);

  const go = (n: number, fromEnd = false) => {
    if (n < 0 || n >= steps.length) return;
    retry.current = fromEnd;
    audio.stop();
    moved.current = true;
    setRound((r) => ({ ...r, [steps[n].id]: (r[steps[n].id] ?? 0) + 1 }));
    setAt(n);
    setMax((m) => Math.max(m, n));
  };
  /** Forward. When the learner has been at it for a while, a rest is offered between two steps, best where one part ends. */
  const forward = (n: number) => {
    const minutes = (Date.now() - since.current) / 60000;
    const due = rhythm().minutes;
    if (n < steps.length - 1 && steps[n] && (minutes >= due + 3 || (minutes >= due && steps[n].phase !== steps[at].phase))) {
      audio.stop();
      setRest(n);
    } else go(n);
  };
  const begin = (n: number) => { since.current = Date.now(); setOpen(true); go(n); };
  const title = (locale === "vi" && lesson.title_vi) || lesson.title;

  if (!open)
    return (
      <section className="cover" data-testid="lesson-cover">
        <p className="kicker">{b.stages.find((s) => s.stage_id === lesson.stage_id)?.title} · {t("step")} 1–{steps.length}</p>
        <h1 lang={title === lesson.title ? CONTENT_LANG : locale}>{title}</h1>
        {title !== lesson.title && <p className="gloss" lang={CONTENT_LANG}>{lesson.title}</p>}
        {(lesson.new_graphemes?.length || lesson.new_tricky_words?.length) ? <p className="newthings" aria-label={t("learned")}>{[...new Set(lesson.new_graphemes)].map((g) => <Print key={g} className="chip">{g}</Print>)}{lesson.new_tricky_words?.map((w) => <Print key={w} className="chip hearted">{w}</Print>)}</p> : null}
        <ol className="phaselist">{runs.map((r, i) => <li key={i} className={r.phase}><PhaseIcon p={r.phase} />{t(`phase.${r.phase}` as LKey)}</li>)}</ol>
        {completed && <p role="status" data-testid="lesson-completed" className="ok">{t("completed")}</p>}
        <NotSaved />
        <div className="row">
          {saved.at > 0 && saved.at < steps.length - 1 ? (
            <><button type="button" className="primary" onClick={() => begin(saved.at)}>{t("resume")} {saved.at + 1}</button><button type="button" className="ghostbtn" onClick={() => begin(0)}>{t("restart")}</button></>
          ) : (
            <button type="button" className="primary" onClick={() => begin(0)}>{t(completed ? "restart" : "start")}</button>
          )}
        </div>
        <details className="goals"><summary>{t("adult")}</summary><ul>{(locale === "vi" && lesson.objectives_vi ? lesson.objectives_vi : lesson.objectives).map((o) => <li key={o}>{o}</li>)}</ul></details>
      </section>
    );

  if (rest !== null)
    return (
      <section className="cover restcard" data-testid="rest">
        <h1 lang={locale}>{t("breakTitle")}</h1>
        <p>{t("breakBody")}</p>
        <div className="row">
          <button type="button" className="primary" autoFocus onClick={() => { place.write(lesson, { at: rest, max: Math.max(max, rest) }); window.location.hash = href.home().slice(1); }}>{t("breakStop")}</button>
          <button type="button" className="ghostbtn" onClick={() => { since.current = Date.now(); setRest(null); go(rest); }}>{t("breakGo")}</button>
        </div>
      </section>
    );

  const s = steps[at];
  const m = s.block.metadata as unknown as ViewMeta;
  const run = runs.findIndex((r) => at >= r.from && at <= r.to);
  const end = at === steps.length - 1;
  const again = (id: string) => setMissed((x) => [...new Set([...x, id])]);
  const done = (id: string, o: Outcome) => {
    answered.current.add(id);
    if (o === "shown") again(id);
    else setMissed((x) => x.filter((y) => y !== id));
  };
  const leave = (id: string) => {
    if (!answered.current.has(id)) again(id); // skipped: offered once more on the last screen
    if (alone >= 0) window.location.hash = href.review().slice(1);
    else { if (retry.current) go(steps.length - 1); else forward(at + 1); }
  };

  return (
    <div className={`flow ph-${s.phase}`} ref={box}>
      <div className="flowbar">
        <button type="button" className="ghostbtn close" aria-label={t("close")} onClick={() => { audio.stop(); setOpen(false); window.location.hash = (alone >= 0 ? href.review() : href.stage(lesson.stage_id)).slice(1); }}><span aria-hidden="true">✕</span><span className="wide"> {t("close")}</span></button>
        {alone >= 0 ? <strong className="alone">{title}</strong> : <ol className="tracker" aria-label={t("phases")}>
          {runs.map((r, i) => {
            const share = at > r.to ? 1 : at < r.from ? 0 : (at - r.from + 1) / (r.to - r.from + 1);
            return (
              <li key={i} className={`${r.phase}${i === run ? " now" : ""}`}>
                <button type="button" disabled={r.from > max} aria-current={i === run ? "step" : undefined} aria-label={t(`phase.${r.phase}` as LKey)} onClick={() => go(r.from)}>
                  <PhaseIcon p={r.phase} /><span>{t(`phase.${r.phase}` as LKey)}</span><i><b style={{ width: `${share * 100}%` }} /></i>
                </button>
              </li>
            );
          })}
        </ol>}
        <button type="button" className="ghostbtn sound" aria-label={t(audio.auto ? "autoOn" : "autoOff")} onClick={() => { if (audio.auto) audio.stop(); audio.setAuto(!audio.auto); }}><span aria-hidden="true">{audio.auto ? "🔊" : "🔇"}</span><span className="wide"> {t(audio.auto ? "autoOn" : "autoOff")}</span></button>
      </div>
      <p className="sr-only" aria-live="polite" data-testid="step-count">{t(`phase.${s.phase}` as LKey)}. {t("step")} {at + 1} {t("of")} {steps.length}</p>
      <BrokenSound />
      <div className="step" data-step={s.id} key={`${s.id}/${round[s.id] ?? 0}`}>
        {s.exercise ? (
          <Activity ex={s.exercise} round={round[s.id] ?? 0} onDone={(o) => done(s.exercise!.exercise_id, o)} onNext={() => leave(s.exercise!.exercise_id)} />
        ) : end ? (
          <>
            <SayBar say={m.say} />
            <div className="finish">
              <p className="newthings">{[...new Set(lesson.new_graphemes ?? [])].map((g) => <Print key={g} className="chip">{g}</Print>)}{lesson.new_tricky_words?.map((w) => <Print key={w} className="chip hearted">{w}</Print>)}</p>
              {missed.length > 0 && <div><p>{t("redo")}:</p><p className="row">{missed.map((id) => { const n = steps.findIndex((x) => x.exercise?.exercise_id === id); return <button type="button" key={id} className="secondary" onClick={() => go(n, true)}>{t("step")} {n + 1}</button>; })}</p></div>}
              {completed ? (
                <p role="status" data-testid="lesson-completed" className="ok"><strong>{t("completed")}</strong></p>
              ) : (
                <button type="button" className="primary" onClick={() => { setFail(false); onComplete().catch(() => setFail(true)); }}>{t("complete")}</button>
              )}
              {fail && <p role="alert">{t("saveFail")}</p>}
              {completed && next?.stage_id !== lesson.stage_id && <p>{t("stageEnd")}</p>}
              {completed && <p className="row">{next && <a className="primary" href={href.lesson(next.lesson_id)}>{next.stage_id === lesson.stage_id ? t("nextLesson") : <>{t("nextStage")}&nbsp;<span lang={CONTENT_LANG}>{b.stages.find((s) => s.stage_id === next.stage_id)?.title}</span></>}</a>}<a className="secondary" href={href.stage(lesson.stage_id)}>{t("toStage")}</a></p>}
            </div>
            <Footer><span className="feedback" /><button type="button" className="ghostbtn" onClick={() => go(at - 1)}>{t("back")}</button></Footer>
          </>
        ) : (
          <>
            <div className="teachbody"><BlockView k={s.block} /></div>
            <AdultNote note={m.adult} />
            <Footer><span className="feedback" /><button type="button" className="primary" onClick={() => forward(at + 1)}>{t("next")}</button>{at > 0 && <button type="button" className="ghostbtn" onClick={() => go(at - 1)}>{t("back")}</button>}</Footer>
          </>
        )}
      </div>
    </div>
  );
}

export const PhaseIcon = ({ p }: { p: string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[p]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
