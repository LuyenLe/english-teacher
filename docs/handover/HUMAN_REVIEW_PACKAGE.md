# Human Review Package

Everything is DRAFT. Claude-authored content is not expert approval. Gate F is PENDING_HUMAN_REVIEW for all 23 lessons.

## Reviewer roles needed
1. **Reading/phonics specialist** — GPC order, pace, blending/segmenting method, tricky words.
2. **Linguist / pronunciation reviewer** — IPA, keywords, accent variants (dog, log, fog, loss, off), mouth cues.
3. **Early-literacy editor** — passages (naturalness, age fit), feedback wording.
4. **Handwriting specialist** — letter formation cues (print style undecided).
5. **QA/engineering** — schema mapping, engine support, assets.
6. **Accessibility/UX** — instruction language for pre-readers, audio-first design.

## What to review
- Per-lesson sheets: `docs/curriculum/review/lessons/<LID>.md` (19, each with checklist). Each sheet shows the lesson as the learner meets it: what is heard, what is on the screen, which sounds play, the choices, the right answer, the hint and the explanation. Under each English line stands the draft Vietnamese line for the adult, so a Vietnamese reader can check the translations on the same sheet.
- `docs/curriculum/GPC_PROGRESSION.md`, `LITERACY_CURRICULUM_MAP.md`, `DECODABLE_PASSAGES.md`, `ANSWER_KEYS_AND_RUBRICS.md`, `ASSET_MANIFEST.md`, `docs/qa/CONTENT_QA_REPORT.md`.

## Checklist (per lesson)
- [ ] Objectives match the lesson content (Gate A)
- [ ] Phonics/spelling statements accurate (Gate B)
- [ ] Instruction sequence sound, load appropriate (Gate C)
- [ ] Answer keys correct, distractors fair, feedback helpful (Gate D)
- [ ] JSON matches agreed contract (Gate E)
- [ ] Reviewer name/date/decision recorded in `x_approval` (Gate F)

## Questions the reviewer should answer first
1. Is the order and pace of the letter-sound codes right (`GPC_PROGRESSION.md`)?
2. L00-06 teaches 17 letters to write. Should it be split?
3. L00-08 and L00-09 teach rhyme, beats and first sounds by ear only. Is that enough before Stage 01?
4. L01-08 checks Stage 01 with eight questions. Which score means "ready for Stage 02"?
5. When should the c or k spelling rule be taught?

## Decisions for the CEO
The current list is at the end of `docs/checkpoints/AUTONOMOUS_CHECKPOINT.md`.
