# Kiến trúc và quyết định đã áp dụng (bản nháp)

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

Operational pilot – no Factory Acceptance claim. Nguồn chính: `../adr/ADR-0001-architecture.md` (trạng thái ghi trong tệp: PROPOSED).

## 1. Tóm tắt kiến trúc (như đã cài)
- SPA React + TypeScript, build bằng Vite; điều hướng bằng hash router tự viết (`apps/web/src/router.ts`), không thêm thư viện router.
- Nội dung là JSON tách khỏi UI; schema Zod (`packages/content-schema`, phiên bản `1.0.0-draft`) có đúng 7 thực thể spec §7; validator và CLI `scripts/validate-content`.
- Exercise engine (`packages/exercise-engine`): module TypeScript thuần, chấm deterministic theo answer key, không LLM. FR-04 short written response bị từ chối bằng `FR04_NOT_IMPLEMENTED`.
- Persistence (`packages/progress`): repository interface + IndexedDB qua `idb` + bản in-memory; một learner cục bộ (`learner-local`); dự phòng in-memory kèm cảnh báo khi IndexedDB không dùng được.
- Lesson player (`apps/web/src/player`): render block theo thứ tự authored; audio là ô trống có nhãn; ảnh chỉ hiển thị khi `qa_status=approved` và URI cục bộ.
- Hai ngôn ngữ UI tạm (en, vi) qua lớp i18n; chuỗi ở một nơi (`apps/web/src/i18n/strings.ts` và `strings.ts` của từng feature). Chọn ngôn ngữ chính thức: [PENDING] (B6).
- Không backend, không đăng nhập, không admin web, không hosting, không API ngoài.

## 2. Quyết định/ràng buộc và trạng thái
| Mã | Nội dung | Nhãn | Nguồn |
|---|---|---|---|
| Q-02 | FR-04 short written response: blocked / not implemented | [APPROVED] (quyết định CEO ghi trong ADR) | ADR §1, `gaps.md` Q-13, E-12 |
| Q-03 | Chỉ lưu attempts và kết quả thô; không mastery rule, không scoring, không gợi ý ôn | [APPROVED] | ADR §1, `gaps.md` P-4 |
| Q-04 | Local-only, không hosting/dịch vụ ngoài, chi phí định kỳ 0 | [APPROVED] | ADR §1, §4.7 |
| Q-05 | Một learner profile cục bộ, không đăng nhập/backend/admin | [APPROVED] | ADR §1, §4.5 |
| Q-06, Q-07 | Fixture synthetic có nhãn; DoD-01 chưa đạt; Stage 00-07 placeholder | [APPROVED] | ADR §1 |
| G1 (ghi chú QA) | Cho phép license MPL-2.0 (axe-core, lightningcss) và BlueOak-1.0.0 (lru-cache) ở cây dev, dùng nguyên bản; dùng Chrome hệ thống cho Playwright | [APPROVED] theo ghi chú trong `../qa/TU-07-qa-summary.md` mục 4 và `playwright.config.ts`; biên bản duyệt gốc không nằm trong repo | |
| D1 | React + Vite + TS SPA | [ĐỀ XUẤT] (ADR PROPOSED) | ADR §4.1 |
| D2 | JSON + Zod | [ĐỀ XUẤT] | ADR §4.2 |
| D3 | Repository + IndexedDB (`idb`) | [ĐỀ XUẤT] | ADR §4.4 |
| D5 | Asset qua manifest | [ĐỀ XUẤT]; chưa có asset thật | ADR §4.6 |
| D6 | Vitest, Playwright, axe-core (+ jsdom, Testing Library, fake-indexeddb) | [ĐỀ XUẤT]; ngoại lệ license xem dòng G1 | ADR §4.8, §6 |
| D9 | Cấu trúc repo rút gọn, npm | [ĐỀ XUẤT] | ADR §4.9 |
| CLI import nội dung | `scripts/validate-content` có; `import-content` chưa có | [ĐỀ XUẤT] chưa duyệt | ADR §4.5 |
| Định dạng answer_key, matching/ordering | E-1..E-12 | [ĐỀ XUẤT] | `../contract/gaps.md` |
| Resume mức lesson; không `completed` | P-1, P-2 | [ĐỀ XUẤT] | `../contract/gaps.md` |
| Telemetry cây dev | Chưa kiểm hành vi lúc chạy | UNKNOWN | `../qa/TU-07-qa-summary.md` mục 4 |

Ghi chú: trạng thái PROPOSED của ADR-0001 chưa được cập nhật trong repo; ADR không bị sửa ở TU-08. Việc chuyển sang Accepted là quyết định của CEO/PO: [PENDING].

## 3. Nguồn đối chiếu
Spec v1.0 `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md` trên `origin/main` (§7, §9, §10, §11, §13, §14); `../contract/content-contract.md`, `../contract/gaps.md`; `../recon/TU-00-recon-report.md`.
