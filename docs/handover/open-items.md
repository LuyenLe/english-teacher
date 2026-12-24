# Defect, gaps còn mở và câu hỏi chờ PO (bản nháp)

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

Operational pilot – no Factory Acceptance claim. Chi tiết gốc: `../qa/TU-07-qa-summary.md` mục 6-7, `../contract/gaps.md`.

## A. Defect và quan sát đang mở (chưa sửa)
| Mã | Mức | Mô tả | Về TU |
|---|---|---|---|
| DEF-TU07-01 | Minor | Trang "bài tập không tìm thấy" (`ExercisePage`) không có `<h1>`; axe `page-has-heading-one` (moderate) | TU-05 |
| DEF-TU07-02 | Minor | Không có favicon: mỗi lần tải Chrome ghi lỗi console 404 `/favicon.ico` (E2E bỏ qua đúng thông báo này) | TU-03 |
| OBS-1 | Khoảng trống tích hợp (đã giải một phần ở TU-09) | Gốc: block `exercise` trong player là stub (T4-3); `ExercisePlayer` chưa nhúng vào lesson (E-11); shell không có liên kết nav tới `#/exercises`. Đã giải ở TU-09 (CEO quyết định A1, [APPROVED]): khối `exercise` có liên kết "Open exercise" tới `#/exercise/:id` (không nhúng, không đổi cách chấm). Còn mở: nav chung tới `#/exercises` | Đã xử lý ở TU-09; phần nav còn chờ PO/TU tích hợp |
| OBS-2 | Môi trường | `npx playwright test` ngay sau lần chạy trước từng báo "webServer was not able to start"; chạy lại sau vài giây pass. Nguyên nhân UNKNOWN | - |
| Không có defect critical/major trong phạm vi đã kiểm | | | |

## B. Minor đã nêu, không sửa
- TU-03 m-3: telemetry cây dev UNKNOWN.
- TU-04: schema chấp nhận trùng `order`; alt ảnh là placeholder; vị trí block không lưu (T4-5).
- TU-05: (E-2, E-3 đã được CEO duyệt 06/12 và triển khai ở TU-10: chuẩn hóa typed_answer; chọn feedback riêng/chung); ordering giữ thứ tự authored (E-9).
- TU-06 #5: chưa xử lý `versionchange`/`blocked` của IndexedDB; race giữa nhiều tab chưa khóa; migration schema (P-8). `attempts` trong LearnerProgress có thể thấp hơn số attempt thật nếu cập nhật progress lỗi (chưa có đối soát).

## C. Gaps hợp đồng nội dung (`../contract/gaps.md`)
| Nhóm | Mã | Chủ đề |
|---|---|---|
| G- | G-05, G-06, G-07 | Vocabulary index; grapheme scope/exception-word metadata; feedback không phải thực thể |
| Q- (TU-02) | Q-1..Q-15 | Approval của lesson/answer key, rubric, scoring/retry_policy, định dạng answer_key, liên kết block-exercise, enum, `content_version` cho Exercise, luật asset approved, `mastery_state`, FR-04, PDF outline, nguồn discovery |
| E- (TU-05) | E-1..E-12 | Định dạng answer_key, chuẩn hóa typed answer, chọn feedback, passage, audio listen, retry/scoring, bài nộp không hợp lệ, thiếu answer_key, thứ tự ordering, ranh giới persistence, tích hợp player, FR-04 |
| P- (TU-06) | P-1..P-9 | Resume, quy tắc completed, liên kết exercise-lesson, score null, review, learner_id, không IndexedDB, migration, xuất/nhập |
| T4- (TU-04) | T4-1..T4-5 | Audio, ảnh thật/alt, block exercise stub, Minor TU-03, vị trí block |
Gaps/blockers của S0 (GAP-xx, B-01..B-06): xem `docs/discovery/*` ở PR #3. G-01 (nội dung đã duyệt) là BLOCKED và chặn DoD #1.

## D. Câu hỏi/quyết định chờ PO ([PENDING])
| # | Câu hỏi | Mã | Mặc định tạm thời trong code |
|---|---|---|---|
| 1 | Cung cấp nội dung giáo dục đã duyệt (tối thiểu 1 stage, 1 lesson đủ block và các loại bài có answer key) và chấp nhận "Product BLOCKED" khi chưa có | G-01 | Chỉ fixture có nhãn |
| 2 | Chuẩn hóa `typed_answer` (trim, hoa/thường, dấu) | E-2 | [APPROVED 06/12, TU-10] trim, gộp khoảng trắng, không phân biệt hoa/thường, giữ dấu câu |
| 3 | Quy tắc chọn feedback khi đúng/sai | E-3, G-07 | [APPROVED 06/12, TU-10] ưu tiên feedback riêng của đáp án sai (`for_wrong_answer`, [ĐỀ XUẤT] tên trường) nếu nội dung đã duyệt có, ngược lại feedback chung; nội dung thật vẫn BLOCKED (G-01) |
| 4 | Quy tắc `completed` của lesson và "lesson tiếp theo" | P-2 | ĐÃ GIẢI phần `completed` ở TU-09 (CEO quyết định A4, [APPROVED]): `completed` khi người học chủ động bấm "Hoàn thành" sau khi xem hết khối, không phụ thuộc điểm. "Lesson tiếp theo" vẫn không gợi ý |
| 5 | Xuất/nhập tiến độ cục bộ | P-9, ADR Q-A1 | [APPROVED 06/12, TU-11] chỉ xuất JSON, do người học bấm nút trên màn Ôn lại; KHÔNG có nhập (để sau). Định dạng `english-teacher.progress-export` v1 là [ĐỀ XUẤT] chờ PO |
| 6 | Ngưỡng hiệu năng (G-10) và chuẩn a11y (G-11) | G-10, G-11 | [APPROVED 06/12, TU-11] WCAG 2.1 AA; màn đầu tương tác <= 3 giây (Android tầm trung, 4G, tải lạnh). Mới có bằng chứng MÔ PHỎNG và axe + kiểm tay đã ghi (docs/qa/TU-11-*.md); CHƯA đo trên thiết bị thật, CHƯA có tuyên bố tuân thủ WCAG |
| 7 | Ngôn ngữ UI chính thức (Việt/Anh/song ngữ) | B6 (G-13) | [APPROVED 06/12, TU-11] UI tiếng Việt (mặc định), nội dung học tiếng Anh (gắn `lang="en"`). Còn công tắc en tạm thời; câu chữ nhãn chưa được biên tập duyệt |
| 8 | Tích hợp player-exercise và nav tới `#/exercises` | OBS-1, E-11, T4-3 | Tách riêng |
| 9 | Nhóm tuổi/dữ liệu trẻ em; public release; hosting | spec §14 | Local-only, pilot private |
| 10 | Chuyển ADR-0001 sang Accepted; duyệt schema `1.0.0-draft` (G2) | ADR, G2 | PROPOSED / draft |
| 11 | Có cần `.env.example`/CHANGELOG theo spec §11 | spec §11 | Không có |
| 12 | Hình thức loại bài short written response (hiện blocked) | FR-04, Q-02 | Not implemented |
