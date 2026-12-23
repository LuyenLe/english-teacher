# TU-07 QA & hardening – tóm tắt (do Claude tạo)

Phạm vi: phần mềm đã hợp nhất (TU-06 `d705e5f` + TU-04 `1a67d07`, xem `merge-notes.md`), chỉ dùng fixture tổng hợp có nhãn "FIXTURE – NOT EDUCATIONAL CONTENT".
Không có tuyên bố WCAG, không tuyên bố DoD đạt, không tuyên bố Product Acceptance. Nhật ký chạy: `docs/evidence/TU-07-test-log.txt`.

## 1. Test đã chạy (kết quả)

| Loại | Lệnh | Kết quả |
|---|---|---|
| Typecheck | `npm run typecheck` | 0 lỗi |
| Unit + UI (Vitest, jsdom, fake-indexeddb) | `npx vitest run` | 9 tệp, 133/133 pass (113 từ các TU + 15 hardening + 5 content-integrity) |
| E2E (Playwright, Chrome hệ thống `/usr/bin/google-chrome`) | `npx playwright test` | 20/20 pass, 3 lần chạy liên tiếp (xem 6.3 về lỗi khởi động webServer) |
| Build production | `npm run build` | pass |
| License | `npm run license-check` | OK |
| Content-integrity scan | `tests/qa/content-integrity.test.ts` | 4 tệp trong `content/` và `tests/fixtures/`: đều có `data_class: synthetic` và nhãn FIXTURE; không có `approved_content` |

E2E mới `tests/e2e/integration.spec.ts` (6 test): hành trình A/B/C xuyên suốt (shell, stage, lesson player đi hết block, exercise, hai attempt ghi IndexedDB thật và đọc lại bằng API IndexedDB, reload, Review có 2 dòng, mở lại bài từ Review, làm lại thành attempt thứ 3, Continue learning "Attempts: 3", mastery "not evaluated", `score`/`best_score` null, không có từ gợi ý; không request ra ngoài 127.0.0.1; không lỗi console/pageerror/HTTP>=400 của trang); hành trình D (draft/blocked/in_review hiện "chưa có", không có điều khiển player, không lộ chữ nháp); exercise không liên kết lesson thì không tạo progress; IndexedDB không có thì có cảnh báo và vẫn làm bài trong bộ nhớ; URL sai mã hóa; quét axe mọi route; số đo LCP.

## 2. Axe và responsive (tự động; KHÔNG phải tuyên bố WCAG)
- 21 route x 2 ngôn ngữ (en, vi), gồm `/`, stage, 4 lesson (published/draft/blocked), search, review (có dữ liệu), exercises, 8 exercise, 404 bài tập, route lạ, URL sai mã hóa; kết quả đầy đủ: `docs/evidence/TU-07-axe-results.json`.
- Kết quả: 0 vi phạm, trừ 1 route: `/#/exercise/<id không tồn tại>` có `page-has-heading-one` (moderate) -> DEF-TU07-01. Test xác nhận đúng ngoại lệ này (không che vi phạm khác).
- Không tràn ngang ở 360px trên cả 21 route. Axe không bắt được: thứ tự focus, nội dung alt thật, trải nghiệm screen reader; G-11 (WCAG 2.2 AA, không critical/serious) là [ĐỀ XUẤT] chưa duyệt nên không dùng làm ngưỡng.

## 3. Số đo tham khảo (G-10 là [ĐỀ XUẤT]; không đặt ngưỡng)
- Bundle production: JS 365.33 kB (gzip 109.70 kB), CSS 1.91 kB (gzip 0.84 kB), HTML 0.40 kB; một chunk JS.
- LCP `/` (Chrome headless, preview cục bộ 127.0.0.1, không giả lập mạng/CPU, 5 lần): 124, 52, 36, 44, 40 ms (`TU-07-lcp.json`). Đây không phải số đo trên mạng di động; "tải tốt trên mạng di động thông thường" vẫn không kiểm chứng được.

## 4. License và telemetry
- Runtime (5 gói): react, react-dom, scheduler, zod = MIT; idb = ISC. Đúng chính sách.
- Dev (lockfile): MIT 116, Apache-2.0 29, MPL-2.0 13 (axe-core, lightningcss và 11 binary nền tảng), BlueOak-1.0.0 1 (lru-cache), BSD/ISC 8; dùng nguyên bản, được CEO cho phép (G1). Không gói nào thiếu license.
- Telemetry cây runtime: quét tĩnh 5 gói và mã ứng dụng, không có XMLHttpRequest/sendBeacon/WebSocket/EventSource/fetch tới ngoài; bundle chỉ có `fetch` của Vite modulepreload (cùng origin); E2E chỉ thấy request tới 127.0.0.1. Kết luận: không phát hiện telemetry ở cây runtime.
- Telemetry cây dev: chỉ quét tên gói/install script (không có gói tên telemetry; install script chỉ esbuild, fsevents). Hành vi lúc chạy của công cụ dev chưa kiểm chứng: UNKNOWN.

## 5. Hardening (chỉ các Minor đã được Verifier nêu; mỗi mục có test trong `tests/hardening/hardening.test.tsx`, đã xác nhận test fail khi bỏ bản sửa)
| Minor | Sửa | Test |
|---|---|---|
| TU-03 m-1 | `decodeURIComponent` bọc try/catch; %-escape sai -> route `notfound`, không trắng trang (`router.ts`) | parseHash + render app |
| TU-03 m-2 | `<html lang>` cập nhật theo ngôn ngữ UI (`I18nContext.tsx`) | unit + E2E |
| TU-03 m-4 | Trang lỗi dữ liệu vẫn hiện banner fixture khi dữ liệu tự khai synthetic và có nhãn; không hiện nội dung (`content/load.ts`, `App.tsx`) | 2 test (có/không nhãn) |
| TU-06 #1 | `createStore`: IndexedDB mở lỗi (không chỉ `undefined`) -> dự phòng in-memory, `persistent=false`, cảnh báo "mất khi tải lại" hiển thị (`progress/store.ts`, `ProgressPages.tsx`) | unit + UI + E2E |
| TU-06 #2 | Record attempt/progress hỏng bị bỏ qua từng dòng thay vì làm lỗi cả danh sách; Review hiện số record đã bỏ qua (`packages/progress/src/idb.ts`) | 3 test |
| TU-06 #3 | `ProgressService.touch` xếp hàng tuần tự trong cùng trang; 3 lần đồng thời -> attempts=3 (`service.ts`) | 2 test |
| TU-06 #4 | Attempt đã lưu mà cập nhật progress lỗi: `add()` không reject nữa (báo qua callback/console.warn) nên không dẫn tới attempt trùng; lỗi lưu attempt vẫn reject (`service.ts`) | 2 test |

Giữ nguyên: FR-04 not implemented, `mastery_state=not_evaluated`, `score`/`best_score` null, không gợi ý ôn tập, local-only, không API ngoài.
Thay đổi dữ liệu: `content/synthetic/exercise-fixture.json` thêm bài tổng hợp `ex-synth-1` (bản sao nhãn của bài trong `pathway-fixture.json`, được block `a1-exercise` tham chiếu) để có liên kết exercise–lesson (P-3) cho E2E. Không nội dung giáo dục thật.

## 6. Defect (tự nhiên, chưa sửa; ngoài phạm vi hardening được giao)
1. DEF-TU07-01 (Minor): trang "bài tập không tìm thấy" (`ExercisePage`, TU-05) không có `<h1>` (axe `page-has-heading-one`, moderate). Về TU-05.
2. DEF-TU07-02 (Minor): app không có favicon -> mỗi lần tải Chrome ghi một lỗi console "404 Failed to load resource" (`/favicon.ico`). Ảnh hưởng tiêu chí "không lỗi console critical" ở mức nhỏ; E2E bỏ qua đúng thông báo này và vẫn bắt mọi lỗi khác. Về TU-03.
3. OBS-1 (khoảng trống tích hợp): block `exercise` trong lesson player vẫn là stub (T4-3), `ExercisePlayer` chưa nhúng vào lesson (E-11); người học phải sang `#/exercises`, và shell không có liên kết nav tới `#/exercises`. Cần quyết định PO/TU tích hợp; TU-07 không đổi hành vi.
4. OBS-2 (môi trường): chạy `npx playwright test` ngay sau lần chạy trước từng báo "webServer was not able to start. Exit code: 1" (2 lần); chạy lại sau vài giây pass 20/20. Nguyên nhân chưa điều tra: UNKNOWN.
5. Chưa có defect critical/major được phát hiện trong phạm vi đã kiểm.

## 7. Minor đã nêu nhưng KHÔNG sửa (ngoài danh sách giao)
TU-03 m-3 (telemetry cây dev: vẫn UNKNOWN, mục 4); TU-04 (schema chấp nhận trùng `order`, alt ảnh placeholder, vị trí block không lưu T4-5); TU-05 (typed_answer không trim, `feedback_id` chỉ khi đúng 1 feedback, ordering theo thứ tự authored); TU-06 #5 (chưa xử lý `versionchange`/`blocked` của IndexedDB; race giữa nhiều tab chưa khóa, chỉ tuần tự hóa trong một trang; migration schema P-8); số attempt trong LearnerProgress có thể thấp hơn số attempt thật nếu cập nhật progress lỗi (#4 chọn không tạo attempt trùng, chưa có cơ chế đối soát).

## 8. BLOCKED
- DoD #1 và Product Acceptance: BLOCKED chờ G-01 (PO cung cấp nội dung đã duyệt tối thiểu 1 stage/1 lesson đủ block và các loại bài). Không có E2E trên nội dung thật; chỉ fixture tổng hợp.
- Hành trình A/B/C/D mới chạy trên fixture; "xem kết quả và tiến độ" đạt ở mức dữ liệu thô, không có quy tắc scoring/mastery (Q-03).
- FR-04 (short written response): blocked/not implemented theo CEO Q-02. Audio thật, ảnh thật, FR-06 (phát lại/tốc độ): không có asset đã duyệt.
- Không đánh dấu bất kỳ mục DoD nào đạt.

## 9. Độ phủ và hạn chế
- Không đo độ phủ dòng mã (chưa có công cụ coverage trong dev dependencies; thêm gói là thay đổi phụ thuộc ngoài phạm vi). Độ phủ được nêu theo yêu cầu: FR/AC có test là schema, kiểm bài, progress, review, shell, player, journey A/B/C/D (spec §11 Functional, Quality & handover); không có test cho NFR hiệu năng mạng di động, bảo mật admin/import (không có), privacy trẻ em (quyết định mở §14).
- Test chạy trên Chrome hệ thống headless một trình duyệt, Linux; không kiểm Safari/Firefox, thiết bị thật, screen reader, mạng chậm.
- Số đo LCP chỉ là tham khảo trên máy cục bộ.
- Auditor khác hãng (Rev 2.3, TU-07) chưa chạy; `verifier_pass_sha`: pending.
