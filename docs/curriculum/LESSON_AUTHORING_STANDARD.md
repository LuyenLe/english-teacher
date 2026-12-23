# Lesson Authoring Standard (DRAFT — PROPOSAL)

## 1. Lesson template (components → blocks)
| # | Component | ContentBlock type (ASSUMPTION names) | Notes |
|---|---|---|---|
| 1 | Title, stage, status `draft` | lesson fields | |
| 2 | Objectives | intro | 3–5, learner-facing |
| 3 | Review / warm-up | exercise | recall of earlier GPCs |
| 4 | Teach the new GPC | explanation + audio | keyword, mouth cue, sound |
| 5 | Letter formation (Stage 00–01) | explanation (+ image slot) | cue text only; image MISSING |
| 6 | Worked example (blend/segment) | example | |
| 7 | Guided practice | exercise | hints on |
| 8 | Independent practice | exercise | |
| 9 | Tricky words | explanation | marked, taught by heart |
| 10 | Decodable reading | example (passage text) | GPC-checked |
| 11 | Comprehension | exercise (`read_passage_answer`, `ordering`) | |
| 12 | Writing | exercise (`short_written_response`) | rubric |
| 13 | Check / checkpoint | exercise | thresholds PROPOSAL |
| 14 | Summary | summary | |
| 15 | Next step | summary | |

Block types are limited to the 7 in the spec (FR-03): intro/objectives, explanation, example, audio, static image, exercise, summary/next. Exercise types are limited to the 8 in FR-04. No new block type or component may be invented.

## 2. Exercise standard
- Every exercise has: id, type, objective index, prompt, options (if any), answer key **or** rubric id, feedback, remediation block id, skill tag.
- Feedback design: correct → affirm + brief reason; first wrong attempt → nudge only (does not reveal the answer); hint after 1 wrong; reveal explanation after 2 wrong (PROPOSAL, `RETRY` policy).
- Distractors must be plausible but decodable; at most one correct answer unless type is multi-select.
- Audio-dependent items carry `x_requires_audio`.

## 3. Answer keys and rubrics
- Deterministic keys for objective items; accepted_answers listed for typed answers.
- Rubrics are stage-specific (`RUB-S00-*`, `RUB-S01-*`, `RUB-S02-*`), criteria with points; engine support for short written response is **not implemented** (readiness default B1), so these items are flagged.

## 4. Passage standard
- Short, meaningful, literal-comprehension friendly; GPC-checked; tricky words marked; names capitalised.
- Length grows from caption (L01-01) to ~50 words (L01-07).

## 5. Asset standard
- Every audio/image is a manifest entry with status MISSING or DRAFT; `uri`, `license`, `source`, `creator` stay null until a real, licensed asset exists. Never imply an asset exists.

## 6. Status and QA
- Authors may set `draft` or `in_review` only. Gates A–E automated subset via `validate.py`; Gate F is human.

## 7. Regeneration
`python3 tools/content-authoring/build.py && python3 tools/content-authoring/validate.py --json docs/qa/validation_report.json && python3 tools/content-authoring/render.py`
