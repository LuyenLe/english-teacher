import { useMemo } from "react";
import { validateBundle, ContentBundle } from "../../../../packages/content-schema/src";
import { InMemoryAttemptRepository } from "../../../../packages/exercise-engine/src";
import fixture from "../../../../content/synthetic/exercise-fixture.json";
import { useI18n } from "../i18n/I18nContext";
import { href } from "../router";
import { ExercisePlayer } from "./ExercisePlayer";
import { exStrings } from "./strings";

// Validated before use, like the pathway fixture. In-memory repository only: IndexedDB is TU-06.
const issues = validateBundle(fixture);
const bundle = issues.length === 0 ? ContentBundle.parse(fixture) : null;
const sharedRepo = new InMemoryAttemptRepository();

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
  if (!ex) return <p role="alert">{exStrings[locale].notFound}</p>;
  return (
    <>
      <h1>{exStrings[locale].heading}</h1>
      <p><a href={href.exercises()}>{exStrings[locale].list}</a></p>
      <ExercisePlayer key={id} exercise={ex} repo={sharedRepo} />
    </>
  );
}
