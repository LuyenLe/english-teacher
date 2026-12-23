# TU-00 Recon Report (L2, read-only, greenfield)

- task: TU-00 | cấp: L2 | do Claude tạo
- base_branch: integration | base_sha: 37eebe4c2f1045c6be3d5d1955b7ec5570e7cc7e
- depends_on: S0 (PR #3, verifier_pass_sha 38f4362). Tài liệu discovery được lấy từ PR #3 đã Verifier PASS (nhánh `claude/tu-s0-a1-discovery`); PR này không xây chồng code và không chứa lại tài liệu discovery.
- Baseline spec: `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md` trên `origin/main` (CEO Q-01). Spec chưa có trên `integration`.
- Phạm vi: chỉ báo cáo. Không ADR, không chọn kiến trúc, không code, không nội dung giáo dục.

## 1. Kết luận greenfield

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Mã nguồn hiện hữu | Không có | `origin/integration` chỉ có `README.md` (1 commit "Initial commit") |
| `origin/main` | README.md, docs/policy/*, docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md; không có code | `git ls-tree` |
| Stack / package manifest | Không có (không package.json, lockfile, cấu hình build/test/CI) | cây tệp |
| Lệnh install/run/test/build | Không có; không chạy được | n/a |
| Test hiện hữu | Không có | n/a |
| README | 2 dòng mô tả sản phẩm; chưa có hướng dẫn setup/run/test/build | `README.md` |

Bảng Spec vs Repo (spec §7, §8): mọi mục = "không có". Không có lệch spec–repo, nên không có xung đột cần PO quyết theo Phụ lục A. Cần PO/CEO xác nhận trạng thái "greenfield" (quy trình TU-00: repo không tồn tại/chưa có code -> ghi greenfield, PO xác nhận).

| Spec §8 (cấu trúc đề xuất) | Trạng thái |
|---|---|
| README/PRODUCT_SPEC/CHANGELOG/.env.example | Chỉ có README (rút gọn) |
| docs/, apps/web, packages/*, content/*, scripts/*, tests/* | Không có |

## 2. Môi trường dev (chỉ đọc phiên bản)

| Công cụ | Kết quả |
|---|---|
| node | v22.23.5 |
| npm | 10.9.9 (`npm --version` chạy được) |
| git | 2.43.0 |
| python3 | 3.13.18 |
| Playwright (global npm) | 1.63.0 |
| Thư mục `~/.cache/ms-playwright` | Không tồn tại: trình duyệt do Playwright quản lý chưa cài; chưa kiểm khả năng tải |
| Chrome | `/usr/bin/google-chrome` = Google Chrome for Testing 158.0.8127.88 |
| OS | Linux 6.18.44 |
| Khác (global) | eslint 10.1.0, http-server 14.1.1, nodemon, docx, chromedriver 147 |

Chưa kiểm/UNKNOWN: môi trường máy PO (local-only), Chromium bundled của Playwright có chạy được không (chưa chạy thử), khả năng truy cập registry npm từ môi trường build (chỉ `npm --version` được chạy; không cài gói nào), CI (không có; ngoài phạm vi Q-04).

## 3. Ràng buộc từ spec v1.0 (trích ý, theo mục)

- §9: đề xuất frontend, persistence (backend hoặc local-first), auth, hosting/chi phí, asset storage, test stack trước khi code; UI không hardcode curriculum; content versioned và validate độc lập; chấm khách quan deterministic; persistence qua service/repository interface; asset qua manifest; secrets không commit; chạy local không cần API key; không thêm dịch vụ trả phí khi chưa được chấp thuận.
- §7: schema tối thiểu 7 thực thể (Stage, Lesson, ContentBlock, Exercise, Asset, LearnerProgress, Attempt); ID ổn định/duy nhất; mọi content có content_version; asset ref tồn tại hoặc optional; exercise có answer key/rubric trước publish; không ghi đè phiên bản đã duyệt âm thầm.
- §10 NFR: không crash khi asset optional thiếu; tải nhanh trên mạng di động; typed contracts; validate input; thu thập dữ liệu tối thiểu; không khóa vendor.
- §11/§13: DoD 1–8 (DoD-01 cần approved sample content).
- §15/§3: Factory không tự sáng tác/sửa/dịch nội dung giáo dục; thiếu nội dung thì slot trống có nhãn hoặc báo gap.
- §5: ngoài phạm vi (video, speech scoring, CMS phức tạp, offline-first sync, native app, v.v.).
- §14: quyết định còn mở không được tự đoán (UI language/brand, age/privacy, stage progression, v.v.).

## 4. Ràng buộc từ quyết định CEO 06/12 (Q-01..Q-07) và G0 có điều kiện

| Mã | Ràng buộc (giữ nguyên) |
|---|---|
| Q-01 | Baseline = spec v1.0 trên `origin/main`; Factory chỉ đề xuất Must/Should/Could và AC gắn [ĐỀ XUẤT]; chỉ mục PO duyệt mới Approved; CEO sẽ đồng bộ spec vào `integration` sau cửa sổ |
| Q-02 | Không triển khai short written response; FR-04 và loại bài này giữ blocked / not implemented; không loại bỏ hay đổi phạm vi FR-04 |
| Q-03 | Chỉ lưu attempts và kết quả thô; không mastery rules/mastery_state/review recommendation; không tự đặt ngưỡng/công thức scoring |
| Q-04 | Local-only, không hosting, không dịch vụ ngoài, chi phí định kỳ 0 |
| Q-05 | Một learner profile cục bộ, không đăng nhập, không backend, không admin web; CLI import chỉ là [ĐỀ XUẤT] chưa duyệt |
| Q-06 | Synthetic fixtures có nhãn; DoD-01 chưa đạt đến khi có approved sample content |
| Q-07 | Stage 00–07 với nội dung UNKNOWN/placeholder đến khi có nguồn curriculum chính thức |
| G0 (OPEN có điều kiện) | Chỉ mở baseline; Approved=0; mỗi TU vẫn phải đạt Readiness; không đụng FR-04/mastery/hosting/auth; không đánh dấu DoD đạt; head PR đổi thì kiểm lại |

Mục còn mở theo G0 (chỉ ghi nhận, không giải quyết ở đây): R-1 (Q-03 cấm công thức scoring nhưng DoD-03/Exercise.scoring còn: PO làm rõ khi duyệt AC TU-05/06); R-2 CLI import là [ĐỀ XUẤT]; R-3 DoD-01 chưa đạt; R-4 gap đợt 2; R-5 gap-log chưa cập nhật theo quyết định CEO, spec chưa có trên `integration`.

## 5. Rủi ro

| # | Rủi ro | Ghi chú |
|---|---|---|
| 1 | Spec không có trên `integration` (nhánh base của mọi PR) | Người/agent làm TU sau phải đọc spec từ `origin/main`; tham chiếu có thể lệch nếu spec đổi |
| 2 | Spec §9/§14 yêu cầu đề xuất auth/persistence, nhưng Q-04/Q-05 đã khóa local-only, không đăng nhập | TU-01 phải đề xuất trong giới hạn này; không mở lại phạm vi |
| 3 | Mâu thuẫn spec–quyết định CEO: FR-04 liệt kê "short written response" nhưng bị blocked; FR-05/DoD-03 nhắc scoring nhưng Q-03 cấm công thức | Giữ nguyên quyết định CEO; PO làm rõ AC (R-1) |
| 4 | DoD-01 và DoD-02 phụ thuộc approved sample content / nguồn curriculum chưa có | Không thể đạt trong phạm vi hiện tại; không bịa nội dung |
| 5 | Môi trường: Chromium của Playwright chưa cài; chỉ có Chrome for Testing hệ thống | Ảnh hưởng TU-07 (E2E); chưa kiểm mạng tải trình duyệt |
| 6 | Privacy trẻ em (spec §10, §14) chưa chốt | Local-only giảm nhưng không loại bỏ; nêu cho PO trước public |
| 7 | Repo public: không đưa thông tin riêng/token/nội dung giáo dục vào commit | Giữ kỷ luật cho mọi TU |
| 8 | Lệch cấu trúc §8 nếu TU-01 đơn giản hóa | Spec cho phép nếu có ADR |

## 6. Đầu vào cho TU-01 (không phải đề xuất)

- Đầu vào hợp lệ: báo cáo này; spec §9, §10, §14; Q-01..Q-07; G0 điều kiện; môi trường mục 2.
- Khung ràng buộc TU-01 phải tôn trọng: chạy local, chi phí định kỳ 0, không API key, không dịch vụ ngoài, một profile cục bộ không đăng nhập, không backend/admin web, persistence qua repository interface, content tách UI và validate được, chấm khách quan deterministic.
- Chưa có: stack hiện hữu, convention, CI, test stack (tất cả UNKNOWN; do TU-01 đề xuất, PO duyệt tại G1).
- Phải tránh: ADR/chọn kiến trúc tại TU-00; mở lại FR-04, mastery, hosting, auth; nội dung giáo dục.
- Câu hỏi mở cho PO/CEO: (a) xác nhận greenfield; (b) thời điểm đồng bộ spec vào `integration`; (c) UI language/brand, nhóm tuổi (UNKNOWN, §14).

## 7. Xác minh read-only

Mọi lệnh đã chạy: chỉ đọc (`git fetch/ls-tree/show`, `--version`, `ls`, `npm ls -g`). Không cài gói, không ghi vào sản phẩm. Thay đổi duy nhất của PR là tệp báo cáo này.
