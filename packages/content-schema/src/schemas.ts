// content-schema 1.0.0-draft: Zod schemas for exactly the 7 entities of spec v1.0 section 7.
// No entity is added or removed. Gaps are documented in docs/contract/gaps.md.
import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0-draft";

export const Id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "ID must be non-empty, stable, lowercase [a-z0-9._-]");
export const Version = z.string().min(1, "version must be non-empty");
export const NonEmpty = z.string().min(1);

// FR-01 status values.
export const Status = z.enum(["draft", "in_review", "approved", "published", "blocked"]);

// CEO decision (Q-03): no scoring rule exists, so score fields are raw nullable numbers.
const RawScore = z.number().finite().nullable();

// 1. Stage
export const Stage = z.strictObject({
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
export const FeedbackItem = z.strictObject({ feedback_id: Id, text: NonEmpty, for_wrong_answer: NonEmpty.optional() });

// UNKNOWN until an approved rule exists (CEO Q-03): no formula, no threshold.
export const UnknownRule = z.union([z.null(), z.literal("UNKNOWN")]);

export const Exercise = z.strictObject({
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

export const FIXTURE_LABEL = "FIXTURE – NOT EDUCATIONAL CONTENT";

// File envelope (not a spec entity): data classification and labelling.
export const ContentBundle = z.strictObject({
  schema_version: z.literal(SCHEMA_VERSION),
  data_class: z.enum(["synthetic", "po_supplied"]),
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
});

export type Stage = z.infer<typeof Stage>;
export type Lesson = z.infer<typeof Lesson>;
export type ContentBlock = z.infer<typeof ContentBlock>;
export type Exercise = z.infer<typeof Exercise>;
export type Asset = z.infer<typeof Asset>;
export type LearnerProgress = z.infer<typeof LearnerProgress>;
export type Attempt = z.infer<typeof Attempt>;
export type ContentBundle = z.infer<typeof ContentBundle>;
