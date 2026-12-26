# Changelog

## [Unreleased] - Teaching experience rebuilt (internal, DRAFT content)
### Added
- The alphabet comes first: four short lessons (L00-11 to L00-14) teach the 26 letter names, three or four at a time (CEO direction, DR-003). Older lessons keep their ids and saved progress.
- A reading path in every phonics lesson: name and sound of a letter, joining the ending and then the first sound (a, t, at; s, at, sat), changing the first letter, reading new words alone, and a new word in the check at the end. The order of the sounds is unchanged.
- Questions whose answers are voices: the learner reads the letter or word first, then finds the voice that matches.
- Quick review of the day (old exercises, longest rested first, mixed), the words the learner has read, a rest offered after a while, an optional age that only sets the length of a sitting. No points, no streaks.
- Home page as a map of the pathway: where the learner is, the next lesson, stages 00-07, counts for four skills. Stage page with goals, ordered lessons, exit criteria.
- Teaching lesson flow: review, teach, guided, independent, reading, writing, check. Sound boxes, blending slider, letter tiles, spelling from hearing, handwriting on ruled lines, comparison with a model.
- Six more draft lessons, all from the approved map and without new letter-sound codes: L00-05, L00-06, L00-08, L00-09, L00-10, L01-08. 19 lessons, 414 exercises.
- Sound play for learners who cannot read yet: rhyme, beats, first sounds. Pictures can be heard and their words are not printed.
- Review page by lesson: what was practised, how the last try went, one tap to do an exercise again. Before, it was a table of exercise codes and UTC times.
- Larger letters, tiles and writing lines on tablets held upright; a compact lesson screen for phones held sideways, where the help used to cover the answers.
- A Vietnamese line under every hint and explanation (draft translations); the content check fails when one is missing.
- The last lesson of a stage leads on to the next stage. A stage with lessons still to be written says that the ready ones are finished, not that the stage is finished.
- `tools/draft-import/journey.mjs`: one new learner through the whole pathway, with breaks and reloads.
- Search finds Vietnamese lesson names, with or without the marks.
- A page for the adult who helps (`#/guide`).
- A sound that fails to load stops the word and says so; the adult can read it or try again. Before, the word went on without that sound.
- Draft machine voice (751 of 778 sounds), 87 own drawings, own print font; every sound without a file is read by an adult.
- `tools/draft-import/walk.mjs` does every draft lesson like a learner; new content rules in `validate.py`.
- When the browser saves nothing (a private window, for example), the home page and the lesson cover say so before the learner starts. Opening a lesson asks the browser to keep the saved progress.
### Fixed
- Phones with the browser bars showing: the writing area is in full view above the buttons.
- Draft lessons: every new letter (l, y, z, zz were missing) is now also spelled in the lesson that teaches it; two reading questions no longer give the answer away by its length.
- A double tap no longer skips a step or the feedback after an answer.
- Matching tasks never open with both columns already lined up with the answers.
- Writing: when the browser cannot save, the learner can still go on.
- Smallest phones (320 px wide, or a page zoomed to 400%): the help no longer lies over the answers, the row of counting circles fits, the lesson steps are wide enough to tap.
- The voice stops when the learner leaves for another app.
- A resting hand on a touch screen no longer draws across the handwriting; a tile let go outside the exercise no longer sticks to the screen.
- After redoing a skipped step from the last screen, the learner returns to the last screen.
- The home page no longer shows the first lesson for a moment to a learner who has already started.
- Stage 02 no longer tells the learner to say one sound for each letter: sh, ch, ck, ll are two letters for one sound. The content check now fails on it. "Fox" is no longer said to have three sounds.
- Two cloze items had a wrong choice that also made sense.
- Three final-check items were the same as a practice item of the lesson. The content check now finds this when the choices are in another order.
### Changed
- The review sheet of a lesson shows the lesson as the learner meets it, with the draft Vietnamese line under each English line.
- Draft lessons moved from `content/` to `content-drafts/`; the review findings are fixed (`docs/qa/REVIEW_13_STATUS.md`).
- Schema `1.1.0-draft`: optional fields only; `1.0` bundles stay valid.
- Every lesson opens with its warm-up, before anything new.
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
