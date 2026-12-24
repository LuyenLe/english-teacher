import { useEffect, useState } from "react";
import type { Attempt, ContentBundle } from "../../../../packages/content-schema/src/schemas";
import { exportFileName, exportProgress, toReviewRows } from "../../../../packages/progress/src";
import { useI18n } from "../i18n/I18nContext";
import { href } from "../router";
import { isTeachingLesson } from "../lesson/steps";
import { practised, ReviewLessons } from "./ReviewLessons";
import { pgStrings } from "./strings";
import { store } from "./singleton";

function usePersistent() {
  // `persistent` can flip to false after the IndexedDB open attempt fails (TU-06 minor 1), so re-read once it settles.
  const [persistent, setPersistent] = useState(store.persistent);
  useEffect(() => {
    let live = true;
    store.ready.then(() => live && setPersistent(store.persistent));
    return () => {
      live = false;
    };
  }, []);
  return persistent;
}

/** `warned`: the page already carries the warning at its top. */
export function LocalOnlyNotice({ warned }: { warned?: boolean }) {
  const { locale } = useI18n();
  return usePersistent() ? <p className="muted">{pgStrings[locale].localOnly}</p> : warned ? null : <NotSaved />;
}

/** Said where a lesson starts, not only on the review page: nobody should finish a lesson and then learn that it was not kept. */
export function NotSaved() {
  const { locale } = useI18n();
  return usePersistent() ? null : <p className="notsaved" role="status">{pgStrings[locale].notPersistent}</p>;
}

/** Learner-initiated JSON export (CEO decision 5). Runs only on button press; builds a Blob and downloads it locally. */
export function ExportProgress() {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  const [msg, setMsg] = useState<"done" | "fail" | null>(null);
  const run = async () => {
    setMsg(null);
    try {
      await store.ready;
      const now = new Date();
      const data = await exportProgress(store.service, store.attempts, now);
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = exportFileName(now);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setMsg("done");
    } catch {
      setMsg("fail");
    }
  };
  return (
    <section aria-labelledby="exp-h">
      <h2 id="exp-h">{s.exportButton}</h2>
      <p id="exp-help">{s.exportHelp}</p>
      <button type="button" aria-describedby="exp-help" onClick={run}>
        {s.exportButton}
      </button>
      <div aria-live="polite">
        {msg === "done" && <p role="status">{s.exportDone}</p>}
        {msg === "fail" && <p role="alert">{s.exportFail}</p>}
      </div>
    </section>
  );
}

export function ReviewPage({ b, knownExercises }: { b: ContentBundle; knownExercises: Set<string> }) {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  const [rows, setRows] = useState<Attempt[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [skipped, setSkipped] = useState(0);
  useEffect(() => {
    let live = true;
    store.attempts.listByLearner(store.service.learnerId).then(
      (r) => {
        if (!live) return;
        setSkipped(store.skippedRecords());
        setRows(r);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);
  const teaching = b.lessons.some(isTeachingLesson);
  const lessons = rows ? practised(b, rows) : [];
  const shown = new Set(b.exercises.filter((e) => b.lessons.some((l) => l.lesson_id === e.lesson_id && isTeachingLesson(l))).map((e) => e.exercise_id));
  const list = rows ? toReviewRows(rows.filter((r) => !shown.has(r.exercise_id))) : [];
  return (
    <>
      <h1>{teaching ? s.reviewTitle : s.reviewHeading}</h1>
      <p>{teaching ? s.reviewLead : s.reviewIntro}</p>
      {!teaching && <LocalOnlyNotice />}
      {failed && <p role="alert">{s.readFail}</p>}
      {skipped > 0 && <p role="status">{s.skipped} {skipped}</p>}
      {!failed && rows === null && <p role="status">{s.loading}</p>}
      {rows !== null && list.length === 0 && lessons.length === 0 && (teaching ? <p role="status">{s.reviewNone} <a href={href.home()}>{s.toLessons}</a></p> : <p role="status">{s.reviewEmpty}</p>)}
      <ReviewLessons b={b} list={lessons} />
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
      {teaching && <LocalOnlyNotice />}
      <ExportProgress />
    </>
  );
}
