// What the learner has done, lesson by lesson, in the order of the lesson. Facts only: when, how often, how the last try went.
// No score, no ranking and no advice on what to study: no rule for that has been approved.
import type { Attempt, ContentBundle, Exercise, Lesson } from "../../../../packages/content-schema/src/schemas";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { isTeachingLesson, lessonSteps } from "../lesson/steps";
import { mediaUrl } from "../media/audio";
import { findStage, isLearnable, lessonsOfStage } from "../pathway/model";
import { href } from "../router";
import { pgStrings, type PgKey } from "./strings";

export interface PractisedItem { ex: Exercise; step: number; times: number; last: Attempt }
export interface PractisedLesson { lesson: Lesson; items: PractisedItem[]; latest: string }

/** Attempts of teaching lessons, newest lesson first, exercises in lesson order. Lessons that are not open are left out. */
export function practised(b: ContentBundle, rows: Attempt[]): PractisedLesson[] {
  const by = new Map<string, Attempt[]>();
  for (const r of rows) by.set(r.exercise_id, [...(by.get(r.exercise_id) ?? []), r]);
  const out: PractisedLesson[] = [];
  for (const lesson of b.lessons) {
    const stage = findStage(b, lesson.stage_id);
    if (!isTeachingLesson(lesson) || !isLearnable(lesson) || (stage && !isLearnable(stage))) continue;
    const items = lessonSteps(b, lesson).flatMap((s, i) => {
      const tries = s.exercise && by.get(s.exercise.exercise_id);
      if (!tries) return [];
      return [{ ex: s.exercise!, step: i + 1, times: tries.length, last: tries.reduce((x, y) => (y.created_at >= x.created_at ? y : x)) }];
    });
    if (items.length) out.push({ lesson, items, latest: items.map((x) => x.last.created_at).sort().at(-1)! });
  }
  return out.sort((x, y) => y.latest.localeCompare(x.latest));
}

/** Tells one exercise from the next at a glance. Shows only what the exercise itself shows before the answer: never a word that must be heard or spelled. */
function Glimpse({ b, ex, step }: { b: ContentBundle; ex: Exercise; step: string }) {
  if (ex.target?.kind === "picture") {
    const url = mediaUrl(b, `img-obj-${ex.target.text}`, "image");
    if (url) return <span className="glimpse"><img src={url} alt="" width={48} height={48} /></span>;
  }
  const own = ex.target && ex.target.kind !== "picture" && ex.target.text.length < 6 ? [ex.target.text] : [];
  const choices = !ex.option_images && ["pick", "pick_many"].includes(ex.interaction ?? "") ? (ex.options ?? []).map((o) => o.text) : [];
  const show = own.length ? own : choices.join(" ").length <= 12 ? choices : [];
  return <span className={`glimpse${show.length ? " print" : " gloss"}`} lang={show.length ? CONTENT_LANG : undefined} aria-hidden="true">{show.length ? show.join(" ") : step}</span>;
}

const resultKey = (a: Attempt): PgKey => (a.is_correct === true ? "lastRight" : a.is_correct === false ? "lastWrong" : "lastWritten");

export function ReviewLessons({ b, list }: { b: ContentBundle; list: PractisedLesson[] }) {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  const when = (iso: string) => new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  return (
    <div className="practised">
      {list.map(({ lesson, items, latest }, n) => {
        const vi = locale === "vi" ? lesson.title_vi : undefined;
        const stage = findStage(b, lesson.stage_id);
        return (
          <details key={lesson.lesson_id} open={n === 0}>
            <summary>
              <strong lang={vi ? "vi" : CONTENT_LANG}>{vi ?? lesson.title}</strong>
              <span className="muted"><span lang={CONTENT_LANG}>{stage?.title}</span> · {s.lessonNo} {lessonsOfStage(b, lesson.stage_id).indexOf(lesson) + 1} · {items.length} {s.exercisesDone} · <time dateTime={latest}>{when(latest)}</time></span>
            </summary>
            <ol>
              {items.map(({ ex, step, times, last }) => (
                <li key={ex.exercise_id}>
                  <a href={href.redo(lesson.lesson_id, ex.exercise_id)}>
                    <Glimpse b={b} ex={ex} step={`${s.step} ${step}`} />
                    <span className="what"><span lang={CONTENT_LANG}>{ex.say?.text}</span>{locale === "vi" && ex.say && <span className="gloss">{ex.say.vi}</span>}</span>
                    <span className={`res ${resultKey(last)}`}>{s[resultKey(last)]}{times > 1 && <span className="gloss">{times} {s.times}</span>}</span>
                  </a>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
