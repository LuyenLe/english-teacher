import { useId, useState, type FormEvent } from "react";
import type { Exercise } from "../../../../packages/content-schema/src/schemas";
import { selectFeedback, submitAnswer, type AttemptRepository, type CheckOutcome } from "../../../../packages/exercise-engine/src";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG } from "../i18n/strings";
import { exStrings, type ExKey } from "./strings";

type Answer = string | string[] | Record<string, string>;

function initialAnswer(ex: Exercise): Answer {
  if (ex.type === "ordering") return [...(ex.items ?? [])]; // authored order, no shuffling (deterministic)
  if (ex.type === "matching") return {};
  if (ex.type === "multiple_select") return [];
  return "";
}

/** Renders one exercise, submits through the engine, shows engine result and Exercise.feedback only (G-07). */
export function ExercisePlayer({ exercise, repo, learnerId }: { exercise: Exercise; repo: AttemptRepository; learnerId?: string }) {
  const { locale } = useI18n();
  const s = (k: ExKey) => exStrings[locale][k];
  const uid = useId();
  const [answer, setAnswer] = useState<Answer>(() => initialAnswer(exercise));
  const [outcome, setOutcome] = useState<CheckOutcome | null>(null);
  const [saveError, setSaveError] = useState(false);

  if (exercise.type === "short_written_response") {
    return (
      <section aria-labelledby={`${uid}-t`}>
        <h2 id={`${uid}-t`} lang={CONTENT_LANG}>{exercise.prompt}</h2>
        <p role="status">{s("fr04")}</p>
      </section>
    );
  }

  const options = exercise.options ?? [];
  const hasOptions = options.length > 0;
  const multi = exercise.type === "multiple_select";
  const choiceLike = exercise.type === "single_choice" || exercise.type === "multiple_select" || exercise.type === "listen_and_select" || (exercise.type === "passage_response" && hasOptions);
  const typedLike = exercise.type === "typed_answer" || (exercise.type === "passage_response" && !hasOptions);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(false);
    try {
      const r = await submitAnswer(exercise, answer, { repo, learnerId });
      setOutcome(r.outcome);
    } catch {
      setSaveError(true);
    }
  };
  const retry = () => {
    setOutcome(null);
    setAnswer(initialAnswer(exercise));
  };
  const locked = outcome !== null && outcome.status !== "rejected";

  const move = (i: number, d: number) => {
    const a = [...(answer as string[])];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setAnswer(a);
  };

  const shownFeedback = locked && outcome ? selectFeedback(exercise, answer, outcome.is_correct) : [];

  return (
    <form onSubmit={onSubmit} aria-labelledby={`${uid}-t`}>
      <h2 id={`${uid}-t`} lang={CONTENT_LANG}>{exercise.prompt}</h2>

      {exercise.type === "listen_and_select" && (
        <div role="group" aria-label={s("audioSlot")}>
          {/* B3: no approved audio exists; the slot stays empty. Exercise has no asset_refs (gaps.md Q-6). */}
          <p role="status" className="muted">{s("audioNone")}</p>
        </div>
      )}

      {choiceLike && (
        <fieldset disabled={locked}>
          <legend lang={CONTENT_LANG}>{exercise.prompt}</legend>
          {options.map((o) => {
            const checked = multi ? (answer as string[]).includes(o.id) : answer === o.id;
            return (
              <div key={o.id}>
                <label>
                  <input
                    type={multi ? "checkbox" : "radio"}
                    name={`${uid}-c`}
                    value={o.id}
                    checked={checked}
                    onChange={() =>
                      setAnswer(multi ? (checked ? (answer as string[]).filter((x) => x !== o.id) : [...(answer as string[]), o.id]) : o.id)
                    }
                  />{" "}
                  <span lang={CONTENT_LANG}>{o.text}</span>
                </label>
              </div>
            );
          })}
        </fieldset>
      )}

      {exercise.type === "matching" && (
        <fieldset disabled={locked}>
          <legend lang={CONTENT_LANG}>{exercise.prompt}</legend>
          {(exercise.items ?? []).map((item, i) => (
            <div key={i}>
              <label>
                {s("matchTo")} <span lang={CONTENT_LANG}>{item}</span>{" "}
                <select
                  value={(answer as Record<string, string>)[String(i)] ?? ""}
                  onChange={(e) => setAnswer({ ...(answer as Record<string, string>), [String(i)]: e.target.value })}
                >
                  <option value="">{s("choose")}</option>
                  {options.map((o) => (
                    <option key={o.id} value={o.id} lang={CONTENT_LANG}>{o.text}</option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </fieldset>
      )}

      {exercise.type === "ordering" && (
        <fieldset disabled={locked}>
          <legend>{s("position")}</legend>
          <ol>
            {(answer as string[]).map((item, i) => (
              <li key={item + i}>
                <span lang={CONTENT_LANG}>{item}</span>{" "}
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${s("moveUp")}: ${item}`}>↑</button>{" "}
                <button type="button" onClick={() => move(i, 1)} disabled={i === (answer as string[]).length - 1} aria-label={`${s("moveDown")}: ${item}`}>↓</button>
              </li>
            ))}
          </ol>
        </fieldset>
      )}

      {typedLike && (
        <p>
          <label htmlFor={`${uid}-i`}>{s("typed")}</label>{" "}
          <input id={`${uid}-i`} type="text" autoComplete="off" value={answer as string} disabled={locked} onChange={(e) => setAnswer(e.target.value)} />
        </p>
      )}

      {!locked && <button type="submit">{s("submit")}</button>}

      <div aria-live="polite">
        {outcome?.status === "rejected" && <p role="alert">{s("rejected")}: {outcome.code}</p>}
        {saveError && <p role="alert">{s("saveFail")}</p>}
        {locked && outcome && (
          <>
            <p>{outcome.status === "not_checkable" ? s("notCheckable") : outcome.is_correct ? s("correct") : s("incorrect")}</p>
            <p className="muted">{s("scoreNone")}</p>
            {shownFeedback.length > 0 && (
              <section aria-label={s("feedback")}>
                <h3>{s("feedback")}</h3>
                {shownFeedback.map((f) => (
                  <p key={f.feedback_id} lang={CONTENT_LANG}>{f.text}</p>
                ))}
              </section>
            )}
            <button type="button" onClick={retry}>{s("retry")}</button>
          </>
        )}
      </div>
    </form>
  );
}
