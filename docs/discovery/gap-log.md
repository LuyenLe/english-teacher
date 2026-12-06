# Gap Log — S0 Discovery

Gap = mâu thuẫn giữa hai trích dẫn, hoặc thông tin cần biết nhưng không có ở nguồn nào (Missing information). Trích dẫn lấy nguyên văn từ spec v1.0 (`docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md`) trừ khi ghi khác. Mọi giá trị chưa có nguồn được ghi `UNKNOWN`; Factory không đề xuất con số cho điều thuộc quyền PO.

Mức: **Blocker** = chặn Planning của ít nhất một Task Unit (hoặc cổng G0) cho đến khi PO quyết; **Major** = cần PO quyết trước khi TU liên quan đạt Readiness nhưng có thể làm việc không phụ thuộc trước; **Minor** = làm rõ khi tiện.

| ID | Loại | Mức | Chặn |
|---|---|---|---|
| GAP-01 | Missing information | Blocker | G0, mọi TU |
| GAP-02 | Missing information | Blocker | G0, mọi TU chạm FR/AC |
| GAP-03 | Open decision | Blocker | TU-01 (gate chi phí), TU-08 |
| GAP-04 | Mâu thuẫn | Blocker | TU-05 (phần short written response), TU-02 |
| GAP-05 | Missing information | Blocker | TU-06, TU-05 (scoring), TU-02 |
| GAP-06 | Mơ hồ | Major | TU-03, TU-04 |
| GAP-07 | Mơ hồ | Major | TU-02, TU-03 |
| GAP-08 | Mâu thuẫn | Major | TU-02, TU-04 |
| GAP-09 | Mâu thuẫn | Major | TU-02, TU-06 |
| GAP-10 | Missing information | Major | TU-02, TU-03 |
| GAP-11 | Open decision | Blocker | TU-01, TU-06 |
| GAP-12 | Open decision | Major | TU-06, TU-08 (public launch) |
| GAP-13 | Missing information | Major | TU-07 |
| GAP-14 | Mâu thuẫn | Major | TU-02 |
| GAP-15 | Missing information | Blocker | TU-07 (E2E), TU-08, DOD-01, DOD-02 |
| GAP-16 | Missing information | Major | TU-02, TU-03 |
| GAP-17 | Missing information | Major | TU-02 |
| GAP-18 | Mơ hồ | Minor | TU-04, TU-05 |
| GAP-19 | Missing information | Major | TU-07 |
| GAP-20 | Missing information | Major | TU-00 |
| GAP-21 | Open decision | Major | TU-03 |
| GAP-22 | Missing information | Minor | G0 |

## Chi tiết

### GAP-01 — Spec ở trạng thái Draft, chưa có yêu cầu nào được PO duyệt (Blocker)
- Trích 1 (SPEC dòng 5): "Version 1.0 \| Draft for AI Factory execution \| 01 December 2026".
- Trích 2 (D03, Rev 2.3): "Approved requirement | Có ID, có nguồn, có acceptance criterion kiểm thử được, PO đã duyệt | Chỉ PO | Có".
- Hệ quả: toàn bộ 109 mục registry không có mục nào Approved; theo D03 không mục nào được dùng để code.
- Cần: PO duyệt registry ở G0 (Q-01).

### GAP-02 — Không có acceptance criterion kiểm chứng được gắn với từng FR; không có nhãn Must/Should/Could (Blocker)
- Trích 1 (SPEC §4 FR-10): "Tìm lesson title và vocabulary đã index; breadcrumbs và previous/next; không lộ nội dung draft hoặc QA notes." (không có điều kiện đúng/sai đo được).
- Trích 2 (SPEC §11): "Stage pathway đúng thứ tự; published lesson load từ structured content; draft/blocked không học được." (gạch đầu dòng chung, không đánh số, không trỏ về FR nào).
- Hệ quả: R3 (kiểm chứng được) không đạt cho mọi FR; mức ưu tiên UNKNOWN. Factory chỉ có thể soạn AC nhãn `[ĐỀ XUẤT]`/`ac_proposed`, R3 chỉ đạt khi PO duyệt.
- Cần: Q-01.

### GAP-03 — Stack, persistence, hosting, chi phí định kỳ, ngân sách chưa quyết (Blocker)
- Trích 1 (SPEC §9): "AI Factory phải đề xuất frontend, backend/database hoặc local-first, authentication, hosting và recurring cost, asset storage, test stack trước khi code."
- Trích 2 (SPEC §14): "Hosting/budget: đề xuất lựa chọn và chi phí; không tự đăng ký dịch vụ trả phí."
- Trích 3 (SPEC Phụ lục A): "Stack, authentication, hosting, age range, UI language, budget và mastery thresholds vẫn là quyết định mở."
- Giá trị ngân sách / trần chi phí: UNKNOWN. Cần: Q-04.

### GAP-04 — Short written response: không rõ ai/chấm thế nào trong MVP (Blocker)
- Trích 1 (SPEC FR-04): "MVP hỗ trợ single choice, multiple select, matching, ordering, fill-in/typed answer, listen-and-select (nếu có audio được duyệt), đọc passage và trả lời, short written response theo rubric."
- Trích 2 (SPEC FR-05): "Bài viết mở dùng checklist/rubric; AI feedback nếu có chỉ hỗ trợ, không tự gán điểm chính thức."
- Trích 3 (SPEC §3): vai trò chỉ gồm Learner, Content administrator, AI Factory; "Content administrator" được mô tả là "có quyền import/publish nội dung đã duyệt, audio và hình" (không có vai trò chấm bài).
- Trích 4 (SPEC §7 Attempt): "Attempt: attempt_id, learner_id, exercise_id, submitted_answer, is_correct, score, feedback_id, created_at." (`is_correct`/`score` giả định có người/quy tắc quyết định).
- Rubric nội dung và nguồn rubric: UNKNOWN. Cần: Q-02.

### GAP-05 — Quy tắc mastery, review recommendation, scoring, retry_policy: không có (Blocker)
- Trích 1 (SPEC FR-08): "Lưu learner ID, stage/lesson status, last activity, attempts, score, mastery state và review recommendation nếu có rule được duyệt."
- Trích 2 (SPEC Hành trình C): "làm lại → cập nhật tiến độ theo rule deterministic." — quy tắc đó không được định nghĩa ở nơi nào.
- Trích 3 (SPEC §14): "Lesson content/answers/mastery: chỉ dùng nội dung, đáp án và mastery rules đã duyệt."
- Mastery threshold, giá trị `mastery_state`, công thức `score`/`best_score`, nội dung `retry_policy`, quy tắc chọn mục ôn: UNKNOWN. Cần: Q-03.

### GAP-06 — Stage/lesson không published: "ẩn" hay "đánh dấu unavailable" (Major)
- Trích 1 (SPEC Hành trình D): "ẩn hoặc đánh dấu unavailable → không trình bày placeholder như bài học thật."
- Trích 2 (SPEC FR-01): "Hiển thị Stage 00–07 theo thứ tự; tên, mô tả, trạng thái và tiến độ."
- Hai trích dẫn cho kết quả khác nhau (ẩn hoàn toàn so với hiển thị trạng thái) đối với stage không published; cần PO chọn.

### GAP-07 — Ý nghĩa của `prerequisites` và việc mở stage (Major)
- Trích 1 (SPEC §7 Stage): "Stage: stage_id, title, description, order, status, curriculum_version, prerequisites."
- Trích 2 (SPEC §14): "Stage progression: mặc định mở stage published; không khóa cứng nếu chưa được duyệt."
- Trường `prerequisites` tồn tại nhưng hành vi (cảnh báo, khóa, chỉ thông tin) không được nêu; kiểu dữ liệu của `prerequisites`: UNKNOWN.

### GAP-08 — Metadata audio/hình: FR và schema Asset không khớp; giá trị qa_status chưa định nghĩa (Major)
- Trích 1 (SPEC FR-06): "Metadata: asset ID, target text/phoneme, locale, voice, source/creator, license, version, QA status, transcript match."
- Trích 2 (SPEC §7 Asset): "Asset: asset_id, asset_type, uri, mime_type, locale, target, source, creator, license, version, qa_status, transcript_match." (không có `voice`).
- Trích 3 (SPEC FR-07): "Metadata gồm target phoneme/contrast, locale, creator/source, license, version, QA status." (tên `target` ở schema so với "target phoneme/contrast" và "target text/phoneme").
- Tập giá trị hợp lệ của `qa_status` và `license`: UNKNOWN (FR-06 chỉ nêu "Chỉ QA approved mới là audio tham chiếu").

### GAP-09 — Mô hình dữ liệu thiếu thực thể/trường mà FR yêu cầu (Major)
- Trích 1 (SPEC FR-09): "Cho phép học lại, retry và danh sách ôn từ lỗi đã ghi nhận."
- Trích 2 (SPEC §7 LearnerProgress): "LearnerProgress: learner_id, lesson_id, status, attempts, best_score, last_score, last_activity, mastery_state." (không có stage status, review recommendation, danh sách lỗi).
- Trích 3 (SPEC §7 Attempt/Exercise): Attempt có "feedback_id", Exercise có "feedback" — không có thực thể Feedback nào được định nghĩa; FR-08 yêu cầu "stage/lesson status" nhưng bảng chỉ có theo `lesson_id`.
- Cần PO/Factory quyết có mở rộng schema "tối thiểu" hay không (spec: "Schema tối thiểu").

### GAP-10 — Nguồn dữ liệu "vocabulary đã index" không có (Major)
- Trích 1 (SPEC FR-10): "Tìm lesson title và vocabulary đã index".
- Trích 2 (SPEC §7): danh sách thực thể (Stage, Lesson, ContentBlock, Exercise, Asset, LearnerProgress, Attempt) không có Vocabulary hoặc index từ vựng.
- Vocabulary lấy từ đâu, ai duyệt: UNKNOWN.

### GAP-11 — Account/auth và bảo vệ admin/import chưa quyết (Blocker)
- Trích 1 (SPEC §14): "Account: mặc định một learner profile; local persistence chỉ khi công bố rõ không sync."
- Trích 2 (SPEC §10 Security): "validate input; bảo vệ admin/import; không để secrets trong repo."
- Trích 3 (SPEC §9): yêu cầu đề xuất "authentication" trước khi code.
- Cách "bảo vệ admin/import" khi chỉ có một learner profile/local persistence, và có hay không cần đăng nhập: UNKNOWN. Cần: Q-05.

### GAP-12 — Nhóm tuổi, quyền riêng tư, phạm vi pilot (Major)
- Trích 1 (SPEC §3 Learner): "Trẻ em hoặc người lớn mới học".
- Trích 2 (SPEC §14): "Age/privacy: xác nhận nhóm tuổi và yêu cầu dữ liệu trẻ em trước public launch." và "Pilot: private/self-use trước; public release là quyết định riêng."
- Nhóm tuổi mục tiêu và yêu cầu pháp lý: UNKNOWN. Không chặn TU-00..TU-05 trong pilot private; chặn public launch.

### GAP-13 — NFR không đo được; thiết bị/trình duyệt hỗ trợ không nêu (Major)
- Trích 1 (SPEC §10 Performance): "shell và nội dung đầu tiên tải tốt trên mạng di động thông thường."
- Trích 2 (SPEC FR-11): "contrast phù hợp" ; SPEC §11: "accessibility smoke tests; production build pass; không lỗi console critical."
- Ngưỡng thời gian tải, loại mạng, mức tương phản (tiêu chuẩn tham chiếu), trình duyệt/thiết bị tối thiểu, định nghĩa "console critical": UNKNOWN.

### GAP-14 — Versioning không nhất quán (Major)
- Trích 1 (SPEC §7): "ID ổn định, duy nhất; mọi content có content_version."
- Trích 2 (SPEC §7 Stage): "Stage: stage_id, title, description, order, status, curriculum_version, prerequisites." (không có `content_version`; Exercise cũng không có trường version).
- Quan hệ `curriculum_version` và `content_version`: UNKNOWN.

### GAP-15 — Không có nội dung/đáp án/audio đã duyệt để chạy end-to-end (Blocker)
- Trích 1 (SPEC §13 DoD 1): "Learner hoàn thành vòng học tập end-to-end bằng approved sample content."
- Trích 2 (SPEC Phụ lục A): "Các lesson PDF hiện tại chưa được coi là lesson bank production-ready."
- Trích 3 (SPEC §12 TU-02): "Schema, fixtures synthetic, validator; không tạo lesson thật." và SPEC §3: AI Factory "Không tự sáng tác, diễn đạt lại, dịch, sửa hoặc bổ sung nội dung giáo dục".
- Không có nội dung mẫu đã duyệt nào được cung cấp; ai cung cấp, định dạng, phạm vi và thời điểm: UNKNOWN. Cần: Q-06. Không chặn TU-02..TU-06 làm bằng fixtures synthetic.

### GAP-16 — Nguồn đề cương Stage 00–07 (PDF) không được cung cấp (Major)
- Trích 1 (SPEC §15): "Không nhầm PDF curriculum outline với lesson bank hoàn chỉnh."
- Trích 2 (SPEC §2): "Lộ trình hiện tổ chức thành Stage 00–07. Đây là bản đồ cấp cao, không thay thế nội dung lesson đã được duyệt."
- PDF được nhắc tới nhưng không có trong đầu vào S0; tiêu đề/mô tả chính thức của từng Stage (spec chỉ có mô tả một dòng): UNKNOWN. Cần: Q-07.

### GAP-17 — Quy trình content QA/phê duyệt và người duyệt không định nghĩa (Major)
- Trích 1 (SPEC §7): "Published lesson phải qua schema validation và content QA."
- Trích 2 (SPEC §7): "Không ghi đè phiên bản đã duyệt âm thầm; lưu source và approval status."
- Tiêu chí content QA, người/vai trò duyệt, tập giá trị approval status: UNKNOWN.

### GAP-18 — Yêu cầu có điều kiện không nêu tiêu chí điều kiện (Minor)
- Trích 1 (SPEC FR-06): "chỉnh tốc độ nếu khả thi."
- Trích 2 (SPEC FR-04): "listen-and-select (nếu có audio được duyệt)".
- Ai quyết "khả thi", và hành vi khi audio chưa được duyệt, chưa nêu.

### GAP-19 — Test stack và "critical acceptance tests" không định nghĩa (Major)
- Trích 1 (SPEC §13 DoD 6): "Tất cả critical acceptance tests pass."
- Trích 2 (SPEC §11): "Unit tests cho schema, checking, progress; integration tests lesson/submission; E2E first visit/continue/review." (không phân loại cái nào là critical; không có ngưỡng độ phủ).
- Tập critical và ngưỡng: UNKNOWN.

### GAP-20 — Baseline spec không nằm trên nhánh `integration`; so khớp repo–spec chưa thể làm (Major)
- Trích 1 (SPEC Phụ lục A): "AI Factory phải nêu mọi xung đột giữa repository hiện tại và đặc tả trước khi thay đổi kiến trúc."
- Quan sát (git, S0): `origin/integration` (37eebe4) chỉ chứa `README.md`; file `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md` có ở `origin/main` nhưng không có ở `origin/integration`. Registry này trích spec từ bản trên `origin/main`; bản đó được giữ ở dạng untracked, không đưa vào commit S0 (không sửa/di chuyển spec).
- Cần PO xác nhận bản spec baseline chính thức và cách đưa vào `integration` (Q-01 mục phụ).

### GAP-21 — Ngôn ngữ UI và brand chưa chốt (Major)
- Trích (SPEC §14): "UI language/brand: chưa chốt; không tự tạo brand identity."
- Ngôn ngữ giao diện (spec viết bằng tiếng Việt, nội dung học là tiếng Anh): UNKNOWN.

### GAP-22 — "Chủ dự án" chưa được xác định là người duyệt nào (Minor)
- Trích (SPEC §9/§10/§14): "chủ dự án chấp thuận", "chủ dự án duyệt"; trong D03 thẩm quyền là "PO".
- Quan hệ chủ dự án = PO, và có hay không người duyệt nội dung giáo dục riêng: UNKNOWN.
