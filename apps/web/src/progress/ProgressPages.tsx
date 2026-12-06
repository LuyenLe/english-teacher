import { useEffect, useState } from "react";
import type { Attempt, LearnerProgress } from "../../../../packages/content-schema/src/schemas";
import { exportFileName, exportProgress, toReviewRows } from "../../../../packages/progress/src";
import { useI18n } from "../i18n/I18nContext";
import { href } from "../router";
import { pgStrings } from "./strings";
import { store } from "./singleton";

export function LocalOnlyNotice() {
  const { locale } = useI18n();
  const s = pgStrings[locale];
  // `persistent` can flip to false after the IndexedDB open attempt fails (TU-06 minor 1), so re-read once it settles.
  const [persistent, setPersistent] = useState(store.persistent);
  useEffect(() => {
    let live = true;
    store.ready.then(() => live && setPersistent(store.persistent));
    return () => {
      live = false;
    };
  }, []);
  return (
    <p className="muted">
      {s.localOnly}
      {!persistent && <> {s.notPersistent}</>}
    </p>
  );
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

export function ReviewPage({ knownExercises }: { knownExercises: Set<string> }) {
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
  const list = rows ? toReviewRows(rows) : [];
  return (
    <>
      <h1>{s.reviewHeading}</h1>
      <p>{s.reviewIntro}</p>
      <LocalOnlyNotice />
      {failed && <p role="alert">{s.readFail}</p>}
      {skipped > 0 && <p role="status">{s.skipped} {skipped}</p>}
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
      <ExportProgress />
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
