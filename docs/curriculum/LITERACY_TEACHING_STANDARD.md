# Literacy Teaching Standard (DRAFT — PROPOSAL)

Scope: reading and writing literacy, Stage 00–07, en-US. Labels: SPEC / PO AUTHORIZATION / PROPOSAL / ASSUMPTION. Evidence labels used for sources: *curriculum requirement*, *evidence-based practice*, *authoring recommendation*, *unverified assumption* (see `CURRICULUM_SOURCE_REGISTER.md`; sources were cited from author knowledge and **not re-verified online**).

## 1. Approach
1. **Systematic synthetic phonics** — graphemes taught in a fixed cumulative order; learners blend to read and segment to spell. (evidence-based practice; order = authoring recommendation)
2. **Explicit instruction, gradual release** — I do (explanation/worked example) → we do (guided practice) → you do (independent practice). (evidence-based practice)
3. **Cumulative review** — each lesson opens with a review of earlier GPCs/words.
4. **Decodable text** — a learner-read passage uses only GPCs already taught, plus marked tricky words taught earlier. Checked by `gpc_check.py`.
5. **Reading and spelling are paired** — decoding and encoding (dictation, build-the-word) in the same lesson.
6. **Comprehension from the start** — even short captions/passages get literal and sequence questions.
7. **Writing grows from letter → word → sentence → connected text** (Stage 07 organization and editing).

## 2. Rules for content authors
- Do not use a word whose GPC is not yet introduced, except a marked tricky word taught earlier.
- Instructions, feedback and explanations are **teacher voice**: they are not decodable text and are not GPC-checked, but must be short, plain en-US.
- Teach one new GPC family per lesson step; keep new items small.
- No speed-based scoring; no timed tasks in Stage 00–02.
- Pure-sound pronunciation: avoid adding a schwa to stop sounds where possible. Notation in IPA is for reviewers only; learners see letters and keyword words.
- Audio must be QA-approved reference audio; never scraped from dictionaries.
- Culturally neutral names and settings; no brands; no scary or age-inappropriate topics.

## 3. Assessment
- Objective items: deterministic answer key. Open writing: stage-specific rubric, human or learner self-check; AI does not give an official score.
- Thresholds in lessons are PROPOSAL only (mastery thresholds are an open decision in the spec).

## 4. Not in scope
General English, speaking/conversation, workplace/QA English, test preparation, CEFR mapping.
