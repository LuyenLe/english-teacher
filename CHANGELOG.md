# Changelog

## [Unreleased] - Teaching experience rebuilt (internal, DRAFT content)
### Added
- Home page as a map of the pathway: where the learner is, the next lesson, stages 00-07, counts for four skills. Stage page with goals, ordered lessons, exit criteria.
- Teaching lesson flow: review, teach, guided, independent, reading, writing, check. Sound boxes, blending slider, letter tiles, spelling from hearing, handwriting on ruled lines, comparison with a model.
- Draft machine voice (575 of 594 sounds), 79 own drawings, own print font; every sound without a file is read by an adult.
- `tools/draft-import/walk.mjs` does all 13 lessons like a learner; new content rules in `validate.py`.
### Changed
- Draft lessons moved from `content/` to `content-drafts/`; the review findings are fixed (`docs/qa/REVIEW_13_STATUS.md`).
- Schema `1.1.0-draft`: optional fields only; `1.0` bundles stay valid.
### Not changed
- Order of the letter sounds, curriculum map, approval states. Nothing is approved or published.

## [Unreleased] — Literacy content authoring scope (DRAFT)
Authorized by the Product Owner mission (see `docs/decisions/DR-001-content-authoring-authorization.md`). Baseline specs and policy docs are **not** modified.

### Added
- `tools/content-authoring/`: Python-stdlib authoring scripts, GPC decodability checker, validator and renderer (JSON is the source of truth; Markdown is generated).
- `content/`: 13 DRAFT lessons (Stage 00: 4, Stage 01: 7, Stage 02: 2), 296 exercises with answer keys/rubrics, 9 stage-specific rubrics, GPC progression, lexicon, asset manifest (233 slots, all MISSING).
- `docs/curriculum/`: curriculum map, outcomes, GPC progression, teaching and lesson authoring standards, pilot lessons, decodable passages, writing activities, exercise bank, answer keys and rubrics, asset manifest, source register, reviewer sheets.
- `docs/content-contract/CONTENT_SCHEMA_MAPPING.md`, `docs/qa/CONTENT_QA_REPORT.md`, `docs/handover/HUMAN_REVIEW_PACKAGE.md`, `docs/handover/PROJECT_HANDOFF.md`.

### Status
- All content `draft`. Nothing approved or published. Stages 03–07 are a map only (not authored).
