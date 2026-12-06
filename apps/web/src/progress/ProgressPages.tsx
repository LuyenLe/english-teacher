import { useEffect, useState } from "react";
import type { Attempt, LearnerProgress } from "../../../../packages/content-schema/src/schemas";
import { toReviewRows } from "../../../../packages/progress/src";
import { useI18n } from "../i18n/I18nContext";
import { href } from "../router";
import { pgStrings } from "./strings";
import { store } from "./singleton";

export function LocalOnlyNotice() {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  return (
    <p className="muted">
      {s.localOnly}
      {!store.persistent && <> {s.notPersistent}</>}
    </p>
  );
}

export function ReviewPage({ knownExercises }: { knownExercises: Set<string> }) {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  const [rows, setRows] = useState<Attempt[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    store.attempts.listByLearner(store.service.learnerId).then((r) => live && setRows(r), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  const list = rows ? toReviewRows(rows) : [];
  return (
    <>
      <h1>{s.reviewHeading}</h1>
      <p>{s.reviewIntro}</p>
      <LocalOnlyNotice />
      {failed && <p role="alert">{s.readFail}</p>}
      {!failed && rows === null && <p role="status">{s.loading}</p>}
      {rows !== null && list.length === 0 && <p role="status">{s.reviewEmpty}</p>}
      {list.length > 0 && (
        <table>
          <caption className="sr-only">{s.reviewHeading}</caption>
          <thead>
            <tr>
              <th scope="col">{s.colExercise}</th>
              <th scope="col">{s.colTime}</th>
              <th scope="col">{s.colResult}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.attempt_id}>
                <td>{knownExercises.has(r.exercise_id) ? <a href={href.exercise(r.exercise_id)}>{r.exercise_id}</a> : r.exercise_id}</td>
                <td>
                  <time dateTime={r.created_at}>{r.created_at}</time>
                </td>
                <td>{s[r.result]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

/** Resume link on the home page: the lesson with the latest recorded activity. */
export function ContinueLearning({ title }: { title: (lessonId: string) => string | null }) {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  const [last, setLast] = useState<LearnerProgress | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    store.service.lastActiveLesson().then((r) => live && setLast(r), () => live && setLast(null));
    return () => {
      live = false;
    };
  }, []);
  if (last === undefined) return null;
  const name = last ? title(last.lesson_id) : null;
  return (
    <section aria-labelledby="cont">
      <h2 id="cont">{s.continue}</h2>
      {last && name ? (
        <p>
          <a href={href.lesson(last.lesson_id)}>{name}</a> ({s.attemptsCount}: {last.attempts}; {s.mastery})
        </p>
      ) : (
        <p role="status">{s.continueNone}</p>
      )}
      <LocalOnlyNotice />
    </section>
  );
}
