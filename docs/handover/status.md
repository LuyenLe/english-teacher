# Bảng trạng thái FR / NFR / DoD (bản nháp)

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

Operational pilot – no Factory Acceptance claim. Phạm vi: phần mềm tại `83f0ebb` (PR #11), chỉ dữ liệu fixture tổng hợp có nhãn. Không mục DoD nào được đánh dấu đạt.
Quy ước: **Đạt (fixture)** = đạt ở mức kiểm tra phần mềm bằng fixture, chưa phải đạt acceptance sản phẩm. **Không đạt** = chưa làm hoặc kiểm không đạt. **BLOCKED** = không kiểm được tới khi mở khóa.
Chữ viết tắt bằng chứng: QA = `docs/qa/TU-07-qa-summary.md`; LOG-n = `docs/evidence/TU-0n-test-log.txt`; GAPS = `docs/contract/gaps.md`; AXE = `docs/evidence/TU-07-axe-results.json`.
Toàn bộ kết quả do Builder chạy, chưa có Verifier/Auditor độc lập xác nhận cho TU-08.

## 1. FR (spec §4)
| FR | Trạng thái | Bằng chứng / ghi chú |
|---|---|---|
| FR-01 Pathway | Đạt (fixture); Stage 00-07 placeholder, tên/mô tả thật BLOCKED (G-01, Q-07) | LOG-3, `tests/e2e/shell.spec.ts`, QA §1 |
| FR-02 Lesson catalogue | Đạt (fixture); không tự tạo mục tiêu/thời lượng | LOG-3, QA §1 |
| FR-03 Lesson player | Đạt một phần: block giới thiệu/giải thích/ví dụ/tổng kết, ảnh, audio-slot trống. Block `exercise` trong player vẫn là stub (T4-3, OBS-1) -> không đạt đầy đủ | LOG-4, GAPS T4-1..T4-5 |
| FR-04 Exercise engine | Không đạt: 6 loại khách quan + passage cài đặt (đạt fixture, E-1..E-12); short written response **not implemented** (Q-02) | LOG-5, `tests/exercise-engine/engine.test.ts` |
| FR-05 Answer checking | Đạt (fixture) cho bài khách quan; quy tắc typed_answer và chọn feedback chưa duyệt (E-2, E-3); bài viết mở không có | LOG-5, GAPS E-2/E-3 |
| FR-06 Audio | Không đạt: không có phát/replay/tốc độ; không có audio đã duyệt (T4-1, G-09). BLOCKED chờ asset đã duyệt | LOG-4, GAPS T4-1, E-5 |
| FR-07 Static visual | Một phần (fixture SVG có nhãn); metadata QA hiển thị theo schema; ảnh thật và alt thật BLOCKED | LOG-4, GAPS T4-2 |
| FR-08 Progress | Đạt một phần (fixture): attempts, last_activity, resume mức lesson; `score`/`best_score` null, `mastery_state=not_evaluated`, không `completed` (P-2, P-4, Q-03); không đồng bộ đa thiết bị (đã công bố trong ADR) | LOG-6, QA §1, §5 |
| FR-09 Review | Đạt một phần: liệt kê attempts + mở lại + làm lại; không lọc lỗi/xếp hạng/gợi ý (P-5); "cập nhật theo rule deterministic" chưa có rule duyệt | LOG-6, GAPS P-5 |
| FR-10 Search/nav | Search theo tiêu đề lesson (fixture); search vocabulary không có (G-05); không có liên kết nav tới `#/exercises` (OBS-1) | LOG-3, GAPS G-05, QA §6 |
| FR-11 Responsive/a11y | Axe tự động 21 route x 2 ngôn ngữ: 0 vi phạm trừ DEF-TU07-01; không tràn ngang ở 360px. KHÔNG phải tuyên bố WCAG; focus order, alt thật, screen reader chưa kiểm | AXE, QA §2 |

## 2. NFR (spec §10)
| NFR | Trạng thái | Bằng chứng / ghi chú |
|---|---|---|
| Reliability (thiếu asset optional không crash) | Đạt (fixture): audio/ảnh thiếu -> trạng thái hiển thị; IndexedDB lỗi -> dự phòng in-memory có cảnh báo; URL sai mã hóa -> notfound | QA §1, §5; `tests/hardening/hardening.test.tsx` |
| Performance (mạng di động thông thường) | Không kiểm chứng được: chỉ có số đo tham khảo (bundle JS 365.33 kB, gzip 109.70 kB; LCP cục bộ 36-124 ms); không có ngưỡng (G-10 [ĐỀ XUẤT]) | QA §3, `docs/evidence/TU-07-lcp.json` |
| Maintainability (typed contracts, ranh giới feature) | Đạt (fixture): typecheck 0 lỗi; schema Zod; package tách | QA §1 |
| Security (validate input; bảo vệ admin/import) | Một phần: schema/validator từ chối dữ liệu lỗi; không có admin/import runtime nên không có gì để bảo vệ; không có test bảo mật chuyên biệt; không secrets trong repo (chưa quét tự động ngoài lockfile) | QA §9 |
| Privacy (dữ liệu tối thiểu, dữ liệu trẻ em) | Không kiểm: dữ liệu chỉ ở IndexedDB cục bộ, không gửi đi (E2E: chỉ request tới 127.0.0.1). Quyết định nhóm tuổi/dữ liệu trẻ em: [PENDING] (PO) | QA §4, §9 |
| Portability (không khóa vendor) | Một phần: JSON + repository interface; xuất tiến độ JSON do người học bấm (TU-11, [APPROVED]); không có nhập (để sau) | ADR §4.4, GAPS P-9 |

## 3. DoD (spec §13)
| # | Điều kiện | Trạng thái | Lý do / bằng chứng |
|---|---|---|---|
| 1 | Learner hoàn thành vòng học end-to-end bằng approved sample content | **BLOCKED** chờ G-01 | Không có nội dung đã duyệt; E2E A/B/C/D mới chạy trên fixture (QA §8). Không thay bằng fixture |
| 2 | Tải Stage 00-07 không hardcode nội dung trong UI | Chưa kết luận | UI đọc JSON fixture (LOG-3); chỉ có fixture, chưa có dữ liệu Stage 00-07 thật. Không đánh dấu đạt |
| 3 | Exercise scoring và progress tracking có test | Không đạt / chưa kết luận | Có test cho chấm đúng/sai và progress (LOG-5, LOG-6) nhưng "scoring" bị khóa (Q-03: score null) |
| 4 | Audio và hình tĩnh kèm metadata QA/license | Không đạt | Audio chưa làm (T4-1); hình chỉ fixture; luật chặn asset chưa approved chưa có (Q-9) |
| 5 | Không nội dung giáo dục tự sáng tác/sửa âm thầm | Chưa kết luận | Content-integrity scan: 4 tệp đều `data_class: synthetic` có nhãn FIXTURE (QA §1); cần Auditor/PO xác nhận. Không đánh dấu đạt |
| 6 | Mọi critical acceptance test pass | BLOCKED/chưa kết luận | Test hiện có pass trên fixture (Vitest 133/133, E2E 20/20) nhưng danh sách critical AC chưa được PO duyệt (Q-01 của S0: duyệt AC); journey trên nội dung thật BLOCKED |
| 7 | Clone/install/run/test/build theo README | Chưa kiểm chứng | README này là bản nháp; chưa có clean-room run bởi Verifier (TU-08 yêu cầu). Builder chạy trên cây làm việc: pass |
| 8 | Handover tái lập được + known limitations | Chưa kết luận | Gói này là bản NHÁP; chưa qua Verifier; known limitations ở `limitations.md` |
| - | Product Acceptance | **BLOCKED** chờ G-01 | D06: nội dung đã duyệt là điều kiện; kết quả hợp lệ dự kiến "Product BLOCKED" |

## 4. Tiêu chí Quality & handover (spec §11) còn thiếu
- `.env.example`: không có (không có biến cấu hình bắt buộc); [PENDING] có cần tệp rỗng/ghi chú không.
- `CHANGELOG`: chưa có; lịch sử nằm ở chuỗi commit/PR.
- Độ phủ dòng mã: không đo (chưa có công cụ coverage).
- Test report: `docs/qa/TU-07-qa-summary.md` và `docs/evidence/*`. Danh sách file đổi: xem `merge-and-deploy.md` (lệnh `git diff --stat`).
- Chi phí: định kỳ 0 (ADR §4.7); chưa có số liệu nào khác.
