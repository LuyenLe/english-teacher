**ENGLISH TEACHER**

**MVP REPOSITORY SPECIFICATION**

Version 1.0 \| Draft for AI Factory execution \| 01 December 2026

Mục đích: đặc tả hệ thống phần mềm MVP để nhà máy AI khảo sát, thiết kế,
triển khai, kiểm thử và bàn giao repository chạy được.

RANH GIỚI QUAN TRỌNG: Đây là đặc tả phần mềm, không trao quyền cho AI tự
biên soạn hoặc chỉnh sửa nội dung giáo dục. Nội dung chỉ được đưa vào
sản phẩm sau khi được phê duyệt.

# 1. Mục tiêu sản phẩm

Xây dựng ứng dụng web tự học đọc và viết tiếng Anh, đưa người học từ nền
tảng ban đầu đến khả năng đọc chính xác, trôi chảy, hiểu văn bản và viết
độc lập. MVP phải chứng minh vòng học tập hoàn chỉnh: chọn lộ trình → mở
bài → học nội dung → nghe audio/xem hình → làm bài tập → nhận phản hồi →
lưu tiến độ → quay lại ôn tập.

# 2. Phạm vi giáo dục và nguyên tắc

Lộ trình hiện tổ chức thành Stage 00–07. Đây là bản đồ cấp cao, không
thay thế nội dung lesson đã được duyệt.

- Stage 00: print awareness và nền tảng bảng chữ cái.

- Stage 01: phonics cơ bản và giải mã CVC.

- Stage 02: digraphs và consonant blends.

- Stage 03: long vowels, silent-e và vowel teams.

- Stage 04: r-controlled vowels, diphthongs và syllables.

- Stage 05: spelling patterns, irregular words và morphology.

- Stage 06: reading fluency, vocabulary và comprehension.

- Stage 07: independent writing, organization và editing.

- Ứng dụng tập trung literacy (đọc và viết); hội thoại, lớp học trực
  tiếp, cộng đồng, speech scoring không thuộc MVP.

- Đọc chính xác và hiểu nội dung quan trọng hơn tốc độ; không thay giải
  mã bằng đoán từ qua tranh/ngữ cảnh.

- Decodable text phải tuân thủ grapheme–phoneme correspondences đã dạy;
  từ ngoại lệ phải được gắn nhãn và dạy rõ.

- General American (en-US) là chuẩn phát âm ban đầu, trừ khi nội dung
  duyệt quy định khác; không chấm sai biến thể giọng hợp lệ.

- Audio chỉ là tài liệu tham chiếu khi có QA và metadata quyền sử dụng.
  Hỗ trợ hình khẩu hình tĩnh; không yêu cầu video.

- AI runtime không được tự quyết định tính đúng đắn của nội dung giáo
  dục.

# 3. Người dùng và vai trò

## Learner

- Trẻ em hoặc người lớn mới học; cùng lộ trình nhưng không trẻ con hóa
  giao diện/ngữ liệu dành cho người lớn.

- Xem lộ trình, học/ôn bài, nghe và phát lại audio, xem hình, làm bài
  tập, nhận phản hồi, theo dõi tiến độ và tiếp tục bài đang học.

## Content administrator

Vai trò nội bộ có quyền import/publish nội dung đã duyệt, audio và hình.
MVP không cần CMS phức tạp; có thể dùng quy trình import dữ liệu có kiểm
soát.

## AI Factory

Chỉ xây phần mềm, schema, công cụ kiểm tra, giao diện và kiểm thử. Không
tự sáng tác, diễn đạt lại, dịch, sửa hoặc bổ sung nội dung giáo dục nếu
chưa có task được phê duyệt riêng.

# 4. Yêu cầu chức năng

## FR-01 — Learning pathway

Hiển thị Stage 00–07 theo thứ tự; tên, mô tả, trạng thái và tiến độ.
Trạng thái: draft / in_review / approved / published / blocked. Chỉ
published được học.

## FR-02 — Lesson catalogue

Hiển thị lesson theo thứ tự đã duyệt, mục tiêu, thời lượng nếu có, trạng
thái và tiến độ. Không tự tạo mục tiêu hoặc thời lượng.

## FR-03 — Lesson player

Hỗ trợ block: giới thiệu/mục tiêu, giải thích, ví dụ, audio, hình tĩnh,
bài tập, tổng kết/đi tiếp. Giữ thứ tự authored; thiếu asset thì hiển thị
trạng thái phù hợp, không thay bằng media không liên quan.

## FR-04 — Exercise engine

MVP hỗ trợ single choice, multiple select, matching, ordering,
fill-in/typed answer, listen-and-select (nếu có audio được duyệt), đọc
passage và trả lời, short written response theo rubric.

## FR-05 — Answer checking

Bài khách quan chấm deterministic theo answer key. Chỉ chấp nhận biến
thể khi metadata cho phép. Không dùng LLM làm giám khảo duy nhất cho
phoneme, spelling hoặc đáp án khách quan. Bài viết mở dùng
checklist/rubric; AI feedback nếu có chỉ hỗ trợ, không tự gán điểm chính
thức.

## FR-06 — Audio

Play/pause/replay; chỉnh tốc độ nếu khả thi. Metadata: asset ID, target
text/phoneme, locale, voice, source/creator, license, version, QA
status, transcript match. Chỉ QA approved mới là audio tham chiếu. Không
scrape website từ điển.

## FR-07 — Static visual assets

Hỗ trợ PNG/JPG/SVG/WebP, gồm hình khẩu hình. Metadata gồm target
phoneme/contrast, locale, creator/source, license, version, QA status.
Không cần video.

## FR-08 — Progress

Lưu learner ID, stage/lesson status, last activity, attempts, score,
mastery state và review recommendation nếu có rule được duyệt. Nếu local
profile thì công bố không đồng bộ đa thiết bị.

## FR-09 — Review

Cho phép học lại, retry và danh sách ôn từ lỗi đã ghi nhận. Chỉ liên kết
về lesson/exercise đã duyệt; không tự tạo bài remedial.

## FR-10 — Search/navigation

Tìm lesson title và vocabulary đã index; breadcrumbs và previous/next;
không lộ nội dung draft hoặc QA notes.

## FR-11 — Responsive/accessibility

Desktop/mobile web; keyboard accessible, focus rõ, semantic
labels/headings, contrast phù hợp, không chỉ dùng màu báo đúng/sai; có
loading/empty/error/unavailable states.

# 5. Ngoài phạm vi MVP

- Video, animation, avatar teacher; live class, chat, community,
  leaderboard.

- Speech recognition, pronunciation scoring hoặc accent grading tự động;
  AI tutor chat mở hoặc tự sinh giáo trình.

- Payment, subscription, ads, marketplace; parent/teacher dashboard,
  classroom management.

- CMS phức tạp, native mobile app, offline-first sync.

- Scraping từ điển hoặc ingest audio không có license.

# 6. User journeys

## A — First visit

Mở app → xem mục tiêu và Stage 00–07 → chọn stage/lesson published → học
→ làm bài → xem kết quả và tiến độ.

## B — Continue learning

Quay lại → tải tiến độ → hiển thị Continue Learning/lesson tiếp theo/ôn
tập → tiếp tục không mất dữ liệu.

## C — Review errors

Mở Review → xem lesson/exercise gắn với lỗi trước → làm lại → cập nhật
tiến độ theo rule deterministic.

## D — Content unavailable

Mở stage thiếu/draft content → ẩn hoặc đánh dấu unavailable → không
trình bày placeholder như bài học thật.

# 7. Content data model

Dữ liệu giáo trình tách khỏi UI, lưu ở định dạng có version control
(JSON/YAML). Schema tối thiểu:

- Stage: stage_id, title, description, order, status,
  curriculum_version, prerequisites.

- Lesson: lesson_id, stage_id, title, order, objectives,
  estimated_duration (optional), status, content_version, prerequisites,
  blocks.

- ContentBlock: block_id, type, order, body, examples, asset_refs,
  metadata.

- Exercise: exercise_id, type, prompt, options/items, accepted_answers,
  answer_key, feedback, scoring, retry_policy, skill_tags.

- Asset: asset_id, asset_type, uri, mime_type, locale, target, source,
  creator, license, version, qa_status, transcript_match.

- LearnerProgress: learner_id, lesson_id, status, attempts, best_score,
  last_score, last_activity, mastery_state.

- Attempt: attempt_id, learner_id, exercise_id, submitted_answer,
  is_correct, score, feedback_id, created_at.

- ID ổn định, duy nhất; mọi content có content_version.

- Asset reference phải tồn tại hoặc được đánh dấu optional.

- Exercise phải có answer key hoặc rubric rõ ràng trước publish.

- Published lesson phải qua schema validation và content QA.

- Không ghi đè phiên bản đã duyệt âm thầm; lưu source và approval
  status.

# 8. Repository structure đề xuất

Đây là cấu trúc logic. AI Factory được đơn giản hóa nếu có ADR giải
thích và vẫn giữ ranh giới kiểm thử.

english-teacher/  
├── README.md / PRODUCT_SPEC.md / CHANGELOG.md / .env.example  
├── docs/ (architecture, data-model, content-contract, testing,
decisions/)  
├── apps/web/src/  
│ ├── app/ ├── components/ ├── services/ ├── styles/ └── tests/  
│ └── features/{pathway,lesson-player,exercises,progress,review}/  
├── apps/web/public/assets/  
├── packages/{content-schema,content-loader,shared-types}/  
├── content/{curriculum-map,stages,assets-manifest}/  
├── scripts/{validate-content,import-content}/  
└── tests/{e2e,fixtures,content-validation}/

# 9. Kiến trúc kỹ thuật và giới hạn chi phí

- AI Factory phải đề xuất frontend, backend/database hoặc local-first,
  authentication, hosting và recurring cost, asset storage, test stack
  trước khi code.

- Ưu tiên web stack chi phí thấp, dễ bảo trì; tránh hạ tầng phức tạp.

- UI không hardcode curriculum; content versioned và validate độc lập.

- Answer checking khách quan deterministic; persistence qua
  service/repository interface; asset qua manifest.

- Secrets không commit; chạy local được theo README.

- Không thêm dịch vụ trả phí nếu chưa được chủ dự án chấp thuận; cố gắng
  chạy local không cần API key.

# 10. Non-functional requirements

- Reliability: không crash khi audio/image optional bị thiếu.

- Performance: shell và nội dung đầu tiên tải tốt trên mạng di động
  thông thường.

- Maintainability: typed data contracts, feature boundaries rõ.

- Security: validate input; bảo vệ admin/import; không để secrets trong
  repo.

- Privacy: thu thập tối thiểu dữ liệu. Nếu trẻ em dùng app, nêu quyết
  định liên quan dữ liệu trẻ em để chủ dự án duyệt.

- Portability: content/progress không bị khóa không thể chuyển vendor.

# 11. Acceptance criteria / QA

## Functional

- Stage pathway đúng thứ tự; published lesson load từ structured
  content; draft/blocked không học được.

- Lesson blocks render; exercise types submit/check được; retry/feedback
  hoạt động.

- Progress persist; review link đúng; audio/hình chỉ load từ reference
  hợp lệ.

## Content integrity

- Không có nội dung giáo dục tự bịa; không paraphrase/sửa âm thầm.

- Schema reject data lỗi; exercise có answer key/rubric.

- Decodable passages có grapheme scope và exception-word metadata khi áp
  dụng.

- Asset có source/license/QA.

## Quality & handover

- Unit tests cho schema, checking, progress; integration tests
  lesson/submission; E2E first visit/continue/review.

- Responsive desktop/mobile; accessibility smoke tests; production build
  pass; không lỗi console critical.

- README setup/run/test/build; architecture/data model; .env.example
  không secrets; fixtures synthetic được gắn nhãn.

- Test report, danh sách file thay đổi và unresolved decisions.

# 12. Quy trình sản xuất của AI Factory

| Task Unit | Phạm vi                        | Kết quả / gate                                                                |
|-----------|--------------------------------|-------------------------------------------------------------------------------|
| TU-00     | Reconnaissance repo, read-only | Báo cáo cấu trúc, stack, lệnh chạy, rủi ro; không sửa file.                   |
| TU-01     | Architecture proposal          | Stack, persistence, auth, hosting, asset, cost; chờ duyệt quyết định chi phí. |
| TU-02     | Content contract & validation  | Schema, fixtures synthetic, validator; không tạo lesson thật.                 |
| TU-03     | App shell & pathway            | Navigation, stage/lesson catalogue bằng fixtures.                             |
| TU-04     | Lesson player                  | Content blocks, audio/image và unavailable states.                            |
| TU-05     | Exercise engine                | Các loại bài tập và deterministic checking.                                   |
| TU-06     | Progress & review              | Persistence, resume, attempts, review.                                        |
| TU-07     | QA & hardening                 | Unit/integration/E2E/responsive/accessibility.                                |
| TU-08     | Handover                       | Docs, test report, deployment, cost, unresolved decisions.                    |

Mỗi TU phải báo: mục tiêu/phạm vi, file tạo/sửa, acceptance criteria,
test đã chạy và kết quả, rủi ro/câu hỏi mở, commit/hash nếu dùng Git.
Không vượt decision gate cần chủ dự án duyệt.

# 13. Definition of Done

1.  Learner hoàn thành vòng học tập end-to-end bằng approved sample
    content.

2.  App tải Stage 00–07 mà không hardcode nội dung trong UI.

3.  Exercise scoring và progress tracking hoạt động, có test.

4.  Audio và hình tĩnh được hỗ trợ kèm metadata QA/license.

5.  Không có nội dung giáo dục tự sáng tác hoặc sửa âm thầm.

6.  Tất cả critical acceptance tests pass.

7.  Clone/install/run/test/build được theo README.

8.  Có handover tái lập được và báo cáo known limitations.

# 14. Quyết định còn mở — AI không được tự đoán

- Account: mặc định một learner profile; local persistence chỉ khi công
  bố rõ không sync.

- Pilot: private/self-use trước; public release là quyết định riêng.

- Age/privacy: xác nhận nhóm tuổi và yêu cầu dữ liệu trẻ em trước public
  launch.

- UI language/brand: chưa chốt; không tự tạo brand identity.

- Hosting/budget: đề xuất lựa chọn và chi phí; không tự đăng ký dịch vụ
  trả phí.

- Content admin: controlled JSON import trước; CMS chỉ khi có nhu cầu
  rõ.

- Audio: chỉ dùng nguồn đã duyệt license và QA.

- Lesson content/answers/mastery: chỉ dùng nội dung, đáp án và mastery
  rules đã duyệt.

- Stage progression: mặc định mở stage published; không khóa cứng nếu
  chưa được duyệt.

# 15. Chỉ thị cuối cho AI Factory

Hãy xây hệ thống phần mềm được mô tả. Không nhầm PDF curriculum outline
với lesson bank hoàn chỉnh. Nếu lesson content, answers, audio hoặc
assets còn thiếu, hãy tạo slot trống có nhãn rõ hoặc báo gap. Tuyệt đối
không bịa nội dung giáo dục để demo trông có vẻ hoàn chỉnh. Ưu tiên nền
tảng học tập đáng tin cậy, kiểm thử được và mở rộng an toàn — không phải
demo giao diện đẹp nhưng dùng lesson giả.

# Phụ lục A — Giả định của bản đặc tả

- Bản này dựa trên mục tiêu dự án và kiến trúc 8 Stage đã thống nhất ở
  mức khung; không phải audit nội dung chi tiết từng PDF.

- Các lesson PDF hiện tại chưa được coi là lesson bank production-ready.

- Stack, authentication, hosting, age range, UI language, budget và
  mastery thresholds vẫn là quyết định mở.

- AI Factory phải nêu mọi xung đột giữa repository hiện tại và đặc tả
  trước khi thay đổi kiến trúc.
