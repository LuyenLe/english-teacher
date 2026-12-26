import type { ContentBundle, Lesson, Stage } from "../../../../packages/content-schema/src/schemas";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { AgeChoice, TodayCard, WordShelf } from "../learn/DailyReview";
import { lessonPlace } from "../lesson/LessonFlow";
import { isTeachingLesson } from "../lesson/steps";
import { findStage, isLearnable, lessonsOfStage, orderedStages } from "../pathway/model";
import { LocalOnlyNotice, NotSaved } from "../progress/ProgressPages";
import { href } from "../router";
import { homeStrings, type HKey } from "./strings";
import { lessonState, nextLesson, openLessons, skillCounts, stageState, useFacts, type Skill } from "./progress";

export function useH() {
  const { locale } = useI18n();
  return { h: (k: HKey) => homeStrings[locale][k], pick: (vi: string | undefined, en: string) => (locale === "vi" && vi ? { text: vi, lang: "vi" } : { text: en, lang: CONTENT_LANG }) };
}
/** Letters and words that are new in a lesson: the shortest honest description of it for a learner. */
export const NewThings = ({ l }: { l: Lesson }) => {
  const g = [...new Set(l.new_graphemes ?? [])];
  const w = l.new_tricky_words ?? [];
  if (!g.length && !w.length) return null;
  return <span className="newthings">{g.map((x) => <span key={x} className="print chip" lang={CONTENT_LANG}>{x}</span>)}{w.map((x) => <span key={x} className="print chip hearted" lang={CONTENT_LANG}>{x}</span>)}</span>;
};
/** What the learner will meet in the lesson, set on writing lines: the new letters, else the words to know by heart, else a line of its print. */
export function sampleOf(l: Lesson): string {
  const own = l.new_graphemes?.length ? [...new Set(l.new_graphemes)] : (l.new_tricky_words ?? []);
  if (own.length) return own.join("  ");
  for (const k of [...l.blocks].sort((a, b) => a.order - b.order)) {
    const { letters, layout } = k.metadata as { letters?: string[]; layout?: string[][] };
    if (letters) return letters.slice(0, 4).map((x) => x.toUpperCase() + x).join("  ");
    if (layout) return layout[0].join(" ");
  }
  return "";
}
const Bar = ({ done, all }: { done: number; all: number }) => <span className="bar2" aria-hidden="true"><b style={{ width: `${all ? (done / all) * 100 : 0}%` }} /></span>;

export function Home({ b }: { b: ContentBundle }) {
  const { t } = useI18n();
  const { h, pick } = useH();
  const f = useFacts();
  const stages = orderedStages(b);
  const next = nextLesson(b, f);
  const stage = next && findStage(b, next.stage_id);
  const started = !!next && lessonState(f, next.lesson_id) === "doing";
  const title = next && pick(next.title_vi, next.title);
  const steps = next && isTeachingLesson(next) ? next.blocks.length : 0;
  const at = next && started && steps ? lessonPlace(next).at : 0;
  const skills = skillCounts(b, f);
  const teaching = b.lessons.some(isTeachingLesson);
  return (
    <div className="home">
      <h1>{t("pathway.heading")}</h1>
      <NotSaved />
      <section className="continue" aria-labelledby="cont" aria-busy={!f}>
        <h2 id="cont">{h(next && f && f.progress.size === 0 ? "begin" : "go")}</h2>
        {/* Until the saved progress is read, no lesson is offered: the first one would be wrong for a returning learner. */}
        {!f ? <div className="hold" /> : next && stage && title ? (
          <>
            <p className="kicker"><span lang={CONTENT_LANG}>{stage.title}</span> · {h("lesson")} {lessonsOfStage(b, stage.stage_id).indexOf(next) + 1}</p>
            <p className="bigtitle" lang={title.lang}>{title.text}</p>
            {sampleOf(next) && <p className="ruledline print" lang={CONTENT_LANG} aria-hidden="true">{sampleOf(next)}</p>}
            {at > 0 && <Bar done={at + 1} all={steps} />}
            <a className="primary" href={href.lesson(next.lesson_id)} aria-label={`${h(started ? "go" : "begin")}: ${title.text}`}>{h(started ? "go" : "begin")}</a>
          </>
        ) : (
          <><p role="status">{h(f.progress.size ? "allDone" : "none")}</p>{f.progress.size > 0 && <a className="secondary" href={href.review()}>{h("redoAll")}</a>}</>
        )}
      </section>
      {teaching && <><TodayCard b={b} /><WordShelf b={b} /></>}
      {stages.length === 0 ? (
        <p role="status">{t("pathway.empty")}</p>
      ) : (
        <ol className="journey" aria-label={t("pathway.heading")}>
          {stages.map((s) => {
            const st = stageState(b, f, s, next);
            const lessons = openLessons(b, s);
            const done = lessons.filter((l) => lessonState(f, l.lesson_id) === "done").length;
            const d = pick(s.description_vi, s.description);
            return (
              <li key={s.stage_id} className={`stop ${st}`}>
                <span className="num" aria-hidden="true">{String(s.order).padStart(2, "0")}</span>
                <div>
                  <h2><a href={href.stage(s.stage_id)} lang={CONTENT_LANG}>{s.title}</a></h2>
                  <p lang={d.lang}>{d.text}</p>
                  <p className="state">
                    <strong>{h(st === "current" && !lessons.some((l) => lessonState(f, l.lesson_id) !== "new") ? "state.begin" : `state.${st}`)}</strong>
                    {lessons.length > 0 && <> · {done}/{lessons.length} {h("lessons")}</>}
                    {!!s.planned_lessons?.length && lessons.length > 0 && <> · {s.planned_lessons.length} {h("notWritten")}</>}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <section aria-labelledby="skills" className="skillsec">
        <h2 id="skills">{h("skills")}</h2>
        {teaching && (
          <dl className="skills">
            {(Object.keys(skills) as Skill[]).map((k) => (
              <div key={k} className={k}><dt>{h(k)}</dt><dd className="gloss">{h(`${k}_d` as HKey)}</dd><dd><Bar {...skills[k]} /><strong>{skills[k].done}</strong> / {skills[k].all} {h("exercises")}</dd></div>
            ))}
          </dl>
        )}
        <p className="muted">{h("counts")} {h("mastery")}</p>
        <LocalOnlyNotice warned />
      </section>
      {teaching && <AgeChoice />}
    </div>
  );
}

export function StageInfo({ b, stage }: { b: ContentBundle; stage: Stage }) {
  const { t, locale } = useI18n();
  const { h, pick } = useH();
  const f = useFacts();
  const lessons = lessonsOfStage(b, stage.stage_id);
  const next = nextLesson(b, f);
  const names = stage.prerequisites.map((p) => findStage(b, p)?.title ?? p);
  const d = pick(stage.description_vi, stage.description);
  const list = (x?: { en: string; vi: string }[]) => <ul>{x?.map((o) => <li key={o.en}>{o[locale]}</li>)}</ul>;
  return (
    <div className="stagepage">
      <header className="stagehead"><h1 lang={CONTENT_LANG}>{stage.title}</h1><p className="bigtitle" lang={d.lang}>{d.text}</p></header>
      {!isLearnable(stage) && <p role="status">{t("stage.notLearnable")}</p>}
      {!!stage.outcomes?.length && <section className="goalsec"><h2>{h("goals")}</h2>{list(stage.outcomes)}</section>}
      <section>
        <h2>{h("order")}</h2>
        {lessons.length === 0 ? (
          <p role="status">{t("stage.empty")}</p>
        ) : (
          <ol className="lessons">
            {lessons.map((l, i) => {
              const open = isLearnable(l) && isLearnable(stage);
              const st = lessonState(f, l.lesson_id);
              const title = pick(l.title_vi, l.title);
              const now = next?.lesson_id === l.lesson_id;
              return (
                <li key={l.lesson_id} className={`lesson ${open ? st : "closed"}${now ? " now" : ""}`}>
                  <span className="num" aria-hidden="true">{st === "done" ? "✓" : i + 1}</span>
                  <div>
                    <h3 lang={title.lang}>{open ? <a href={href.lesson(l.lesson_id)}>{title.text}</a> : title.text}</h3>
                    {title.text !== l.title && <p className="gloss" lang={CONTENT_LANG}>{l.title}</p>}
                    {open && <NewThings l={l} />}
                    <p className="state">{open ? <strong>{h(`lesson.${st}`)}</strong> : t("lesson.unavailable")}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      {!!stage.exit_criteria?.length && <section className="exitsec"><h2>{h("exit")}</h2>{list(stage.exit_criteria)}<p className="muted">{h("exitNote")}</p></section>}
      {!!stage.skills?.length && <section><h2>{h("skillList")}</h2><p>{stage.skills.map((x) => x[locale]).join(" · ")}</p></section>}
      {names.length > 0 && <p className="muted">{t("stage.prerequisites")}: {names.join(", ")}</p>}
      {!!stage.planned_lessons?.length && <details><summary>{h("planned")} ({stage.planned_lessons.length})</summary><ul lang={CONTENT_LANG}>{stage.planned_lessons.map((p) => <li key={p.lesson_id}>{p.title}</li>)}</ul></details>}
    </div>
  );
}
