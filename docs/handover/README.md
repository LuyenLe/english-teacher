# Gói bàn giao TU-08 (BẢN NHÁP) – English Teacher

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

**Operational pilot – no Factory Acceptance claim.**
Bản nháp do Claude tạo (task TU-08, cấp L2). Chưa có Auditor khác hãng; `verifier_pass_sha`: pending. Dữ liệu trong repo chỉ là fixture tổng hợp có nhãn "FIXTURE – NOT EDUCATIONAL CONTENT"; không có nội dung giáo dục đã duyệt. Không mục DoD nào được đánh dấu đạt; DoD #1 và Product Acceptance là BLOCKED (chờ G-01).

## Nhãn dùng trong gói này
- [APPROVED]: ràng buộc/quyết định có nguồn duyệt ghi trong repo (ADR hoặc ghi chú QA).
- [ĐỀ XUẤT]: đề xuất của Factory, chưa được PO/CEO duyệt.
- [PENDING]: câu hỏi/quyết định đang chờ PO.
- BLOCKED: không thể kiểm hoặc không thể làm cho tới khi điều kiện mở khóa.
- UNKNOWN: chưa kiểm chứng.

## Mục lục
| Tệp | Nội dung |
|---|---|
| `README.md` (tệp này) | Chạy local: cài, test, build, chạy |
| `architecture.md` | Tóm tắt kiến trúc, ADR/quyết định đã áp dụng |
| `status.md` | Bảng trạng thái FR / NFR / DoD kèm bằng chứng |
| `open-items.md` | Defect, gaps còn mở; câu hỏi chờ PO |
| `merge-and-deploy.md` | Thứ tự merge chuỗi PR; deployment (gate riêng) |
| `limitations.md` | Giới hạn đã biết |

## 1. Yêu cầu môi trường
- Node.js `^22.12` hoặc mới hơn (đã chạy với v22.23.5). Máy PO: UNKNOWN. npm đi kèm Node.
- Chrome/Chromium hệ thống cho E2E (Playwright không tải trình duyệt). Mặc định `/usr/bin/google-chrome`; đổi bằng biến môi trường `CHROME_PATH`. Cấu hình: `playwright.config.ts`.
- Cần mạng chỉ khi `npm install` (npm registry). Ứng dụng khi chạy không gọi mạng ngoài. Không cần API key, không cần tài khoản, không có `.env` (không có `.env.example` vì không có biến cấu hình bắt buộc; `CHROME_PATH` là tùy chọn của test).

## 2. Các lệnh (từ gốc repo)
| Mục đích | Lệnh | Ghi chú |
|---|---|---|
| Cài | `npm ci` | Dùng `package-lock.json` |
| Typecheck | `npm run typecheck` | `tsc --noEmit` |
| Unit + UI | `npm test` | Vitest (jsdom, fake-indexeddb), gồm hardening và content-integrity |
| Validate nội dung | `npm run validate-content -- content tests/fixtures/valid` | Thoát mã 1 nếu có lỗi; `tests/fixtures/invalid` được cố ý lỗi |
| License | `npm run license-check` | Đọc lockfile |
| Build production | `npm run build` | Ra `dist/web` |
| Chạy dev | `npm run dev` | http://127.0.0.1:5173 |
| Chạy bản build | `npm run preview` | http://127.0.0.1:4173 (cần build trước) |
| E2E | `npm run test:e2e` | Playwright + Chrome hệ thống; tự `build` rồi `preview` |

Lưu ý:
- Không mở `dist/web/index.html` bằng `file://` (ES module); dùng `npm run preview`.
- E2E: nếu báo "webServer was not able to start" ngay sau lần chạy trước, đợi vài giây rồi chạy lại (OBS-2, nguyên nhân UNKNOWN).
- Dữ liệu tiến độ nằm trong IndexedDB của trình duyệt trên máy này (không đồng bộ đa thiết bị). Xóa dữ liệu trình duyệt là mất tiến độ. Chưa có xuất/nhập (P-9).
- Nội dung nạp từ `content/synthetic/*.json` (fixture). Không thay bằng nội dung thật khi chưa qua G-01 và validator.

## 3. Kết quả đã ghi nhận (không phải bằng chứng clean-room)
Số liệu ở `../qa/TU-07-qa-summary.md` và `../evidence/TU-07-test-log.txt`: typecheck 0 lỗi; Vitest 133/133; Playwright 20/20; build pass; license-check OK. Các số này do Builder chạy trên một máy; **clean-room (clone mới, chỉ theo README này) chưa được Verifier chạy: chưa kiểm chứng**.

## 4. Bố cục repo
`apps/web` (React + Vite), `packages/content-schema`, `packages/exercise-engine`, `packages/progress`, `scripts/validate-content`, `content/synthetic`, `tests/{content-validation,exercise-engine,progress,ui,hardening,qa,e2e,fixtures}`, `docs/{adr,contract,evidence,qa,recon,handover}`. (Tài liệu discovery S0 nằm ở PR #3, `docs/discovery/*`.)
