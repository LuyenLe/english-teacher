import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ContentBundle } from "../../../packages/content-schema/src/schemas";
import type { LoadResult } from "./content/load";
import { useI18n } from "./i18n/I18nContext";
import { CONTENT_LANG, type Locale, type StringKey } from "./i18n/strings";
import { href, useRoute } from "./router";
import { ExerciseListPage, ExercisePage, knownExerciseIds } from "./exercises/ExercisePages";
import { ContinueLearning, ReviewPage } from "./progress/ProgressPages";
import { pgStrings } from "./progress/strings";
import { store } from "./progress/singleton";

import { LessonBlocks } from "./player/LessonPlayer";
import { findLesson, findStage, isLearnable, lessonsOfStage, neighbours, orderedStages, searchLessons } from "./pathway/model";

function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t("crumb.label")} className="crumbs">
      <ol>
        {items.map((c, i) => (
          <li key={i} aria-current={c.to ? undefined : "page"}>
            {c.to ? <a href={c.to}>{c.label}</a> : c.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Status is always text (not colour only).
function Status({ value }: { value: string }) {
  const { t } = useI18n();
  return (
    <span className={`status status-${value}`}>
      {t("status.label")}: {t(`status.${value}` as StringKey)}
    </span>
  );
}

function Home({ b }: { b: ContentBundle }) {
  const { t } = useI18n();
  const stages = orderedStages(b);
  return (
    <>
      <h1>{t("pathway.heading")}</h1>
      <ContinueLearning title={(id) => findLesson(b, id)?.title ?? null} />
      {stages.length === 0 ? (
        <p role="status">{t("pathway.empty")}</p>
      ) : (
        <ol className="cards" aria-label={t("pathway.heading")}>
          {stages.map((s) => (
            <li key={s.stage_id} className="card">
              <h2>
                <a href={href.stage(s.stage_id)} lang={CONTENT_LANG}>{s.title}</a>
              </h2>
              <p lang={CONTENT_LANG}>{s.description}</p>
              <p>
                <Status value={s.status} />
              </p>
              <p className="muted">{t("pathway.progress")}</p>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function StagePage({ b, id }: { b: ContentBundle; id: string }) {
  const { t } = useI18n();
  const stage = findStage(b, id);
  if (!stage) return <p role="alert">{t("stage.notFound")}</p>;
  const lessons = lessonsOfStage(b, id);
  const names = stage.prerequisites.map((p) => findStage(b, p)?.title ?? p);
  return (
    <>
      <Crumbs items={[{ label: t("crumb.home"), to: href.home() }, { label: stage.title }]} />
      <h1 lang={CONTENT_LANG}>{stage.title}</h1>
      <p lang={CONTENT_LANG}>{stage.description}</p>
      <p>
        <Status value={stage.status} />
      </p>
      {names.length > 0 && (
        <p>
          {t("stage.prerequisites")}: {names.join(", ")}
        </p>
      )}
      {!isLearnable(stage) && <p role="status">{t("stage.notLearnable")}</p>}
      <h2>{t("stage.heading")}</h2>
      {lessons.length === 0 ? (
        <p role="status">{t("stage.empty")}</p>
      ) : (
        <ol className="cards">
          {lessons.map((l) => {
            const open = isLearnable(l) && isLearnable(stage);
            return (
              <li key={l.lesson_id} className="card">
                <h3 lang={CONTENT_LANG}>{open ? <a href={href.lesson(l.lesson_id)}>{l.title}</a> : l.title}</h3>
                <p>
                  <Status value={l.status} />
                </p>
                {open && l.objectives.length > 0 && (
                  <>
                    <p>{t("lesson.objectives")}:</p>
                    <ul>
                      {l.objectives.map((o, i) => (
                        <li key={i} lang={CONTENT_LANG}>{o}</li>
                      ))}
                    </ul>
                  </>
                )}
                {open && l.estimated_duration != null && (
                  <p>
                    {t("lesson.duration")}: {l.estimated_duration}
                  </p>
                )}
                {!open && <p className="muted">{t("lesson.unavailable")}</p>}
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}

function LessonPage({ b, id }: { b: ContentBundle; id: string }) {
  const { t } = useI18n();
  const lesson = findLesson(b, id);
  const stage = lesson ? findStage(b, lesson.stage_id) : undefined;
  const learnable = !!lesson && isLearnable(lesson) && (!stage || isLearnable(stage));
  const [completed, setCompleted] = useState(false);
  useEffect(() => {
    let live = true;
    setCompleted(false);
    if (learnable) store.service.getLessonProgress(id).then((r) => live && setCompleted(r?.status === "completed"), () => {});
    return () => {
      live = false;
    };
  }, [id, learnable]);
  useEffect(() => {
    // Resume record: only for lessons the learner can actually open (never draft/unavailable).
    if (learnable) void store.service.recordLessonVisit(id).catch(() => {});
  }, [id, learnable]);
  if (!lesson) return <p role="alert">{t("lesson.notFound")}</p>;
  const crumbs = [
    { label: t("crumb.home"), to: href.home() },
    ...(stage ? [{ label: stage.title, to: href.stage(stage.stage_id) }] : []),
  ];
  // Not learnable: reveal nothing but the title-less notice (no draft content, no QA notes).
  if (!learnable) {
    return (
      <>
        <Crumbs items={[...crumbs, { label: "…" }]} />
        <h1>{t("lesson.unavailable")}</h1>
      </>
    );
  }
  const { prev, next } = neighbours(b, id);
  return (
    <>
      <Crumbs items={[...crumbs, { label: lesson.title }]} />
      <h1 lang={CONTENT_LANG}>{lesson.title}</h1>
      <p>
        <Status value={lesson.status} />
      </p>
      <h2>{t("lesson.objectives")}</h2>
      <ul>
        {lesson.objectives.map((o, i) => (
          <li key={i} lang={CONTENT_LANG}>{o}</li>
        ))}
      </ul>
      {lesson.estimated_duration != null && (
        <p>
          {t("lesson.duration")}: {lesson.estimated_duration}
        </p>
      )}
      <LessonBlocks
        key={lesson.lesson_id}
        b={b}
        lesson={lesson}
        completed={completed}
        onComplete={async () => {
          await store.service.markLessonCompleted(id);
          setCompleted(true);
        }}
        nextHref={next ? { href: href.lesson(next.lesson_id), label: `${t("lesson.next")}: ${next.title}` } : undefined}
      />
      <nav aria-label={`${t("lesson.prev")} / ${t("lesson.next")}`} className="prevnext">
        {prev ? <a href={href.lesson(prev.lesson_id)}>{t("lesson.prev")}: {prev.title}</a> : <span />}
        {next ? <a href={href.lesson(next.lesson_id)}>{t("lesson.next")}: {next.title}</a> : <span />}
      </nav>
    </>
  );
}

function SearchPage({ b, q }: { b: ContentBundle; q: string }) {
  const { t } = useI18n();
  const [value, setValue] = useState(q);
  useEffect(() => setValue(q), [q]);
  const results = searchLessons(b, q);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    window.location.hash = href.search(value.trim()).slice(1);
  };
  return (
    <>
      <h1>{t("search.heading")}</h1>
      <form onSubmit={submit} role="search">
        <label htmlFor="q">{t("search.label")}</label> <input id="q" name="q" type="search" value={value} onChange={(e) => setValue(e.target.value)} />{" "}
        <button type="submit">{t("search.submit")}</button>
      </form>
      <p className="muted">{t("search.scope")}</p>
      {q.trim() !== "" && (
        <section aria-labelledby="res">
          <h2 id="res">{t("search.results")}</h2>
          {results.length === 0 ? (
            <p role="status">{t("search.none")}</p>
          ) : (
            <ul>
              {results.map((l) => (
                <li key={l.lesson_id}>
                  <a href={href.lesson(l.lesson_id)}>{l.title}</a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function Shell({ children, fixtureLabel }: { children: ReactNode; fixtureLabel: string | null }) {
  const { t, locale, setLocale } = useI18n();
  return (
    <>
      <a className="skip" href="#main">
        {t("nav.skip")}
      </a>
      <header>
        {fixtureLabel && (
          <div className="fixture" role="note">
            {t("fixture.banner")}: {fixtureLabel}
          </div>
        )}
        <div className="bar">
        <span className="brand">{t("app.title")}</span>
        <nav aria-label={t("nav.label")}>
          <a href={href.home()}>{t("nav.pathway")}</a> <a href={href.search()}>{t("nav.search")}</a> <a href={href.review()}>{pgStrings[locale].navReview}</a>
        </nav>
        <label>
          {t("locale.label")}{" "}
          <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
            <option value="en">en</option>
            <option value="vi">vi</option>
          </select>
        </label>
        </div>
        <p className="muted notice">{t("app.placeholderNotice")}</p>
      </header>
      {children}
    </>
  );
}

export function App({ load }: { load: LoadResult }) {
  const { t } = useI18n();
  const route = useRoute();
  const mainRef = useRef<HTMLElement>(null);
  const routeKey = JSON.stringify(route);
  const first = useRef(true);
  useEffect(() => {
    // Move focus to main on navigation, but not on first load (keeps skip link first in tab order).
    if (first.current) first.current = false;
    else mainRef.current?.focus();
  }, [routeKey]);

  const bundle = load.ok ? load.bundle : null;
  const label = bundle ? (bundle.data_class === "synthetic" ? bundle.label : null) : load.ok ? null : load.fixtureLabel;
  let body: ReactNode;
  if (!bundle) body = <p role="alert">{load.ok ? "" : load.reason === "invalid" ? t("state.invalid") : t("state.error")}</p>;
  else if (route.name === "home") body = <Home b={bundle} />;
  else if (route.name === "stage") body = <StagePage b={bundle} id={route.id} />;
  else if (route.name === "lesson") body = <LessonPage b={bundle} id={route.id} />;
  else if (route.name === "search") body = <SearchPage b={bundle} q={route.q} />;
  else if (route.name === "review") body = <ReviewPage knownExercises={knownExerciseIds} />;
  else if (route.name === "exercises") body = <ExerciseListPage />;
  else if (route.name === "exercise") body = <ExercisePage id={route.id} />;
  else body = <h1>{t("notfound.heading")}</h1>;

  return (
    <Shell fixtureLabel={label}>
      <main id="main" tabIndex={-1} ref={mainRef}>
        {body}
      </main>
    </Shell>
  );
}
