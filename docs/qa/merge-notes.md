# TU-07 merge notes (do Claude tạo)

Nhánh `claude/tu-07-a1-qa-hardening` tạo từ đầu `origin/claude/tu-06-a1-progress-review` (d705e5fd1220fc4f657dba25d11e023d7efb6d0f, đã xác nhận bằng `git rev-parse`), rồi
`git merge --no-ff origin/claude/tu-04-a1-lesson-player` (1a67d0742110b118563feea439388b5077d16dda, đã xác nhận). Không rebase, không force-push.
Quyết định vận hành "TU-07 hai cha" (Decision Log, 06/12/2026): hợp nhất tối thiểu, ghi từng xung đột.

Commit hợp nhất: `merge(TU-07): hợp nhất origin/claude/tu-04-a1-lesson-player vào chuỗi TU-06`.

## Xung đột (3 tệp) và cách giải

| Tệp | Xung đột | Cách giải (cơ học, giữ cả hai phía) |
|---|---|---|
| `apps/web/src/App.tsx` | Khối import: TU-06 thêm import `ExercisePages`, `ProgressPages`, `progress/strings`, `progress/singleton`; TU-04 thêm `import { LessonBlocks } from "./player/LessonPlayer"` ngay cùng vị trí | Giữ cả hai nhóm import. Thân `LessonPage` (TU-04 dùng `<LessonBlocks>`), `Shell`/`App` (TU-06 thêm route review/exercises/exercise, nav Review, `recordLessonVisit`) git tự hợp nhất không xung đột; không sửa logic |
| `apps/web/src/styles.css` | Cả hai thêm quy tắc CSS ngay sau cùng một dòng (TU-06: `.sr-only`, `table`, `th, td`; TU-04: `.slot`, `.steps`, `.player ...`) | Giữ cả hai nhóm quy tắc, không bộ chọn nào trùng |
| `docs/contract/gaps.md` | Cả hai thêm mục cuối tệp (TU-05/TU-06 E-*, P-* và TU-04 T4-*) | Giữ cả hai, thêm một dòng trống giữa các mục |

Tự hợp nhất không xung đột (đã kiểm sau hợp nhất): `apps/web/src/router.ts` (TU-04 không đổi tệp này; Verifier cảnh báo xung đột không xảy ra), `apps/web/src/i18n/strings.ts`, `content/synthetic/pathway-fixture.json`, `tests/e2e/shell.spec.ts`, `tests/ui/shell.test.tsx`.

## Kiểm sau hợp nhất
- `npm run typecheck`: 0 lỗi; `vitest`: 113/113 ngay sau hợp nhất (trước khi thêm test TU-07); không phải đổi hành vi của TU-04/05/06 để hợp nhất.
- Quan sát tích hợp (không sửa, thuộc phạm vi TU sau): block `exercise` trong lesson player (TU-04, T4-3) vẫn chỉ hiện "chưa triển khai", chưa nhúng `ExercisePlayer` (TU-05, E-11); lesson và bài tập nối qua route `#/exercises` / `#/exercise/:id`. Đây là khoảng trống tích hợp, không phải xung đột hợp nhất.
- Fixture: `ex-synth-1` (đã có trong `pathway-fixture.json`, được block `a1-exercise` tham chiếu) chưa tồn tại trong `exercise-fixture.json`. TU-07 thêm bản sao tổng hợp có nhãn của `ex-synth-1` vào `exercise-fixture.json` để liên kết exercise–lesson (P-3) chạy được trong E2E. Chỉ fixture, không nội dung giáo dục thật.
