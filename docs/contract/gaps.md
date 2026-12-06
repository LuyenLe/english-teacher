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

## TU-05 (Exercise engine) — bổ sung (do Claude tạo)

Schema TU-02 KHÔNG bị sửa. Các định dạng dưới đây là [ĐỀ XUẤT] của Builder, chờ PO duyệt; engine chỉ cài theo đúng đó, không suy diễn thêm.

| Mã | Còn thiếu / chưa quyết | Cách xử lý tạm trong TU-05 |
|---|---|---|
| E-1 (Q-5) | Định dạng `answer_key` theo loại bài | matching: `items`=nhãn trái, `options`=lựa chọn phải, key `"<chỉ số item>:<option id>"`, bài nộp là object `{"<chỉ số>":"<option id>"}`. ordering: `answer_key` = chuỗi đúng, là hoán vị của `items`. typed_answer: key = đáp án chuẩn. choice/listen/passage: key = tập option id (so khớp theo tập, không theo thứ tự) |
| E-2 | Quy tắc chuẩn hoá typed answer (trim, hoa/thường, dấu) | Chỉ so khớp chính xác sau chuẩn hoá Unicode NFC. Biến thể chỉ được nhận khi nằm trong `accepted_answers` (FR-05). Chính sách trim/hoa-thường: UNKNOWN |
| E-3 (G-07) | Quy tắc chọn feedback nào cho đúng/sai | UNKNOWN. UI hiển thị toàn bộ `Exercise.feedback` sau khi nộp; `Attempt.feedback_id` chỉ ghi khi bài có đúng 1 feedback, ngược lại null. Engine không soạn nội dung phản hồi |
| E-4 | passage_response: vị trí văn bản passage; dạng trả lời | Không có trường passage: chỉ có `prompt`. Có `options` thì chấm như lựa chọn, không có thì chấm như typed_answer. Passage dài/audio gắn qua ContentBlock là việc TU-04 |
| E-5 (G-09, B3) | listen_and_select cần audio đã duyệt; Exercise không có `asset_refs` (Q-6) | Ô audio để trống, hiển thị "không có audio"; việc chấm vẫn xác định theo key. Không có asset nào được phát |
| E-6 (Q-4) | `retry_policy` và `scoring` UNKNOWN | Không giới hạn số lần thử, không đếm, mỗi lần nộp hợp lệ là một Attempt; `score` luôn null; không tổng hợp |
| E-7 | Bài nộp không hợp lệ (rỗng, id lạ, thiếu mục) | Bị từ chối bằng mã `INVALID_SUBMISSION`, không tạo Attempt (vì không phải một lần làm bài chấm được). Cần PO xác nhận |
| E-8 | Bài thiếu `answer_key` | `is_correct` = null (`not_checkable`), vẫn ghi Attempt. Validator TU-02 vốn đã từ chối bài như vậy khi nạp bundle |
| E-9 | Thứ tự hiển thị items của ordering | Giữ thứ tự authored, không xáo ngẫu nhiên (xác định). Hệ quả: nếu thứ tự authored trùng đáp án thì bài hiển thị sẵn đáp án; tác giả nội dung phải tránh |
| E-10 | Ranh giới persistence | TU-05 chỉ có `AttemptRepository` (interface) + `InMemoryAttemptRepository`. IndexedDB, LearnerProgress, resume, review thuộc TU-06. UI demo dùng bản in-memory nên reload sẽ mất attempt (đúng phạm vi) |
| E-11 | Tích hợp vào lesson player | `ExercisePlayer` là component độc lập; TU-04 (song song) gắn vào block `exercise`. Route `#/exercises`, `#/exercise/:id` chỉ dùng fixture `content/synthetic/exercise-fixture.json` để thử |
| E-12 | short_written_response (G-04, CEO Q-02) | Từ chối bằng `FR04_NOT_IMPLEMENTED`, không form, không rubric, không Attempt |
