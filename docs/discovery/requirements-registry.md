# Requirements Registry — English Teacher MVP (S0)

- Nguồn duy nhất: `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md` (spec v1.0, tự nhận là "Draft for AI Factory execution", 01 December 2026).
- Cột "Trích nguyên văn" là văn bản gốc của spec (các dòng bị ngắt cứng được nối bằng dấu cách; không diễn đạt lại, không dịch). Cột "Nguồn" ghi mục spec và số dòng trong file spec.
- ID dạng `FR-xx`, `TU-xx` là ID có sẵn trong spec. Các ID còn lại (`SC-`, `STG-`, `ROLE-`, `OOS-`, `UJ-`, `DM-`, `ARCH-`, `NFR-`, `AC-`, `DOD-`, `OD-`, `ASM-`, `DIR-`, `PROC-`, `REPO-`, `GOAL-`) do registry này đặt cho các mục spec không có số hiệu; chúng chỉ là nhãn tham chiếu, không phải ID do PO duyệt.
- Spec không có ID cho acceptance criteria; `AC-F/C/Q-xx` là nhãn registry cho các gạch đầu dòng ở spec mục 11.
- Phân loại trạng thái theo D03 (AI Factory Rev 2.3): Missing information / Assumption / Open decision / Approved requirement / Out of scope, cộng loại **Source fact** (D03 mục "Rà soát lại": có trong nguồn, có trích dẫn, PO chưa duyệt). Spec còn ghi "Draft" và chưa có quyết định nào của PO được ghi nhận, nên **không có mục nào ở trạng thái Approved requirement**. Mục Missing information nằm ở `gap-log.md`, không ở bảng này vì chúng không có trong nguồn.
- Ưu tiên Must/Should/Could: spec không gắn nhãn; mọi mục là `UNKNOWN (PO gán)`.
- Acceptance criterion có thể kiểm chứng cho từng FR: `UNKNOWN` (xem GAP-02). Readiness R1–R5 chưa chấm; R3 chưa đạt với mọi mục vì chưa có AC được duyệt.
- Kho ảnh chụp: spec blob SHA-256 = `dac97273ce06f1b49f4e8ba5e91090a33e1ab20e6e6bd724226aa1f2e8cd8ea8`.


## Mục tiêu và phạm vi giáo dục (spec §1–§2)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| GOAL-01 | SPEC §1 (dòng 16-20) | Xây dựng ứng dụng web tự học đọc và viết tiếng Anh, đưa người học từ nền tảng ban đầu đến khả năng đọc chính xác, trôi chảy, hiểu văn bản và viết độc lập. MVP phải chứng minh vòng học tập hoàn chỉnh: chọn lộ trình → mở bài → học nội dung → nghe audio/xem hình → làm bài tập → nhận phản hồi → lưu tiến độ → quay lại ôn tập. | Source fact | UNKNOWN (PO gán) | GAP-01,GAP-02 |
| SC-01 | SPEC §2 (dòng 24-25) | Lộ trình hiện tổ chức thành Stage 00–07. Đây là bản đồ cấp cao, không thay thế nội dung lesson đã được duyệt. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-00 | SPEC §2 (dòng 27-27) | Stage 00: print awareness và nền tảng bảng chữ cái. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-01 | SPEC §2 (dòng 29-29) | Stage 01: phonics cơ bản và giải mã CVC. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-02 | SPEC §2 (dòng 31-31) | Stage 02: digraphs và consonant blends. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-03 | SPEC §2 (dòng 33-33) | Stage 03: long vowels, silent-e và vowel teams. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-04 | SPEC §2 (dòng 35-35) | Stage 04: r-controlled vowels, diphthongs và syllables. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-05 | SPEC §2 (dòng 37-37) | Stage 05: spelling patterns, irregular words và morphology. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-06 | SPEC §2 (dòng 39-39) | Stage 06: reading fluency, vocabulary và comprehension. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| STG-07 | SPEC §2 (dòng 41-41) | Stage 07: independent writing, organization và editing. | Source fact | UNKNOWN (PO gán) | GAP-16 |
| SC-02 | SPEC §2 (dòng 43-44) | Ứng dụng tập trung literacy (đọc và viết); hội thoại, lớp học trực tiếp, cộng đồng, speech scoring không thuộc MVP. | Out of scope | UNKNOWN (PO gán) | - |
| SC-03 | SPEC §2 (dòng 46-47) | Đọc chính xác và hiểu nội dung quan trọng hơn tốc độ; không thay giải mã bằng đoán từ qua tranh/ngữ cảnh. | Source fact | UNKNOWN (PO gán) | - |
| SC-04 | SPEC §2 (dòng 49-50) | Decodable text phải tuân thủ grapheme–phoneme correspondences đã dạy; từ ngoại lệ phải được gắn nhãn và dạy rõ. | Source fact | UNKNOWN (PO gán) | GAP-15 |
| SC-05 | SPEC §2 (dòng 52-53) | General American (en-US) là chuẩn phát âm ban đầu, trừ khi nội dung duyệt quy định khác; không chấm sai biến thể giọng hợp lệ. | Source fact | UNKNOWN (PO gán) | - |
| SC-06 | SPEC §2 (dòng 55-56) | Audio chỉ là tài liệu tham chiếu khi có QA và metadata quyền sử dụng. Hỗ trợ hình khẩu hình tĩnh; không yêu cầu video. | Source fact | UNKNOWN (PO gán) | GAP-08 |
| SC-07 | SPEC §2 (dòng 58-59) | AI runtime không được tự quyết định tính đúng đắn của nội dung giáo dục. | Source fact | UNKNOWN (PO gán) | - |

## Người dùng và vai trò (spec §3)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| ROLE-01 | SPEC §3 · Learner (dòng 65-66) | Trẻ em hoặc người lớn mới học; cùng lộ trình nhưng không trẻ con hóa giao diện/ngữ liệu dành cho người lớn. | Source fact | UNKNOWN (PO gán) | GAP-12 |
| ROLE-02 | SPEC §3 · Learner (dòng 68-69) | Xem lộ trình, học/ôn bài, nghe và phát lại audio, xem hình, làm bài tập, nhận phản hồi, theo dõi tiến độ và tiếp tục bài đang học. | Source fact | UNKNOWN (PO gán) | - |
| ROLE-03 | SPEC §3 · Content administrator (dòng 73-75) | Vai trò nội bộ có quyền import/publish nội dung đã duyệt, audio và hình. MVP không cần CMS phức tạp; có thể dùng quy trình import dữ liệu có kiểm soát. | Source fact | UNKNOWN (PO gán) | GAP-11,GAP-17,GAP-22 |
| ROLE-04 | SPEC §3 · AI Factory (dòng 79-81) | Chỉ xây phần mềm, schema, công cụ kiểm tra, giao diện và kiểm thử. Không tự sáng tác, diễn đạt lại, dịch, sửa hoặc bổ sung nội dung giáo dục nếu chưa có task được phê duyệt riêng. | Source fact | UNKNOWN (PO gán) | - |

## Yêu cầu chức năng (spec §4)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| FR-01 | SPEC §4 · FR-01 — Learning pathway (dòng 87-89) | Hiển thị Stage 00–07 theo thứ tự; tên, mô tả, trạng thái và tiến độ. Trạng thái: draft / in_review / approved / published / blocked. Chỉ published được học. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-06,GAP-07 |
| FR-02 | SPEC §4 · FR-02 — Lesson catalogue (dòng 93-94) | Hiển thị lesson theo thứ tự đã duyệt, mục tiêu, thời lượng nếu có, trạng thái và tiến độ. Không tự tạo mục tiêu hoặc thời lượng. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| FR-03 | SPEC §4 · FR-03 — Lesson player (dòng 98-100) | Hỗ trợ block: giới thiệu/mục tiêu, giải thích, ví dụ, audio, hình tĩnh, bài tập, tổng kết/đi tiếp. Giữ thứ tự authored; thiếu asset thì hiển thị trạng thái phù hợp, không thay bằng media không liên quan. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| FR-04 | SPEC §4 · FR-04 — Exercise engine (dòng 104-106) | MVP hỗ trợ single choice, multiple select, matching, ordering, fill-in/typed answer, listen-and-select (nếu có audio được duyệt), đọc passage và trả lời, short written response theo rubric. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-04,GAP-18 |
| FR-05 | SPEC §4 · FR-05 — Answer checking (dòng 110-114) | Bài khách quan chấm deterministic theo answer key. Chỉ chấp nhận biến thể khi metadata cho phép. Không dùng LLM làm giám khảo duy nhất cho phoneme, spelling hoặc đáp án khách quan. Bài viết mở dùng checklist/rubric; AI feedback nếu có chỉ hỗ trợ, không tự gán điểm chính thức. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-04 |
| FR-06 | SPEC §4 · FR-06 — Audio (dòng 118-121) | Play/pause/replay; chỉnh tốc độ nếu khả thi. Metadata: asset ID, target text/phoneme, locale, voice, source/creator, license, version, QA status, transcript match. Chỉ QA approved mới là audio tham chiếu. Không scrape website từ điển. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-08,GAP-18 |
| FR-07 | SPEC §4 · FR-07 — Static visual assets (dòng 125-127) | Hỗ trợ PNG/JPG/SVG/WebP, gồm hình khẩu hình. Metadata gồm target phoneme/contrast, locale, creator/source, license, version, QA status. Không cần video. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-08 |
| FR-08 | SPEC §4 · FR-08 — Progress (dòng 131-133) | Lưu learner ID, stage/lesson status, last activity, attempts, score, mastery state và review recommendation nếu có rule được duyệt. Nếu local profile thì công bố không đồng bộ đa thiết bị. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-05,GAP-09,GAP-11 |
| FR-09 | SPEC §4 · FR-09 — Review (dòng 137-138) | Cho phép học lại, retry và danh sách ôn từ lỗi đã ghi nhận. Chỉ liên kết về lesson/exercise đã duyệt; không tự tạo bài remedial. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-05,GAP-09 |
| FR-10 | SPEC §4 · FR-10 — Search/navigation (dòng 142-143) | Tìm lesson title và vocabulary đã index; breadcrumbs và previous/next; không lộ nội dung draft hoặc QA notes. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-10 |
| FR-11 | SPEC §4 · FR-11 — Responsive/accessibility (dòng 147-149) | Desktop/mobile web; keyboard accessible, focus rõ, semantic labels/headings, contrast phù hợp, không chỉ dùng màu báo đúng/sai; có loading/empty/error/unavailable states. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-13 |

## Ngoài phạm vi MVP (spec §5)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| OOS-01 | SPEC §5 (dòng 153-154) | Video, animation, avatar teacher; live class, chat, community, leaderboard. | Out of scope | UNKNOWN (PO gán) | - |
| OOS-02 | SPEC §5 (dòng 156-157) | Speech recognition, pronunciation scoring hoặc accent grading tự động; AI tutor chat mở hoặc tự sinh giáo trình. | Out of scope | UNKNOWN (PO gán) | - |
| OOS-03 | SPEC §5 (dòng 159-160) | Payment, subscription, ads, marketplace; parent/teacher dashboard, classroom management. | Out of scope | UNKNOWN (PO gán) | - |
| OOS-04 | SPEC §5 (dòng 162-162) | CMS phức tạp, native mobile app, offline-first sync. | Out of scope | UNKNOWN (PO gán) | - |
| OOS-05 | SPEC §5 (dòng 164-164) | Scraping từ điển hoặc ingest audio không có license. | Out of scope | UNKNOWN (PO gán) | - |

## User journeys (spec §6)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| UJ-A | SPEC §6 · A — First visit (dòng 170-171) | Mở app → xem mục tiêu và Stage 00–07 → chọn stage/lesson published → học → làm bài → xem kết quả và tiến độ. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| UJ-B | SPEC §6 · B — Continue learning (dòng 175-176) | Quay lại → tải tiến độ → hiển thị Continue Learning/lesson tiếp theo/ôn tập → tiếp tục không mất dữ liệu. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-05 |
| UJ-C | SPEC §6 · C — Review errors (dòng 180-181) | Mở Review → xem lesson/exercise gắn với lỗi trước → làm lại → cập nhật tiến độ theo rule deterministic. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-05 |
| UJ-D | SPEC §6 · D — Content unavailable (dòng 185-186) | Mở stage thiếu/draft content → ẩn hoặc đánh dấu unavailable → không trình bày placeholder như bài học thật. | Source fact | UNKNOWN (PO gán) | GAP-06 |

## Content data model (spec §7)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| DM-01 | SPEC §7 (dòng 190-191) | Dữ liệu giáo trình tách khỏi UI, lưu ở định dạng có version control (JSON/YAML). Schema tối thiểu: | Source fact | UNKNOWN (PO gán) | GAP-10 |
| DM-02 | SPEC §7 (dòng 193-194) | Stage: stage_id, title, description, order, status, curriculum_version, prerequisites. | Source fact | UNKNOWN (PO gán) | GAP-07,GAP-14 |
| DM-03 | SPEC §7 (dòng 196-198) | Lesson: lesson_id, stage_id, title, order, objectives, estimated_duration (optional), status, content_version, prerequisites, blocks. | Source fact | UNKNOWN (PO gán) | GAP-07,GAP-14 |
| DM-04 | SPEC §7 (dòng 200-201) | ContentBlock: block_id, type, order, body, examples, asset_refs, metadata. | Source fact | UNKNOWN (PO gán) | - |
| DM-05 | SPEC §7 (dòng 203-204) | Exercise: exercise_id, type, prompt, options/items, accepted_answers, answer_key, feedback, scoring, retry_policy, skill_tags. | Source fact | UNKNOWN (PO gán) | GAP-04,GAP-09,GAP-14 |
| DM-06 | SPEC §7 (dòng 206-207) | Asset: asset_id, asset_type, uri, mime_type, locale, target, source, creator, license, version, qa_status, transcript_match. | Source fact | UNKNOWN (PO gán) | GAP-08 |
| DM-07 | SPEC §7 (dòng 209-210) | LearnerProgress: learner_id, lesson_id, status, attempts, best_score, last_score, last_activity, mastery_state. | Source fact | UNKNOWN (PO gán) | GAP-05,GAP-09 |
| DM-08 | SPEC §7 (dòng 212-213) | Attempt: attempt_id, learner_id, exercise_id, submitted_answer, is_correct, score, feedback_id, created_at. | Source fact | UNKNOWN (PO gán) | GAP-09 |
| DM-09 | SPEC §7 (dòng 215-215) | ID ổn định, duy nhất; mọi content có content_version. | Source fact | UNKNOWN (PO gán) | GAP-14 |
| DM-10 | SPEC §7 (dòng 217-217) | Asset reference phải tồn tại hoặc được đánh dấu optional. | Source fact | UNKNOWN (PO gán) | - |
| DM-11 | SPEC §7 (dòng 219-219) | Exercise phải có answer key hoặc rubric rõ ràng trước publish. | Source fact | UNKNOWN (PO gán) | GAP-04 |
| DM-12 | SPEC §7 (dòng 221-221) | Published lesson phải qua schema validation và content QA. | Source fact | UNKNOWN (PO gán) | GAP-17 |
| DM-13 | SPEC §7 (dòng 223-224) | Không ghi đè phiên bản đã duyệt âm thầm; lưu source và approval status. | Source fact | UNKNOWN (PO gán) | GAP-17 |

## Repository structure (spec §8)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| REPO-01 | SPEC §8 (dòng 228-229) | Đây là cấu trúc logic. AI Factory được đơn giản hóa nếu có ADR giải thích và vẫn giữ ranh giới kiểm thử. | Source fact | UNKNOWN (PO gán) | - |

## Kiến trúc và chi phí (spec §9)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| ARCH-01 | SPEC §9 (dòng 246-248) | AI Factory phải đề xuất frontend, backend/database hoặc local-first, authentication, hosting và recurring cost, asset storage, test stack trước khi code. | Source fact | UNKNOWN (PO gán) | GAP-03,GAP-11 |
| ARCH-02 | SPEC §9 (dòng 250-250) | Ưu tiên web stack chi phí thấp, dễ bảo trì; tránh hạ tầng phức tạp. | Source fact | UNKNOWN (PO gán) | GAP-03 |
| ARCH-03 | SPEC §9 (dòng 252-252) | UI không hardcode curriculum; content versioned và validate độc lập. | Source fact | UNKNOWN (PO gán) | - |
| ARCH-04 | SPEC §9 (dòng 254-255) | Answer checking khách quan deterministic; persistence qua service/repository interface; asset qua manifest. | Source fact | UNKNOWN (PO gán) | - |
| ARCH-05 | SPEC §9 (dòng 257-257) | Secrets không commit; chạy local được theo README. | Source fact | UNKNOWN (PO gán) | - |
| ARCH-06 | SPEC §9 (dòng 259-260) | Không thêm dịch vụ trả phí nếu chưa được chủ dự án chấp thuận; cố gắng chạy local không cần API key. | Source fact | UNKNOWN (PO gán) | GAP-03 |

## Non-functional requirements (spec §10)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| NFR-01 | SPEC §10 (dòng 264-264) | Reliability: không crash khi audio/image optional bị thiếu. | Source fact | UNKNOWN (PO gán) | GAP-13 |
| NFR-02 | SPEC §10 (dòng 266-267) | Performance: shell và nội dung đầu tiên tải tốt trên mạng di động thông thường. | Source fact | UNKNOWN (PO gán) | GAP-13 |
| NFR-03 | SPEC §10 (dòng 269-269) | Maintainability: typed data contracts, feature boundaries rõ. | Source fact | UNKNOWN (PO gán) | GAP-13 |
| NFR-04 | SPEC §10 (dòng 271-272) | Security: validate input; bảo vệ admin/import; không để secrets trong repo. | Source fact | UNKNOWN (PO gán) | GAP-11,GAP-13 |
| NFR-05 | SPEC §10 (dòng 274-275) | Privacy: thu thập tối thiểu dữ liệu. Nếu trẻ em dùng app, nêu quyết định liên quan dữ liệu trẻ em để chủ dự án duyệt. | Source fact | UNKNOWN (PO gán) | GAP-12 |
| NFR-06 | SPEC §10 (dòng 277-277) | Portability: content/progress không bị khóa không thể chuyển vendor. | Source fact | UNKNOWN (PO gán) | GAP-13 |

## Acceptance criteria / QA (spec §11)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| AC-F-01 | SPEC §11 · Functional (dòng 283-284) | Stage pathway đúng thứ tự; published lesson load từ structured content; draft/blocked không học được. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| AC-F-02 | SPEC §11 · Functional (dòng 286-287) | Lesson blocks render; exercise types submit/check được; retry/feedback hoạt động. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| AC-F-03 | SPEC §11 · Functional (dòng 289-290) | Progress persist; review link đúng; audio/hình chỉ load từ reference hợp lệ. | Source fact | UNKNOWN (PO gán) | GAP-02,GAP-05 |
| AC-C-01 | SPEC §11 · Content integrity (dòng 294-294) | Không có nội dung giáo dục tự bịa; không paraphrase/sửa âm thầm. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| AC-C-02 | SPEC §11 · Content integrity (dòng 296-296) | Schema reject data lỗi; exercise có answer key/rubric. | Source fact | UNKNOWN (PO gán) | GAP-02 |
| AC-C-03 | SPEC §11 · Content integrity (dòng 298-299) | Decodable passages có grapheme scope và exception-word metadata khi áp dụng. | Source fact | UNKNOWN (PO gán) | GAP-15 |
| AC-C-04 | SPEC §11 · Content integrity (dòng 301-301) | Asset có source/license/QA. | Source fact | UNKNOWN (PO gán) | GAP-08 |
| AC-Q-01 | SPEC §11 · Quality & handover (dòng 305-306) | Unit tests cho schema, checking, progress; integration tests lesson/submission; E2E first visit/continue/review. | Source fact | UNKNOWN (PO gán) | GAP-19 |
| AC-Q-02 | SPEC §11 · Quality & handover (dòng 308-309) | Responsive desktop/mobile; accessibility smoke tests; production build pass; không lỗi console critical. | Source fact | UNKNOWN (PO gán) | GAP-13,GAP-19 |
| AC-Q-03 | SPEC §11 · Quality & handover (dòng 311-312) | README setup/run/test/build; architecture/data model; .env.example không secrets; fixtures synthetic được gắn nhãn. | Source fact | UNKNOWN (PO gán) | - |
| AC-Q-04 | SPEC §11 · Quality & handover (dòng 314-314) | Test report, danh sách file thay đổi và unresolved decisions. | Source fact | UNKNOWN (PO gán) | - |

## Quy trình sản xuất và Task Unit (spec §12)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| PROC-01 | SPEC §12 (dòng 330-332) | Mỗi TU phải báo: mục tiêu/phạm vi, file tạo/sửa, acceptance criteria, test đã chạy và kết quả, rủi ro/câu hỏi mở, commit/hash nếu dùng Git. Không vượt decision gate cần chủ dự án duyệt. | Source fact | UNKNOWN (PO gán) | - |
| TU-00 | SPEC §12 bảng Task Unit (dòng 320) | Reconnaissance repo, read-only — Báo cáo cấu trúc, stack, lệnh chạy, rủi ro; không sửa file. | Source fact | UNKNOWN (PO gán) | - |
| TU-01 | SPEC §12 bảng Task Unit (dòng 321) | Architecture proposal — Stack, persistence, auth, hosting, asset, cost; chờ duyệt quyết định chi phí. | Source fact | UNKNOWN (PO gán) | GAP-03 |
| TU-02 | SPEC §12 bảng Task Unit (dòng 322) | Content contract & validation — Schema, fixtures synthetic, validator; không tạo lesson thật. | Source fact | UNKNOWN (PO gán) | - |
| TU-03 | SPEC §12 bảng Task Unit (dòng 323) | App shell & pathway — Navigation, stage/lesson catalogue bằng fixtures. | Source fact | UNKNOWN (PO gán) | - |
| TU-04 | SPEC §12 bảng Task Unit (dòng 324) | Lesson player — Content blocks, audio/image và unavailable states. | Source fact | UNKNOWN (PO gán) | - |
| TU-05 | SPEC §12 bảng Task Unit (dòng 325) | Exercise engine — Các loại bài tập và deterministic checking. | Source fact | UNKNOWN (PO gán) | - |
| TU-06 | SPEC §12 bảng Task Unit (dòng 326) | Progress & review — Persistence, resume, attempts, review. | Source fact | UNKNOWN (PO gán) | - |
| TU-07 | SPEC §12 bảng Task Unit (dòng 327) | QA & hardening — Unit/integration/E2E/responsive/accessibility. | Source fact | UNKNOWN (PO gán) | - |
| TU-08 | SPEC §12 bảng Task Unit (dòng 328) | Handover — Docs, test report, deployment, cost, unresolved decisions. | Source fact | UNKNOWN (PO gán) | - |

## Definition of Done (spec §13)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| DOD-01 | SPEC §13 (dòng 336-337) | Learner hoàn thành vòng học tập end-to-end bằng approved sample content. | Source fact | UNKNOWN (PO gán) | GAP-15 |
| DOD-02 | SPEC §13 (dòng 339-339) | App tải Stage 00–07 mà không hardcode nội dung trong UI. | Source fact | UNKNOWN (PO gán) | GAP-15,GAP-16 |
| DOD-03 | SPEC §13 (dòng 341-341) | Exercise scoring và progress tracking hoạt động, có test. | Source fact | UNKNOWN (PO gán) | GAP-05 |
| DOD-04 | SPEC §13 (dòng 343-343) | Audio và hình tĩnh được hỗ trợ kèm metadata QA/license. | Source fact | UNKNOWN (PO gán) | GAP-08 |
| DOD-05 | SPEC §13 (dòng 345-345) | Không có nội dung giáo dục tự sáng tác hoặc sửa âm thầm. | Source fact | UNKNOWN (PO gán) | - |
| DOD-06 | SPEC §13 (dòng 347-347) | Tất cả critical acceptance tests pass. | Source fact | UNKNOWN (PO gán) | GAP-19 |
| DOD-07 | SPEC §13 (dòng 349-349) | Clone/install/run/test/build được theo README. | Source fact | UNKNOWN (PO gán) | - |
| DOD-08 | SPEC §13 (dòng 351-351) | Có handover tái lập được và báo cáo known limitations. | Source fact | UNKNOWN (PO gán) | - |

## Quyết định còn mở (spec §14)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| OD-01 | SPEC §14 (dòng 355-356) | Account: mặc định một learner profile; local persistence chỉ khi công bố rõ không sync. | Open decision | UNKNOWN (PO gán) | GAP-11 |
| OD-02 | SPEC §14 (dòng 358-358) | Pilot: private/self-use trước; public release là quyết định riêng. | Open decision | UNKNOWN (PO gán) | GAP-12 |
| OD-03 | SPEC §14 (dòng 360-361) | Age/privacy: xác nhận nhóm tuổi và yêu cầu dữ liệu trẻ em trước public launch. | Open decision | UNKNOWN (PO gán) | GAP-12 |
| OD-04 | SPEC §14 (dòng 363-363) | UI language/brand: chưa chốt; không tự tạo brand identity. | Open decision | UNKNOWN (PO gán) | GAP-21 |
| OD-05 | SPEC §14 (dòng 365-366) | Hosting/budget: đề xuất lựa chọn và chi phí; không tự đăng ký dịch vụ trả phí. | Open decision | UNKNOWN (PO gán) | GAP-03 |
| OD-06 | SPEC §14 (dòng 368-369) | Content admin: controlled JSON import trước; CMS chỉ khi có nhu cầu rõ. | Open decision | UNKNOWN (PO gán) | GAP-11 |
| OD-07 | SPEC §14 (dòng 371-371) | Audio: chỉ dùng nguồn đã duyệt license và QA. | Open decision | UNKNOWN (PO gán) | GAP-08 |
| OD-08 | SPEC §14 (dòng 373-374) | Lesson content/answers/mastery: chỉ dùng nội dung, đáp án và mastery rules đã duyệt. | Open decision | UNKNOWN (PO gán) | GAP-05,GAP-15 |
| OD-09 | SPEC §14 (dòng 376-377) | Stage progression: mặc định mở stage published; không khóa cứng nếu chưa được duyệt. | Open decision | UNKNOWN (PO gán) | GAP-06,GAP-07 |

## Chỉ thị cuối (spec §15)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| DIR-01 | SPEC §15 (dòng 381-386) | Hãy xây hệ thống phần mềm được mô tả. Không nhầm PDF curriculum outline với lesson bank hoàn chỉnh. Nếu lesson content, answers, audio hoặc assets còn thiếu, hãy tạo slot trống có nhãn rõ hoặc báo gap. Tuyệt đối không bịa nội dung giáo dục để demo trông có vẻ hoàn chỉnh. Ưu tiên nền tảng học tập đáng tin cậy, kiểm thử được và mở rộng an toàn — không phải demo giao diện đẹp nhưng dùng lesson giả. | Source fact | UNKNOWN (PO gán) | GAP-15 |

## Giả định của bản đặc tả (spec Phụ lục A)

| ID | Nguồn | Trích nguyên văn | Trạng thái | Ưu tiên | Gap |
|---|---|---|---|---|---|
| ASM-01 | SPEC Phụ lục A — Giả định của bản đặc tả (dòng 390-391) | Bản này dựa trên mục tiêu dự án và kiến trúc 8 Stage đã thống nhất ở mức khung; không phải audit nội dung chi tiết từng PDF. | Assumption | UNKNOWN (PO gán) | GAP-16 |
| ASM-02 | SPEC Phụ lục A — Giả định của bản đặc tả (dòng 393-393) | Các lesson PDF hiện tại chưa được coi là lesson bank production-ready. | Assumption | UNKNOWN (PO gán) | GAP-15,GAP-16 |
| ASM-03 | SPEC Phụ lục A — Giả định của bản đặc tả (dòng 395-396) | Stack, authentication, hosting, age range, UI language, budget và mastery thresholds vẫn là quyết định mở. | Open decision | UNKNOWN (PO gán) | GAP-03,GAP-05,GAP-11,GAP-12,GAP-21 |
| ASM-04 | SPEC Phụ lục A — Giả định của bản đặc tả (dòng 398-399) | AI Factory phải nêu mọi xung đột giữa repository hiện tại và đặc tả trước khi thay đổi kiến trúc. | Source fact | UNKNOWN (PO gán) | GAP-20 |

## Tổng kết

| Trạng thái | Số mục |
|---|---|
| Source fact | 91 |
| Open decision | 10 |
| Out of scope | 6 |
| Assumption | 2 |
| Approved requirement | 0 |
| Missing information | 0 |
| **Tổng** | **109** |

Ghi chú: `Missing information` ở registry là 0 vì loại này chỉ tồn tại ngoài nguồn; các mục Missing được ghi ở `gap-log.md`. `SC-02` vừa là phạm vi vừa là loại trừ; phần "không thuộc MVP" được phân loại Out of scope.
