// A few old exercises, mixed, once a day. Nothing is lost by leaving it out.
import { useEffect, useRef, useState } from "react";
import type { ContentBundle, Exercise } from "../../../../packages/content-schema/src/schemas";
import { useFacts } from "../home/progress";
import { useH } from "../home/Pages";
import { Activity } from "../lesson/Activity";
import { BundleCtx } from "../lesson/context";
import { BrokenSound } from "../lesson/Say";
import { useAudio } from "../media/audio";
import { href } from "../router";
import { AGES, markReviewed, readAge, reviewedToday, rhythm, saveAge, todaysReview, wordsRead, type Age } from "./rhythm";

export function DailyReview({ b }: { b: ContentBundle }) {
  const { h } = useH();
  const f = useFacts();
  const [list, setList] = useState<Exercise[] | null>(null);
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  // Chosen once: answering must not reshuffle what is still to come.
  useEffect(() => { if (f && !list) setList(todaysReview(b, f, rhythm().review)); }, [b, f, list]);
  const end = !!list && at >= list.length;
  useEffect(() => { if (end && list!.length) markReviewed(); }, [end, list]);
  useEffect(() => { if (at > 0) box.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true }); window.scrollTo?.(0, 0); }, [at]);
  if (!list) return <p role="status">…</p>;
  if (end)
    return (
      <div className="finish today-end" ref={box}>
        <h1 tabIndex={-1} data-step-heading>{h(list.length ? "todayDone" : "todayNone")}</h1>
        {list.length > 0 && <p>{h("todayDoneBody")}</p>}
        <p className="row"><a className="primary" href={href.home()}>{h("toHome")}</a></p>
      </div>
    );
  return (
    <BundleCtx.Provider value={b}>
      <div className="flow ph-review" ref={box}>
        <div className="flowbar"><a className="ghostbtn close" href={href.home()} aria-label={h("toHome")}><span aria-hidden="true">✕</span></a><strong className="alone">{h("today")} · {at + 1}/{list.length}</strong></div>
        <BrokenSound />
        <div className="step" key={list[at].exercise_id}><Activity ex={list[at]} round={1} onDone={() => {}} onNext={() => setAt(at + 1)} /></div>
      </div>
    </BundleCtx.Provider>
  );
}

/** On the first page: the review of the day, once at least one lesson is finished. */
export function TodayCard({ b }: { b: ContentBundle }) {
  const { h } = useH();
  const f = useFacts();
  const n = f ? todaysReview(b, f, rhythm().review).length : 0;
  if (!n) return null;
  const done = reviewedToday();
  return (
    <section className="todaycard" aria-labelledby="today">
      <h2 id="today">{h("today")}</h2>
      <p>{h(done ? "todayDone" : "todayLead")}</p>
      <a className="secondary" href={href.today()}>{done ? h("todayAgain") : `${h("todayStart")} (${n} ${h("todayCount")})`}</a>
    </section>
  );
}

/** Words the learner can already read: something to be proud of that is true, instead of points. */
export function WordShelf({ b }: { b: ContentBundle }) {
  const { h } = useH();
  const f = useFacts();
  const audio = useAudio();
  const words = f ? wordsRead(b, f.rows) : [];
  if (!words.length) return null;
  const chip = (w: string) => <li key={w}><button type="button" className={`print shelfword${audio.playing === `aud-wd-${w}` ? " on" : ""}`} lang="en" onClick={() => audio.has(`aud-wd-${w}`) && audio.play([`aud-wd-${w}`])}>{w}</button></li>;
  return (
    <section className="shelf" aria-labelledby="shelf">
      <h2 id="shelf">{h("shelf")}: {words.length}</h2>
      <p className="muted">{h("shelfLead")}</p>
      <ul>{words.slice(0, 18).map(chip)}</ul>
      {words.length > 18 && <details><summary>{h("shelfAll")}</summary><ul>{words.slice(18).map(chip)}</ul></details>}
    </section>
  );
}

/** Chosen by the adult, on this device only. It changes when a rest is offered and how long the review is, never what is taught. */
export function AgeChoice() {
  const { h } = useH();
  const [age, setAge] = useState<Age | null>(readAge);
  const pick = (a: Age | null) => { saveAge(a); setAge(a); };
  return (
    <section className="agechoice" aria-labelledby="age">
      <h2 id="age">{h("age")}</h2>
      <p className="muted">{h("ageLead")}</p>
      <div className="tabs" role="group" aria-labelledby="age">{AGES.map((a) => <button type="button" key={a} aria-pressed={a === age} onClick={() => pick(a === age ? null : a)}>{a}</button>)}</div>
    </section>
  );
}
