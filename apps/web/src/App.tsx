import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ContentBundle } from "../../../packages/content-schema/src/schemas";
import type { LoadResult } from "./content/load";
import { useI18n } from "./i18n/I18nContext";
import { CONTENT_LANG, type Locale, type StringKey } from "./i18n/strings";
import { href, useRoute } from "./router";
import { ExerciseListPage, ExercisePage, knownExerciseIds } from "./exercises/ExercisePages";
import { Guide } from "./home/Guide";
import { Home, StageInfo } from "./home/Pages";
import { DailyReview } from "./learn/DailyReview";
import { LessonFlow } from "./lesson/LessonFlow";
import { isTeachingLesson } from "./lesson/steps";
import { AudioProvider } from "./media/audio";
import { ReviewPage } from "./progress/ProgressPages";
import { pgStrings } from "./progress/strings";
import { keepSaved, store } from "./progress/singleton";

import { LessonBlocks } from "./player/LessonPlayer";
import { findLesson, findStage, isLearnable, neighbours, nextOnPathway, searchLessons } from "./pathway/model";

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

function StagePage({ b, id }: { b: ContentBundle; id: string }) {
  const { t } = useI18n();
  const stage = findStage(b, id);
  if (!stage)
    return (
      <>
        <h1>{t("stage.heading")}</h1>
        <p role="alert">{t("stage.notFound")}</p>
      </>
    );
  return (
    <>
      <Crumbs items={[{ label: t("crumb.home"), to: href.home() }, { label: stage.title }]} />
      <StageInfo b={b} stage={stage} />
    </>
  );
}

function LessonPage({ b, id, only }: { b: ContentBundle; id: string; only?: string }) {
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
    // Doing one old exercise again does not move the learner's place on the pathway.
    if (learnable && !only) {
      void store.service.recordLessonVisit(id).catch(() => {});
      keepSaved();
    }
  }, [id, learnable, only]);
  if (!lesson)
    return (
      <>
        <h1>{t("lesson.notFound")}</h1>
        <p role="alert">{t("lesson.notFound")}</p>
      </>
    );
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
  if (isTeachingLesson(lesson))
    return (
      <LessonFlow
        key={`${lesson.lesson_id}/${only ?? ""}`}
        b={b}
        lesson={lesson}
        only={only}
        completed={completed}
        next={nextOnPathway(b, id)}
        onComplete={async () => {
          await store.service.markLessonCompleted(id);
          setCompleted(true);
        }}
      />
    );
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
  const { t, locale } = useI18n();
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
                  <a href={href.lesson(l.lesson_id)} lang={locale === "vi" && l.title_vi ? "vi" : CONTENT_LANG}>{(locale === "vi" && l.title_vi) || l.title}</a>{" "}
                  <span className="muted" lang={CONTENT_LANG}>{findStage(b, l.stage_id)?.title}{locale === "vi" && l.title_vi ? ` · ${l.title}` : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function Shell({ children, label, draft }: { children: ReactNode; label: string | null; draft: boolean }) {
  const { t, locale, setLocale } = useI18n();
  return (
    <>
      <a className="skip" href="#main">
        {t("nav.skip")}
      </a>
      <header>
      {label && (
        <div className={draft ? "draftbar" : "fixture"} role="note" data-testid={draft ? "draft-banner" : undefined}>
          {draft ? t("draft.banner") : `${t("fixture.banner")}: ${label}`}
        </div>
      )}
      <div className="top">
        <a className="brand" href={href.home()}>{t("app.title")}</a>
        <nav aria-label={t("nav.label")}>
          <a href={href.home()}>{t("nav.pathway")}</a> <a href={href.review()}>{pgStrings[locale].navReview}</a> <a href={href.search()}>{t("nav.search")}</a> <a href={href.guide()}>{t("nav.guide")}</a>
        </nav>
        <label className="lang">
          <span className="sr-only">{t("locale.label")}</span>
          <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
            <option value="en">en</option>
            <option value="vi">vi</option>
          </select>
        </label>
      </div>
      </header>
      {children}
    </>
  );
}

/** Exercises of a teaching lesson are only ever shown on the teaching screen. */
const teacherOf = (b: ContentBundle, exercise: string) => {
  const id = b.exercises.find((e) => e.exercise_id === exercise)?.lesson_id;
  return b.lessons.find((l) => l.lesson_id === id && isTeachingLesson(l))?.lesson_id;
};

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
  const draft = bundle?.data_class === "ai_draft";
  const label = bundle ? (bundle.data_class === "synthetic" || draft ? bundle.label : null) : load.ok ? null : load.fixtureLabel;
  let body: ReactNode;
  if (!bundle) body = <p role="alert">{load.ok ? "" : load.reason === "invalid" ? t("state.invalid") : t("state.error")}</p>;
  else if (route.name === "home") body = <Home b={bundle} />;
  else if (route.name === "stage") body = <StagePage b={bundle} id={route.id} />;
  else if (route.name === "lesson") body = <LessonPage b={bundle} id={route.id} only={route.only} />;
  else if (route.name === "search") body = <SearchPage b={bundle} q={route.q} />;
  else if (route.name === "review") body = <ReviewPage b={bundle} knownExercises={knownExerciseIds} />;
  else if (route.name === "today" && bundle.lessons.some(isTeachingLesson)) body = <DailyReview b={bundle} />;
  else if (route.name === "guide") body = <Guide />;
  else if (route.name === "exercise" && teacherOf(bundle, route.id)) body = <LessonPage b={bundle} id={teacherOf(bundle, route.id)!} only={route.id} />;
  else if (route.name === "exercises" && !bundle.lessons.some(isTeachingLesson)) body = <ExerciseListPage />;
  else if (route.name === "exercise") body = <ExercisePage id={route.id} />;
  else body = <h1>{t("notfound.heading")}</h1>;

  return (
    <Shell label={label} draft={draft}>
      <main id="main" tabIndex={-1} ref={mainRef}>
        {bundle ? <AudioProvider b={bundle}>{body}</AudioProvider> : body}
      </main>
    </Shell>
  );
}
