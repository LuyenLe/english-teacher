# TU-02 content contract: còn thiếu / chưa quyết (do Claude tạo)

Schema `packages/content-schema` (phiên bản `1.0.0-draft`, chưa đóng; G2 là của CEO) chỉ có đúng 7 thực thể của spec v1.0 §7. Các điểm dưới đây KHÔNG được tự thêm; cần PO/CEO quyết (đổi baseline).

| Mã | Còn thiếu | Cách xử lý tạm trong TU-02 |
|---|---|---|
| G-05 | Vocabulary index (FR-10 tìm từ đã index; không có thực thể Vocabulary) | Không có. Search theo vocabulary chưa thể hiện được |
| G-06 | Grapheme scope, exception-word metadata cho decodable passage | Không có trường; chỉ có thể đặt tạm trong `ContentBlock.metadata` (không validate) |
| G-07 | Feedback không phải thực thể; Attempt có `feedback_id` | `Exercise.feedback` = mảng `{feedback_id, text}` [ĐỀ XUẤT]; validator kiểm `feedback_id` của Attempt tồn tại trong exercise |
| Q-1 | Trạng thái QA/approval của Lesson (spec §7 "lưu source và approval status" nhưng Lesson không có trường) | Vỏ file `qa_approved_lessons` (danh sách ID), không phải thực thể; lesson `published` mà không có trong danh sách bị từ chối |
| Q-2 | Rubric (spec: answer key HOẶC rubric) | Không có rubric (bài cần rubric là FR-04 short written response, not implemented). Mọi exercise cần `answer_key` |
| Q-3 | "Đáp án đã duyệt" của Exercise (approval status của answer key) | Không có trường. Tạm coi "có `answer_key` không rỗng" là điều kiện cho `is_correct` khác null; cần quy tắc duyệt thật |
| Q-4 | Hình dạng `scoring` và `retry_policy` | Chỉ cho `null`/`"UNKNOWN"` (CEO Q-03: không công thức/ngưỡng) |
| Q-5 | Cấu trúc `answer_key` theo loại bài (matching, ordering, passage_response, typed) | `answer_key` là mảng chuỗi; chỉ kiểm chặt cho choice (key ∈ option id). matching/ordering/passage chưa có định dạng; `items`, `options` chỉ kiểm tối thiểu |
| Q-6 | Liên kết ContentBlock loại `exercise` tới Exercise; Exercise tới asset (listen_and_select) | Dùng `metadata.exercise_id` [ĐỀ XUẤT]; Exercise không có `asset_refs` (không thêm trường) |
| Q-7 | Giá trị enum không được spec nêu: `asset_type`, `qa_status`, `ContentBlock.type` (lấy từ FR-03), `LearnerProgress.status`, định dạng ID | Chọn tối thiểu [ĐỀ XUẤT]; cần PO duyệt ở G2 |
| Q-8 | `content_version` cho Exercise (spec "mọi content có content_version") | Exercise không có trường này; chỉ Lesson (`content_version`), Stage (`curriculum_version`), Asset (`version`) |
| Q-9 | Quy tắc audio/ảnh: chỉ QA approved mới là tham chiếu (FR-06/07) | Chưa có luật chặn lesson published dùng asset chưa approved |
| Q-10 | Không có lesson/curriculum thật; Stage 00–07 placeholder (Q-07); DoD-01 chưa đạt (Q-06) | Chỉ fixture synthetic |
| Q-11 | `data_class`, `placeholder`, `label` là vỏ file (không phải thực thể) để gắn nhãn synthetic | Validator bắt buộc nhãn `FIXTURE – NOT EDUCATIONAL CONTENT` cho synthetic |
| Q-12 | `mastery_state` (spec §7) vs CEO "không mastery_state" | Giữ trường vì spec §7, chỉ nhận literal `not_evaluated`; không suy diễn |
| Q-13 | FR-04 short written response | Có tên trong enum chỉ để bị từ chối (`FR04_NOT_IMPLEMENTED`); không engine/rubric |
| Q-14 | PDF lesson / curriculum outline (G-14) | Không có; không đối chiếu |
| Q-15 | Repo `docs/discovery/*` không có trong nhánh cha (nằm ở PR #3) | Không đọc được từ nhánh này; nội dung dựa vào ADR và Decision Log |
