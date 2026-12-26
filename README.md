# english-teacher
English Teacher – A structured literacy learning platform for children, from alphabet and phonics to reading comprehension and independent writing.

## Learning app (draft)
`apps/learn` holds the full course: 96 draft lessons with stories, films, review and a parents' corner. See `apps/learn/README.md`.

## Two builds
| | Official app | Internal draft preview |
|---|---|---|
| Run | `npm run build`, `npm run preview` | `npm run draft:build`, `npm run draft:preview` |
| Content | synthetic test fixtures only | 23 AI-written draft lessons (Stage 00–02), **not approved, not for children** |
| Sound and pictures | approved files only (none yet) | draft machine voice and own drawings |

The two differ in one file: `apps/web/src/content/source.ts`.

## Where things are
- Product: `docs/product/` (audit, experience architecture), latest checkpoint in `docs/checkpoints/`.
- Draft lessons: written in `tools/content-authoring/`, generated into `content-drafts/` (`npm run draft:content`), never edited by hand there. Review sheets: `docs/curriculum/`.
- Draft sound: `docs/qa/DRAFT_AUDIO_REPORT.md`; the machine voice is for the preview only. Official sound is recorded by a person: `docs/audio/README.md`.
- Tests: `npm test`, `npm run test:e2e`, and `node tools/draft-import/walk.mjs`, which does every draft lesson the way a learner would. Results: `docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`.

Nothing in this repository is approved or published lesson content.
