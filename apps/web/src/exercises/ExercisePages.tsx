import { useMemo } from "react";
import { validateBundle, ContentBundle } from "../../../../packages/content-schema/src";
import { source } from "../content/source";
import { useI18n } from "../i18n/I18nContext";
import { href } from "../router";
import { ExercisePlayer } from "./ExercisePlayer";
import { exStrings } from "./strings";
import { store } from "../progress/singleton";

// Validated before use, like the pathway fixture. Attempts go to the local IndexedDB store (TU-06).
const issues = validateBundle(source.exercises);
const bundle = issues.length === 0 ? ContentBundle.parse(source.exercises) : null;
export const knownExerciseIds = new Set((bundle?.exercises ?? []).map((e) => e.exercise_id));

export function ExerciseListPage() {
  const { locale } = useI18n();
  const s = exStrings[locale];
  return (
    <>
      <h1>{s.heading}</h1>
      <ul aria-label={s.list}>
        {(bundle?.exercises ?? []).map((e) => (
          <li key={e.exercise_id}>
            <a href={href.exercise(e.exercise_id)}>{e.exercise_id}</a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ExercisePage({ id }: { id: string }) {
  const { locale } = useI18n();
  const ex = useMemo(() => bundle?.exercises.find((e) => e.exercise_id === id), [id]);
  if (!ex)
    return (
      <>
        <h1>{exStrings[locale].heading}</h1>
        <p role="alert">{exStrings[locale].notFound}</p>
      </>
    );
  return (
    <>
      <h1>{exStrings[locale].heading}</h1>
      <p><a href={href.exercises()}>{exStrings[locale].list}</a></p>
      <ExercisePlayer key={id} exercise={ex} repo={store.attempts} />
    </>
  );
}
