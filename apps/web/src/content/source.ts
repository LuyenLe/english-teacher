// The one place that says which content this build teaches from.
// Official build: this file. Internal draft preview: tools/draft-import/preview-source.ts takes its place at build time.
// The official source never lists draft content, and only shows approved media.
import pathway from "../../../../content/synthetic/pathway-fixture.json";
import exercises from "../../../../content/synthetic/exercise-fixture.json";

export interface ContentSource {
  mode: "official" | "draft";
  pathway: unknown;
  /** Exercises for the standalone exercise screens. */
  exercises: unknown;
  /** Lesson and stage statuses a learner may open. */
  learnable: readonly string[];
  /** Media review states that may be shown or played. */
  media: readonly string[];
  /** Folder the media files are served from, relative to the page. */
  mediaBase: string;
  /** Only for the shareable preview, where sounds travel in one pack per lesson: turns a media path into something playable. */
  openMedia?: (path: string) => Promise<string>;
  /** Own browser database, so preview progress never mixes with real progress. */
  dbName: string | undefined;
}

export const source: ContentSource = {
  mode: "official", pathway, exercises, learnable: ["published"], media: ["approved"], mediaBase: "", dbName: undefined,
};
