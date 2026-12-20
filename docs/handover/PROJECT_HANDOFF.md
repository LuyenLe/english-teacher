# Project Handoff — English Teacher literacy content (DRAFT)

## State
- Authorized by PO mission (DR-001). All content `draft`; nothing approved/published; baseline untouched.
- Authored: 13 lessons (S00: 4, S01: 7, S02: 2), 296 exercises (all with key or rubric), 9 passages/captions GPC-checked, 26 writing activities, 9 rubrics, 233 asset slots (all MISSING).
- Learner path: continuous S00 → S01 (complete at lesson level) → S02 partial (sh/ch; ck ff ll ss zz). S02 rest and S03–S07 exist only as map (`LITERACY_CURRICULUM_MAP.md`, 91 planned lessons, 13 authored).
- Automated gates A–E pass for 13/13; Gate F (human) pending for all. Lessons passing ALL gates: 0.

## BLOCKED
- No audio or images exist (109 exercises need audio).
- No expert/human approval.
- Engine does not implement `short_written_response` (B1) or audio slots (B3).
- Open PO decisions: mastery thresholds, handwriting style, instruction language for pre-readers, GPC order approval.

## Regenerate / verify
```bash
python3 tools/content-authoring/build.py --check
python3 tools/content-authoring/validate.py --json docs/qa/validation_report.json
python3 tools/content-authoring/render.py
```
JSON in `content/` is the source of truth (built from `tools/content-authoring/*.py`); Markdown under `docs/curriculum` and `docs/qa` is generated — edit the scripts, not the generated docs.

## Next steps
1. Human review via `HUMAN_REVIEW_PACKAGE.md`.
2. PO decisions; commission audio/images under a licence.
3. Engineering: content importer + rubric/audio support.
4. Continue Phase 4: S02 remaining lessons, then S03+ only after S01–S02 are reviewed.
