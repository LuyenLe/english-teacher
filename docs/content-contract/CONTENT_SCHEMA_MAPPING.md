# Content Schema Mapping (DRAFT)

The spec (§7) defines 7 entities but **no JSON content schema**. This maps authored files to the entities. Field names are an ASSUMPTION; `x_` prefixed fields are authoring extensions with no spec counterpart. No baseline file was changed and no 8th entity was added.

| Spec entity | Authored in | Notes |
|---|---|---|
| Stage | `content-drafts/curriculum-map/stages.json` | Stage 00–07 ids/titles from spec |
| Lesson | `content-drafts/stages/stage-0X/lessons/<LID>.json` | fields: lesson_id, stage_id, title, order, objectives, status, content_version, prerequisites, blocks |
| ContentBlock | `blocks[]` inside lesson | `type` ∈ intro, explanation, example, audio, image, exercise, summary (the 7 FR-03 types; enum names are ASSUMPTION) |
| Exercise | `content-drafts/stages/stage-0X/exercises/<LID>.exercises.json` | `type` ∈ the 8 FR-04 types in use: single_choice, multiple_select, listen_and_select, ordering, fill_in, read_passage_answer, short_written_response (+ remaining per spec) |
| Asset | `content-drafts/assets-manifest/{audio,images}.json` | all `MISSING`; uri/license/source/creator null |
| LearnerProgress | not authored | runtime entity |
| Attempt | not authored | runtime entity |

## Extension fields (`x_`)
Lesson: `x_prerequisite_knowledge`, `x_new_knowledge`, `x_review_knowledge`, `x_gpc_scope`, `x_exercise_ids`, `x_assessment_threshold_proposal`, `x_remediation_recommendation`, `x_known_gaps`, `x_approval`.
Exercise: `x_lesson_id`, `x_phase`, `x_objective_ids`, `x_instructions`, `x_decodable_check`, `x_asset_refs`, `x_requires_audio`, `x_remediation`, `x_hint_vi`, `x_explanation_vi`; passage question: `x_feedback_vi`. In the app: `hint_vi`, `feedback[].text_vi` (optional, for the adult). Source of the Vietnamese lines: `tools/content-authoring/feedback_vi.py`.

## Other content files
`gpc_progression.json`, `lexicon.json`, `letter_formation.json`, `skill_tags.json`, `curriculum_map.json`, `content-drafts/rubrics/rubrics.json` (9 stage-specific rubrics).

## Schema gaps (for PO / engineering)
1. No field for exercise ↔ objective mapping, grapheme scope, exception words, or remediation target.
2. Rubric storage and the `short_written_response` engine are not defined (readiness default B1: not implemented).
3. Audio slot behaviour with MISSING assets (default B3: empty slots).
4. Instruction language for pre-readers (B6 placeholder i18n strings).
5. Typed dictation cannot assess handwriting; paper work is invisible to the app.
6. Status enum: draft / in_review / approved / published / blocked — authors use only draft/in_review.

Validate with `python3 tools/content-authoring/validate.py`.

## Asset fields added in 1.1.0-draft (DR-002)
Optional: `audio_kind` (phoneme, letter_name, word, sentence, passage_narration, instruction) and `provenance` (`voice` human or machine, `speaker` code, `rights`, `expert_review`). In content that is not a test fixture, an `approved` sound needs both. A machine voice can not be approved. A letter sound also needs a passed review by an expert who is not the speaker.
