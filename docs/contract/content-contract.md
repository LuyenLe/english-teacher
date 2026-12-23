# Content contract (TU-02, draft 1.0.0-draft) (do Claude tạo)

- Schema: `packages/content-schema/src/schemas.ts` (Zod 4, `z.strictObject`); validator: `packages/content-schema/src/validate.ts`; CLI: `npm run validate-content -- <file|dir>`.
- 7 thực thể (spec §7): Stage, Lesson, ContentBlock (nhúng trong `Lesson.blocks`), Exercise, Asset, LearnerProgress, Attempt. Vỏ file `ContentBundle` (`data_class`, `placeholder`, `label`, `qa_approved_lessons`) không phải thực thể.
- Luật validator (mã lỗi): SCHEMA, DUPLICATE_ID, DANGLING_REF, MISSING_ASSET, MISSING_ANSWER_KEY, BAD_ANSWER_KEY, BAD_OPTIONS, BAD_ITEMS, BAD_ACCEPTED_ANSWERS, PUBLISHED_WITHOUT_QA, FR04_NOT_IMPLEMENTED, IS_CORRECT_WITHOUT_KEY, LABEL.
- Ràng buộc CEO: `score`/`best_score`/`last_score` thô, nullable; `scoring`/`retry_policy` chỉ null/UNKNOWN; `mastery_state` chỉ `not_evaluated`; `is_correct` null nếu bài không có answer key; FR-04 short written response không triển khai.
- Fixture: `tests/fixtures/valid/*` (synthetic, placeholder, không nội dung giáo dục); `tests/fixtures/invalid/*` dùng cho CLI.
- Còn thiếu: xem `gaps.md`.
