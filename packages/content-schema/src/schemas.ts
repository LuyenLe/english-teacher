// content-schema: Zod schemas for exactly the 7 entities of spec v1.0 section 7.
// 1.1.0-draft adds OPTIONAL fields only (what a teaching screen needs: phase, spoken line, audio, layout, hint).
// Every 1.0.0-draft bundle stays valid and keeps its meaning. No entity is added or removed. Gaps are documented in docs/contract/gaps.md.
import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0-draft";
export const SCHEMA_VERSION_1_1 = "1.1.0-draft";

export const Id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "ID must be non-empty, stable, lowercase [a-z0-9._-]");
export const Version = z.string().min(1, "version must be non-empty");
export const NonEmpty = z.string().min(1);

// FR-01 status values.
export const Status = z.enum(["draft", "in_review", "approved", "published", "blocked"]);

// CEO decision (Q-03): no scoring rule exists, so score fields are raw nullable numbers.
const RawScore = z.number().finite().nullable();

// Text for the adult who helps, beside the English the learner hears.
export const Bilingual = z.strictObject({ en: NonEmpty, vi: NonEmpty });

// 1. Stage
export const Stage = z.strictObject({
  title_vi: NonEmpty.optional(),
  description_vi: NonEmpty.optional(),
  outcomes: z.array(Bilingual).optional(),
  skills: z.array(Bilingual).optional(),
  exit_criteria: z.array(Bilingual).optional(),
  // Lessons of the curriculum map that have no content yet: shown as "not written yet", never as lessons.
  planned_lessons: z.array(z.strictObject({ lesson_id: Id, title: NonEmpty })).optional(),
  stage_id: Id,
  title: NonEmpty,
  description: NonEmpty,
  order: z.number().int().min(0),
  status: Status,
  curriculum_version: Version,
  prerequisites: z.array(Id),
});

// 3. ContentBlock (embedded in Lesson.blocks)
export const BlockType = z.enum([
  "intro_objectives",
  "explanation",
  "example",
  "audio",
  "static_image",
  "exercise",
  "summary_next",
]);

export const AssetRef = z.strictObject({
  asset_id: Id,
  optional: z.boolean(),
});

export const ContentBlock = z.strictObject({
  block_id: Id,
  type: BlockType,
  order: z.number().int().min(0),
  body: z.string().nullable(),
  examples: z.array(z.string()),
  asset_refs: z.array(AssetRef),
  metadata: z.record(z.string(), z.unknown()),
});

// 2. Lesson
export const Lesson = z.strictObject({
  lesson_id: Id,
  stage_id: Id,
  title: NonEmpty,
  order: z.number().int().min(0),
  objectives: z.array(NonEmpty),
  estimated_duration: z.number().positive().optional(),
  status: Status,
  content_version: Version,
  prerequisites: z.array(Id),
  blocks: z.array(ContentBlock),
  title_vi: NonEmpty.optional(),
  objectives_vi: z.array(NonEmpty).optional(),
  new_graphemes: z.array(NonEmpty).optional(),
  new_tricky_words: z.array(NonEmpty).optional(),
  remediation: NonEmpty.optional(),
});

// 4. Exercise
// FR-04: the 8th type is part of the enum so it can be named and rejected; it is NOT implemented.
export const ExerciseType = z.enum([
  "single_choice",
  "multiple_select",
  "matching",
  "ordering",
  "typed_answer",
  "listen_and_select",
  "passage_response",
  "short_written_response",
]);
export const NOT_IMPLEMENTED_EXERCISE_TYPES: readonly string[] = ["short_written_response"];

export const ExerciseOption = z.strictObject({ id: Id, text: NonEmpty });
// for_wrong_answer (optional, PROPOSED, TU-10): the wrong answer this item is specific to (typed text, or option id for
// single_choice). Absent = general feedback of the exercise. Only approved content may use it; none is authored here.
export const FeedbackItem = z.strictObject({ feedback_id: Id, text: NonEmpty, text_vi: NonEmpty.optional(), for_wrong_answer: NonEmpty.optional() });

// UNKNOWN until an approved rule exists (CEO Q-03): no formula, no threshold.
export const UnknownRule = z.union([z.null(), z.literal("UNKNOWN")]);

export const Phase = z.enum(["review", "guided", "independent", "reading", "writing", "assessment"]);
export const Interaction = z.enum([
  "pick", "pick_many", "match", "build", "build_sentence", "tap_order", "tap_word", "tap_spot",
  "spell", "write_sentence", "count_sounds", "count_beats", "pick_sound", "passage", "write",
]);
export const WriteMode = z.enum(["strokes", "letters", "direction", "dictate_words", "dictate_sentence", "own_sentence"]);
const Layout = z.array(z.array(NonEmpty));
const TeachingFields = {
  lesson_id: Id,
  phase: Phase,
  interaction: Interaction,
  say: z.strictObject({ text: NonEmpty, vi: NonEmpty, audio: Id }), // the line spoken to the learner, and its meaning for the adult
  audio: z.strictObject({ stimulus: z.array(Id), explanation: Id.nullable(), hint: Id.nullable() }),
  hint: NonEmpty,
  hint_vi: NonEmpty, // meaning for the adult, like say.vi
  target: z.strictObject({ kind: z.enum(["word", "grapheme", "line", "picture"]), text: NonEmpty }), // print (or the picture of a spoken word) to look at; never the answer
  answer_word: NonEmpty, // its sounds and picture are shown only after the answer
  layout: Layout,
  spots: z.array(z.strictObject({ option: Id, line: z.number().int().min(0), at: z.enum(["start", "middle", "end"]) })),
  option_images: z.array(z.strictObject({ option: Id, asset_id: Id, alt: NonEmpty })),
  passage_block_id: Id,
  rubric: z.strictObject({ rubric_id: Id, checklist: z.array(z.strictObject({ id: Id, text: Bilingual })).min(1) }),
  write_mode: WriteMode,
  dictation: z.array(z.strictObject({ text: NonEmpty, audio: Id })), // heard while writing, printed only afterwards
  letters: z.array(NonEmpty),
  capital_models: z.array(NonEmpty),
  word_bank: z.array(NonEmpty),
  model_responses: z.array(NonEmpty),
  adult_note: NonEmpty,
};

export const Exercise = z.strictObject({
  ...z.strictObject(TeachingFields).partial().shape,
  exercise_id: Id,
  type: ExerciseType,
  prompt: NonEmpty,
  options: z.array(ExerciseOption).optional(),
  items: z.array(NonEmpty).optional(),
  accepted_answers: z.array(NonEmpty).optional(),
  answer_key: z.array(NonEmpty).optional(),
  feedback: z.array(FeedbackItem).optional(),
  scoring: UnknownRule,
  retry_policy: UnknownRule,
  skill_tags: z.array(NonEmpty),
});

// 5. Asset
export const QaStatus = z.enum(["pending", "approved", "rejected"]);
/** Where a sound comes from and who may use it. Names stay out: speaker, reviewer and contract are codes (CEO DR-002). */
export const Provenance = z.strictObject({
  voice: z.enum(["human", "machine"]),
  speaker: NonEmpty.nullable(),
  rights: z.strictObject({ ref: NonEmpty, commercial_use: z.boolean(), editing: z.boolean(), distribution: z.boolean() }).nullable(),
  expert_review: z.strictObject({ reviewer: NonEmpty, date: z.iso.date(), passed: z.boolean() }).nullable(),
});
export const Asset = z.strictObject({
  asset_id: Id,
  asset_type: z.enum(["audio", "image"]),
  uri: NonEmpty,
  mime_type: NonEmpty,
  locale: NonEmpty,
  target: z.string().nullable(),
  source: NonEmpty,
  creator: NonEmpty,
  license: NonEmpty,
  version: Version,
  qa_status: QaStatus,
  transcript_match: z.boolean().nullable(),
  audio_kind: z.enum(["phoneme", "letter_name", "rime", "word", "sentence", "passage_narration", "instruction"]).optional(), // 1.1
  provenance: Provenance.optional(), // 1.1
});

// 6. LearnerProgress (CEO: no mastery rules; mastery_state fixed to not_evaluated)
export const LearnerProgress = z.strictObject({
  learner_id: Id,
  lesson_id: Id,
  status: z.enum(["not_started", "in_progress", "completed"]),
  attempts: z.number().int().min(0),
  best_score: RawScore,
  last_score: RawScore,
  last_activity: z.iso.datetime().nullable(),
  mastery_state: z.literal("not_evaluated"),
});

// 7. Attempt
export const Attempt = z.strictObject({
  attempt_id: Id,
  learner_id: Id,
  exercise_id: Id,
  submitted_answer: z.unknown(),
  is_correct: z.boolean().nullable(), // null unless the exercise has an approved answer key
  score: RawScore,
  feedback_id: Id.nullable(),
  created_at: z.iso.datetime(),
});

export const DRAFT_LABEL = "NHÁP – CHƯA DUYỆT (DRAFT, NOT APPROVED)";
export const FIXTURE_LABEL = "FIXTURE – NOT EDUCATIONAL CONTENT";

// File envelope (not a spec entity): data classification and labelling.
export const ContentBundle = z.strictObject({
  schema_version: z.enum([SCHEMA_VERSION, SCHEMA_VERSION_1_1]),
  // ai_draft: authored by AI, not approved. The validator allows nothing published or approved in it.
  data_class: z.enum(["synthetic", "po_supplied", "ai_draft"]),
  placeholder: z.boolean(),
  label: z.string(),
  stages: z.array(Stage),
  lessons: z.array(Lesson),
  exercises: z.array(Exercise),
  assets: z.array(Asset),
  // Lesson IDs that passed content QA. See gaps.md (QA status is not a field of Lesson in spec section 7).
  qa_approved_lessons: z.array(Id),
  learner_progress: z.array(LearnerProgress),
  attempts: z.array(Attempt),
  // word -> its letters-for-sounds, each with the audio slot of that sound (no phonetic symbols)
  lexicon: z.record(z.string(), z.array(z.strictObject({ g: NonEmpty, audio: Id }))).optional(),
  // audio slot without a file -> what the adult has to say instead (the learner never sees this before answering)
  read_aloud: z.record(Id, Bilingual).optional(),
  letterforms: z.record(z.string(), z.strictObject({ width: z.number(), paths: z.array(NonEmpty), cue: z.string() })).optional(),
});

export type Stage = z.infer<typeof Stage>;
export type Lesson = z.infer<typeof Lesson>;
export type ContentBlock = z.infer<typeof ContentBlock>;
export type Exercise = z.infer<typeof Exercise>;
export type Asset = z.infer<typeof Asset>;
export type LearnerProgress = z.infer<typeof LearnerProgress>;
export type Attempt = z.infer<typeof Attempt>;
export type ContentBundle = z.infer<typeof ContentBundle>;
