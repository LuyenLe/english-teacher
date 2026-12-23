# DR-001 — Content authoring authorization and scope

Status: RECORDED (not an edit to any baseline document)
Label legend: **SPEC** = stated in `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md`; **PO AUTHORIZATION** = given by the Product Owner in the authoring mission; **PROPOSAL** = authoring recommendation awaiting PO/expert decision; **ASSUMPTION** = unverified, made so work could continue.

## Context
- SPEC: the baseline has no lesson content; English Teacher cannot test the end-to-end learning loop without it.
- SPEC / policy docs (`docs/policy/`): the baseline and the CEO pre-launch authorization say AI Factory does not create educational content ("never delegate to AI: educational content").
- PO AUTHORIZATION: the Product Owner's mission directly authorizes Claude to author **DRAFT / IN_REVIEW** reading-and-writing literacy content for Stage 00–07.

## Decision recorded
1. The mission is treated as a **direct PO authorization that scopes an exception** to the "no educational content" rule, for draft content only.
2. **No baseline document is edited.** The spec and policy documents are unchanged; this record sits beside them.
3. Scope: Reading & Writing literacy only. Not general English, conversation, workplace/QA English, TOEIC/IELTS or CEFR. Stage 00–07 as defined in the spec is kept; no new level system.
4. All content is `draft`. Nothing is moved to `approved` or `published`. Claude-authored content is **not** evidence of expert approval.
5. AI runtime does not judge content. Objective items are scored by deterministic answer key; open writing uses a stage-specific rubric and no AI score.
6. Costs: none incurred. Assets are MISSING slots; no audio scraped, no third-party images used.

## Classification of the main choices
| Item | Label |
|---|---|
| Stage 00–07 names/themes | SPEC |
| Authoring authorization | PO AUTHORIZATION |
| GPC order, pace, tricky-word list | PROPOSAL |
| `x_` extension fields, block-type enum names | ASSUMPTION (spec does not name them) |
| Retry/hint/reveal policy, pass thresholds | PROPOSAL (mastery thresholds are an open spec decision) |
| Vertical print letter formation cues | PROPOSAL (needs handwriting specialist) |
| en-US IPA notation | ASSUMPTION (reviewer notation only; accent variants noted) |

## Open conflicts for the PO
- Confirm that this authorization stands as an exception to the policy rule above, or withdraw it.
- Name the human experts (reading specialist, linguist/phonics, editor) who will approve before any status change.
