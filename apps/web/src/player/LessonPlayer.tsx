import { useEffect, useRef, useState } from "react";
import type { ContentBundle } from "../../../../packages/content-schema/src/schemas";
import { useI18n } from "../i18n/I18nContext";
import { CONTENT_LANG, type StringKey } from "../i18n/strings";
import { href } from "../router";
import { blockAsset, exerciseIdOf, orderedBlocks, type Block } from "./blocks";

type Lesson = ContentBundle["lessons"][number];

const TITLE: Record<Block["type"], StringKey> = {
  intro_objectives: "block.intro_objectives",
  explanation: "block.explanation",
  example: "block.example",
  audio: "block.audio",
  static_image: "block.static_image",
  exercise: "block.exercise",
  summary_next: "block.summary_next",
};

function AssetNote({ state }: { state: "missing" | "not_approved" | "no_file" }) {
  const { t } = useI18n();
  const key: StringKey = state === "missing" ? "asset.missing" : state === "not_approved" ? "asset.notApproved" : "asset.noFile";
  return <p role="status">{t(key)}</p>;
}

function BlockBody({ b, k, lesson }: { b: ContentBundle; k: Block; lesson: Lesson }) {
  const { t } = useI18n();
  switch (k.type) {
    case "intro_objectives":
      return (
        <>
          {k.body && <p lang={CONTENT_LANG}>{k.body}</p>}
          <ul>
            {lesson.objectives.map((o, i) => (
              <li key={i} lang={CONTENT_LANG}>{o}</li>
            ))}
          </ul>
        </>
      );
    case "explanation":
    case "summary_next":
      return k.body ? <p lang={CONTENT_LANG}>{k.body}</p> : null;
    case "example":
      return (
        <>
          {k.body && <p lang={CONTENT_LANG}>{k.body}</p>}
          <ul>
            {k.examples.map((e, i) => (
              <li key={i} lang={CONTENT_LANG}>{e}</li>
            ))}
          </ul>
        </>
      );
    case "audio": {
      // Decision B3: audio is an EMPTY labelled slot. No <audio> element, no playback, no real or synthetic sound.
      const a = blockAsset(b, k, "audio");
      return (
        <>
          {k.body && <p lang={CONTENT_LANG}>{k.body}</p>}
          <div className="slot" role="group" aria-label={t("audio.slot")}>
            <strong>{t("audio.slot")}</strong>
            <p>{t("audio.empty")}</p>
            <button type="button" disabled>
              {t("audio.play")}
            </button>
          </div>
          {a.state !== "ok" && <AssetNote state={a.state} />}
        </>
      );
    }
    case "static_image": {
      const a = blockAsset(b, k, "image");
      return (
        <>
          {a.state === "ok" ? (
            <figure>
              <img src={a.asset.uri} alt={t("image.alt")} width={160} height={90} />
              {k.body && <figcaption lang={CONTENT_LANG}>{k.body}</figcaption>}
            </figure>
          ) : (
            <>
              {k.body && <p lang={CONTENT_LANG}>{k.body}</p>}
              <div className="slot">
                <AssetNote state={a.state} />
              </div>
            </>
          )}
        </>
      );
    }
    case "exercise": {
      // TU-09: link only. The exercise itself (prompt, options, key) is rendered and checked on the exercise screen, unchanged.
      const id = exerciseIdOf(k);
      if (!id || !b.exercises.some((e) => e.exercise_id === id)) return <p role="status">{t("exercise.notImplemented")}</p>;
      return (
        <>
          {k.body && <p lang={CONTENT_LANG}>{k.body}</p>}
          <p>
            <a href={href.exercise(id)}>{t("exercise.open")}</a>
          </p>
        </>
      );
    }
  }
}

export function LessonBlocks({
  b,
  lesson,
  nextHref,
  completed = false,
  onComplete,
}: {
  b: ContentBundle;
  lesson: Lesson;
  nextHref?: { href: string; label: string };
  /** Whether the learner has already marked this lesson complete (TU-09, P-2). */
  completed?: boolean;
  /** Called when the learner presses "Mark complete". Completion never depends on any exercise score. */
  onComplete?: () => void | Promise<void>;
}) {
  const { t } = useI18n();
  const blocks = orderedBlocks(lesson);
  const [i, setI] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (moved.current) head.current?.focus();
    setSeen((p) => (p.has(i) ? p : new Set(p).add(i)));
  }, [i]);
  if (blocks.length === 0)
    return (
      <p role="status" data-testid="no-blocks">
        {t("player.empty")}
      </p>
    );
  const k = blocks[i];
  const allSeen = blocks.every((_, n) => seen.has(n));
  const complete = async () => {
    setFailed(false);
    try {
      await onComplete?.();
    } catch {
      setFailed(true);
    }
  };
  const go = (n: number) => {
    moved.current = true;
    setI(n);
  };
  return (
    <section aria-labelledby="blk-h" className="player">
      <p className="muted" aria-live="polite">
        {t("player.position")} {i + 1} / {blocks.length}
      </p>
      <h2 id="blk-h" tabIndex={-1} ref={head}>
        {t(TITLE[k.type])}
      </h2>
      <div data-block-type={k.type}>
        <BlockBody b={b} k={k} lesson={lesson} />
      </div>
      <nav aria-label={t("player.nav")} className="prevnext">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0}>
          {t("player.prev")}
        </button>
        <button type="button" onClick={() => go(i + 1)} disabled={i === blocks.length - 1}>
          {t("player.next")}
        </button>
      </nav>
      <ol aria-label={t("player.list")} className="steps">
        {blocks.map((x, n) => (
          <li key={x.block_id}>
            <button type="button" onClick={() => go(n)} aria-current={n === i ? "step" : undefined}>
              {n + 1}. {t(TITLE[x.type])}
            </button>
          </li>
        ))}
      </ol>
      {onComplete &&
        (completed ? (
          <p role="status" data-testid="lesson-completed">
            {t("lesson.completed")}
          </p>
        ) : allSeen ? (
          <p>
            <button type="button" onClick={complete}>
              {t("lesson.markComplete")}
            </button>
            {failed && <span role="alert"> {t("lesson.completeFailed")}</span>}
          </p>
        ) : (
          <p className="muted">{t("lesson.completeHint")}</p>
        ))}
      {i === blocks.length - 1 && k.type === "summary_next" && nextHref && (
        <p>
          <a href={nextHref.href}>{nextHref.label}</a>
        </p>
      )}
    </section>
  );
}
