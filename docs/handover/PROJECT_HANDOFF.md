# Project handoff: English Teacher literacy content (DRAFT)

Updated 24/12/2026. Numbers come from `docs/qa/validation_report.json`; run the commands below for the current ones.

## State
- All content is `draft`. Nothing is approved or published. Authorization to write drafts: DR-001.
- Authored: 23 lessons. Stage 00 has 13 of 14 (the first four teach the alphabet, DR-003), Stage 01 has 8 of 8, Stage 02 has 2 of 11. Stages 03 to 07 exist only as a map.
- Automatic checks A to E pass for all 19. Gate F, the human review, is open for all 19.
- The app teaches every draft lesson in the internal preview. The official app shows only published lessons, so it shows none of these.
- Sound: draft machine voice for the preview only. Official sound is recorded by a person (DR-002, `docs/audio/README.md`).

## Waiting for a person
- Review of the 19 drafts: `HUMAN_REVIEW_PACKAGE.md`.
- L00-07, capital letters: needs the handwriting-style decision.
- The rest of Stage 02 and Stages 03 to 05: they need new letter-sound codes. The order of codes must be approved before those lessons are written. The form for Stage 02 is ready: `docs/decisions/PROPOSAL-003-stage-02-codes.md`.
- Mastery thresholds, the language of spoken instructions, and own writing in the official app.

## Rebuild and check
```bash
npm run draft:content
```
```bash
npm run draft:build
```
```bash
npm run draft:share
```
The lessons are written in `tools/content-authoring/*.py`. The JSON in `content-drafts/` and the Markdown in `docs/curriculum/` are generated: never edit them by hand.
