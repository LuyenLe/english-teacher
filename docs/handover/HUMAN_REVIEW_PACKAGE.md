# Human Review Package

Everything is DRAFT. Claude-authored content is not expert approval. Gate F is PENDING_HUMAN_REVIEW for all 13 lessons.

## Reviewer roles needed
1. **Reading/phonics specialist** — GPC order, pace, blending/segmenting method, tricky words.
2. **Linguist / pronunciation reviewer** — IPA, keywords, accent variants (dog, log, fog, loss, off), mouth cues.
3. **Early-literacy editor** — passages (naturalness, age fit), feedback wording.
4. **Handwriting specialist** — letter formation cues (print style undecided).
5. **QA/engineering** — schema mapping, engine support, assets.
6. **Accessibility/UX** — instruction language for pre-readers, audio-first design.

## What to review
- Per-lesson sheets: `docs/curriculum/review/lessons/<LID>.md` (13, each with checklist).
- `docs/curriculum/GPC_PROGRESSION.md`, `LITERACY_CURRICULUM_MAP.md`, `DECODABLE_PASSAGES.md`, `ANSWER_KEYS_AND_RUBRICS.md`, `ASSET_MANIFEST.md`, `docs/qa/CONTENT_QA_REPORT.md`.

## Checklist (per lesson)
- [ ] Objectives match the lesson content (Gate A)
- [ ] Phonics/spelling statements accurate (Gate B)
- [ ] Instruction sequence sound, load appropriate (Gate C)
- [ ] Answer keys correct, distractors fair, feedback helpful (Gate D)
- [ ] JSON matches agreed contract (Gate E)
- [ ] Reviewer name/date/decision recorded in `x_approval` (Gate F)

## Decisions needed from the PO
1. Confirm DR-001 authorization stands.
2. Approve or change the GPC order and pace.
3. Mastery thresholds (currently PROPOSAL).
4. Handwriting/print style.
5. UI/instruction language for pre-readers.
6. Accept caption-only passage for L01-01 (only 5 real words available).
7. When to teach the c vs k spelling rule.
8. Produce audio/images (cost, vendor, licensing) — none exist.
9. Whether to implement `short_written_response` or keep paper/self-check.
10. Whether to continue authoring Stages 02–07.
