# ADR-0001 — Kiến trúc MVP English Teacher (trong khung AU-4)

- task: TU-01 | cấp: L2 | do Claude tạo
- Trạng thái: **PROPOSED** (chờ Verifier và cổng G1; chưa Accepted)
- Ngày: 2026-12-06
- Nhãn: mọi lựa chọn dưới đây là [ĐỀ XUẤT] của Factory, không phải quyết định đã duyệt, trừ các ràng buộc ghi rõ nguồn CEO (Q-01..Q-07) hoặc spec v1.0.
- Đầu vào: spec v1.0 (`origin/main`: `docs/source/ENGLISH_TEACHER_MVP_SPEC_v1.0.md`) §7, §9, §10, §11, §14; `docs/recon/TU-00-recon-report.md`; `docs/discovery/*` (PR #3); quyết định CEO 06/12 (Q-01..Q-07); điều kiện G0 (OPEN có điều kiện); khung kiến trúc AU-4.
- Phạm vi: chỉ ADR. Không code ứng dụng, không cài dependency vào repo, không nội dung giáo dục, không đổi phạm vi spec.
- Ngày tra cứu license/phiên bản: 2026-12-06, từ npm registry thật (`npm view`, và cài thử trong thư mục tạm ngoài repo để đọc `license` của cả cây phụ thuộc).

## 1. Bối cảnh và ràng buộc bắt buộc

Repo greenfield (TU-00): không stack, không lệnh, không test. Spec §9 yêu cầu đề xuất frontend, persistence, auth, hosting/chi phí, asset storage, test stack trước khi code. CEO đã khóa phạm vi:

| Mã | Ràng buộc giữ nguyên | Ảnh hưởng lên ADR này |
|---|---|---|
| Q-02 | FR-04 "short written response": blocked / not implemented; không bỏ, không đổi phạm vi FR-04 | Không thiết kế engine/UI/rubric cho loại bài này. Xem mục 4.3 |
| Q-03 | Chỉ lưu attempts và kết quả thô; không mastery rules, không `mastery_state` có giá trị suy diễn, không review recommendation, không ngưỡng/công thức scoring | Persistence chỉ có ghi attempts. Xem mục 4.4 |
| Q-04 | Local-only, không hosting, không dịch vụ ngoài, chi phí định kỳ 0 | Không có mục hosting/CI/CDN; xem mục 4.7 |
| Q-05 | Một learner profile cục bộ, không đăng nhập, không backend, không admin web; CLI import chỉ là [ĐỀ XUẤT] | Không auth. CLI import ghi [ĐỀ XUẤT]. Xem mục 4.5 |
| Q-06 | Synthetic fixtures có nhãn; DoD-01 chưa đạt | ADR không tuyên bố DoD đạt |
| Q-07 | Stage 00–07 placeholder/UNKNOWN đến khi có nguồn curriculum | Không viết tên/mô tả/mục tiêu stage |
| G0 | Approved=0; không đụng FR-04/mastery/hosting/auth; không đánh dấu DoD đạt | Tuân thủ |
| AU-4 | Chỉ trong khung: React + Vite + TS; JSON + schema validate có type; local-first IndexedDB qua repository interface; Vitest + Playwright + axe-core; không hosting; chỉ MIT/Apache-2.0/BSD/ISC; không telemetry; không API ngoài | Các mục dưới; lệch khung ghi rõ ở mục 6 |

## 2. Tóm tắt quyết định đề xuất

| # | Lớp | Đề xuất [ĐỀ XUẤT] | Trong khung AU-4? |
|---|---|---|---|
| D1 | Frontend | SPA React + TypeScript, build bằng Vite | Có |
| D2 | Nội dung | JSON trong repo, tách UI; schema khai báo bằng Zod (suy ra kiểu TS) | Có (thư viện validate là MIT) |
| D3 | Persistence | Repository interface (TypeScript) + bản cài IndexedDB qua `idb`; một learner profile cục bộ | Có |
| D4 | Auth / backend / admin | Không có | Có |
| D5 | Asset | File tĩnh trong `apps/web/public/assets` + manifest JSON, kiểm bằng validator | Có |
| D6 | Test | Vitest (unit/integration), Playwright (E2E), axe-core (a11y) | **Một phần**: license axe-core MPL-2.0; Playwright cần trình duyệt. Xem mục 6 |
| D7 | Hosting / CI / chi phí | Không hosting, không CI dịch vụ ngoài; chạy local; chi phí định kỳ 0 | Có |
| D8 | Dependency policy | Chỉ MIT/Apache-2.0/BSD/ISC, không telemetry, không API ngoài, kiểm license tự động | **Một phần**: cây phụ thuộc thực có MPL-2.0 và BlueOak-1.0.0. Xem mục 6 |
| D9 | Cấu trúc repo | Rút gọn từ spec §8, giữ ranh giới kiểm thử | Có (spec §8 cho phép đơn giản hóa nếu có ADR) |

Phương án 0 đồng chi phí định kỳ (yêu cầu của TU-01): toàn bộ đề xuất trên đã là phương án chi phí 0; chạy local không cần API key, không cần tài khoản dịch vụ nào.

## 3. Điều kiện khung AU-4, từng điều kiện

| # | Điều kiện AU-4 | Đáp ứng bởi | Trong khung? | Ghi chú |
|---|---|---|---|---|
| C1 | React | D1 | Có | |
| C2 | Vite | D1 | Có | Chọn dòng phiên bản ảnh hưởng license cây phụ thuộc, xem mục 6 (L-2) |
| C3 | TypeScript | D1 | Có | |
| C4 | Nội dung JSON | D2 | Có | |
| C5 | Schema validate có type | D2 (Zod) | Có | |
| C6 | Local-first, repository interface | D3 | Có | |
| C7 | IndexedDB | D3 (`idb`) | Có | |
| C8 | Một learner profile cục bộ | D3 | Có | |
| C9 | Không đăng nhập | D4 | Có | |
| C10 | Không backend | D4 | Có | |
| C11 | Không admin web | D4, D5 | Có | CLI import chỉ [ĐỀ XUẤT] (mục 4.5) |
| C12 | Vitest | D6 | Có | |
| C13 | Playwright | D6 | **Không chắc** | Gói Apache-2.0 (trong khung) nhưng cần tải/cài trình duyệt; UNKNOWN (L-3) |
| C14 | axe-core | D6 | **Không (lệch license)** | `axe-core` và `@axe-core/playwright` là MPL-2.0 (L-1) |
| C15 | Không hosting | D7 | Có | |
| C16 | Chi phí định kỳ 0 | D7 | Có | Chi phí một lần/ẩn: không phát hiện; xem R-3 |
| C17 | License chỉ MIT/Apache-2.0/BSD/ISC | D8 | **Không (lệch)** | MPL-2.0 (axe-core; lightningcss nếu Vite 8), BlueOak-1.0.0 (lru-cache qua jsdom). Mục 5, 6 |
| C18 | Không telemetry | D8 | **UNKNOWN** | Chưa kiểm từng gói; xem mục 5.3 |
| C19 | Không API ngoài (runtime ứng dụng) | D1–D5 | Có | Ứng dụng không gọi mạng ngoài; không font/CDN/analytics. Mạng chỉ cần khi `npm install` và tải trình duyệt Playwright (dev time), xem L-3 |

## 4. Chi tiết từng lựa chọn

### 4.1 D1 — Frontend: React + Vite + TypeScript SPA

- Lý do: chi phí 0, chạy local, typed contracts (NFR maintainability), hệ sinh thái test sẵn có; ranh giới feature theo spec §8 (`pathway`, `lesson-player`, `exercises`, `progress`, `review`).
- Phương án đã loại (trong khung hoặc ngoài khung, ghi để truy vết, không tự chọn lại):
  - Framework meta (Next.js, Remix): kéo SSR/hosting, ngoài mục tiêu local-only; ngoài khung AU-4.
  - Vue/Svelte/Solid: ngoài khung AU-4 (khung chỉ định React).
  - Vanilla TS không framework: trong khung chỉ ở mức "không dùng React", nhưng AU-4 chỉ định React nên không chọn.
- Hệ quả: ứng dụng là tĩnh; điều hướng dùng client-side routing (thư viện router: tùy chọn, chưa quyết, MIT nếu dùng; không bắt buộc ở ADR này). Mở file build bằng `file://` thường không chạy với ES module; cần máy chủ tĩnh cục bộ (`vite preview`). README (TU sau) phải ghi rõ.
- Đảo ngược: lớp UI tách khỏi content-schema và repository, nên đổi framework không đổi dữ liệu.

### 4.2 D2 — Nội dung JSON và schema validate có type

- Lý do: spec §7 tách dữ liệu khỏi UI, có version control; NFR "typed data contracts"; Zod cho một nguồn khai báo vừa validate runtime vừa suy ra kiểu TypeScript, dùng được cho cả app lẫn script validator.
- Phương án đã loại:
  - Ajv + JSON Schema (+ `json-schema-to-ts`): MIT, chuẩn mở, ít lock-in hơn; nhưng cần thêm công cụ sinh kiểu. Không loại hẳn: là phương án thay thế hợp lệ trong khung nếu PO ưu tiên tính portable của schema (NFR Portability). [Cần PO nếu muốn đổi]
  - YAML: spec cho phép JSON/YAML; chọn JSON cho khớp khung AU-4 và bớt một parser.
  - Kiểm bằng TS thuần không runtime: không từ chối được dữ liệu lỗi lúc chạy, trái spec §11 ("Schema reject data lỗi").
- Hệ quả: schema cho 7 thực thể spec §7 do TU-02 viết; ADR này không định nghĩa trường. Zod tạo ràng buộc API-thư viện; đổi sang JSON Schema cần viết lại phần khai báo (phạm vi: một package).
- Ranh giới: package `content-schema` không import React, để script validate chạy bằng Node.

### 4.3 FR-04 trong kiến trúc

- Loại bài "short written response": **blocked / not implemented** (Q-02). Không có engine, không có UI soạn bài viết, không có rubric, không có lưu bài viết tự do.
- Cách thể hiện (chi tiết do TU-02/TU-05, không tự quyết ở đây): schema có thể giữ định danh loại bài ở trạng thái "blocked" để không đổi phạm vi FR-04; validator không cho publish bài loại này. Nếu PO muốn hình thức khác, đó là quyết định của PO.
- Các loại FR-04 còn lại (single choice, multiple select, matching, ordering, typed answer, listen-and-select, đọc passage và trả lời) chấm deterministic theo answer key trong module thuần TypeScript, không phụ thuộc UI, không LLM (FR-05).

### 4.4 D3 — Persistence: repository interface + IndexedDB, một learner profile

- Lý do: spec §9 yêu cầu persistence qua service/repository interface; Q-04/Q-05 khóa local-only một profile; IndexedDB phù hợp lưu dữ liệu có cấu trúc, không cần backend; spec §14 cho phép local persistence nếu công bố không đồng bộ đa thiết bị.
- Giao diện (mức khái niệm, chưa phải code): repository cho `Attempt` (ghi, đọc theo exercise/lesson), `LearnerProgress` (trạng thái lesson, `last_activity`, tiếp tục bài đang học), cùng bản cài IndexedDB và bản in-memory cho test. Một `learner_id` cố định cục bộ.
- Giới hạn theo Q-03 (giữ nguyên):
  - Lưu: attempts (`submitted_answer`, `is_correct` suy từ answer key deterministic, `created_at`, …) và kết quả thô.
  - Không lưu/không tính: mastery rules, ngưỡng, công thức scoring, review recommendation. `mastery_state` nếu giữ trường thì chỉ là giá trị cố định `not_evaluated` (theo bảng điều hành CEO), không suy luận.
  - **Điểm chưa rõ (R-1 của G0, không tự quyết):** spec §7 có `score`, `best_score`, `last_score`; Q-03 cấm công thức scoring. ADR không định nghĩa các trường điểm; PO làm rõ khi duyệt AC của TU-05/06.
  - FR-09 (review): chỉ dựa trên danh sách lỗi đã ghi (attempts sai) liên kết về lesson/exercise đã duyệt; không có gợi ý.
- Phương án đã loại:
  - `localStorage`: hạn mức nhỏ, đồng bộ chặn luồng chính, không phù hợp dữ liệu attempts tăng dần; ngoài khung (AU-4 chỉ định IndexedDB).
  - Backend + database / BaaS (ví dụ dịch vụ đám mây): vi phạm Q-04/Q-05; ngoài khung.
  - SQLite WASM / OPFS: thêm độ phức tạp, ngoài khung (AU-4 chỉ định IndexedDB).
  - Dexie thay `idb`: Apache-2.0, hợp lệ trong khung, API cao hơn; không bắt buộc. `idb` chọn vì mỏng (ISC) và hạ rủi ro lock-in; đổi được vì có repository interface.
- Hệ quả và rủi ro (nêu cho PO, không giải quyết ở đây):
  - Dữ liệu chỉ tồn tại trong trình duyệt của một máy; xóa dữ liệu trình duyệt, chế độ riêng tư hoặc trình duyệt khác làm mất/không thấy tiến độ. Phải công bố "không đồng bộ đa thiết bị" (spec §14).
  - Xuất/nhập tiến độ để di chuyển (Portability NFR) là tính năng chưa có trong spec FR; **không tự thêm**; ghi là câu hỏi mở Q-A1 (mục 7).
  - Cần chiến lược phiên bản schema IndexedDB (migration) từ đầu; chi tiết cho TU-06.
  - Quyền riêng tư: dữ liệu ở máy người học, không gửi đi; nhóm tuổi/dữ liệu trẻ em vẫn là quyết định mở của PO (spec §14).

### 4.5 D4 — Không auth, không backend, không admin web; CLI import [ĐỀ XUẤT]

- Q-05: một learner profile cục bộ, không đăng nhập, không backend, không admin web. ADR không đề xuất gì trái điều này.
- Content administrator (spec §3) được thực hiện qua "controlled JSON import". **[ĐỀ XUẤT, chưa được duyệt]:** một script CLI Node (`scripts/validate-content`, có thể kèm `scripts/import-content`) chạy lúc build/phát triển để validate và đưa nội dung đã duyệt vào bundle tĩnh. CLI này không phải quyết định đã duyệt (R-2 của G0); tới khi CEO/PO duyệt, TU liên quan chỉ coi là đề xuất.
- Phương án đã loại: CMS/admin web (ngoài phạm vi spec §5 và Q-05); import qua giao diện người học (mở bề mặt tấn công và chưa được duyệt).
- Hệ quả: nội dung chỉ đổi qua commit/build; người học không nạp nội dung được ở runtime. Phù hợp "UI không hardcode curriculum" vì UI đọc từ JSON đã validate.

### 4.6 D5 — Asset qua manifest

- Asset (audio, hình tĩnh PNG/JPG/SVG/WebP) là file tĩnh trong `apps/web/public/assets` (hoặc `content-drafts/assets-manifest` + thư mục asset), tham chiếu qua manifest JSON có metadata license/QA (spec FR-06/07, §7). Validator kiểm tham chiếu tồn tại hoặc optional.
- Lý do: không cần storage dịch vụ; đúng spec §9 "asset qua manifest"; chi phí 0.
- Phương án đã loại: object storage/CDN (ngoài Q-04); lưu asset trong IndexedDB (phức tạp, không cần); `data:` URI trong JSON (phình bundle).
- Hệ quả: không có asset thật, không audio/hình giáo dục trong phạm vi hiện tại (Q-06); chỉ khe trống có nhãn/fixture synthetic. Thiếu asset optional không được làm crash (NFR).

### 4.7 D7 — Hosting, CI, chi phí

- Không hosting (Q-04). Chạy bằng `vite dev` / `vite preview` trên máy người dùng. Không đăng ký tài khoản dịch vụ nào. Chi phí định kỳ: **0**; không có số liệu giá bên thứ ba nào được dùng nên không có nguồn giá cần dẫn.
- CI: ADR không đề xuất CI dịch vụ ngoài (ngoài Q-04). Kiểm tra chạy bằng lệnh local (`npm test` v.v. do TU sau đặt). Nếu PO muốn CI, là quyết định mới.
- Phương án đã loại: hosting tĩnh miễn phí (GitHub Pages, Netlify, Cloudflare Pages…): vi phạm "không hosting"/"không dịch vụ ngoài" của Q-04; ghi nhận chỉ như lựa chọn tương lai cần quyết định riêng.
- Hệ quả: "pilot private/self-use" (spec §14). Phát hành công khai là quyết định riêng, và khi đó mới cần ADR hosting.
- Điểm cần xác nhận (R-3): môi trường máy PO chưa biết (TU-00 mục 2); cần Node ^22.12 hoặc mới hơn nếu dùng Vitest 5/Vite 8 (xem mục 5).

### 4.8 D6 — Test stack

- Vitest: unit (schema, answer checking, repository) và integration (lesson/submission); IndexedDB trong test dùng bản in-memory của repository hoặc `fake-indexeddb` (Apache-2.0).
- Playwright (`@playwright/test`, Apache-2.0): E2E cho first visit / continue / review (spec §11). Trình duyệt: xem L-3.
- axe-core: kiểm accessibility smoke (spec §11, FR-11). License MPL-2.0: xem L-1.
- Môi trường DOM cho unit UI: `jsdom` (MIT) + `@testing-library/react` (MIT) là tùy chọn, không thuộc khung chỉ định nhưng cùng license hợp lệ; nếu PO muốn đúng chữ khung (chỉ Vitest/Playwright/axe), có thể bỏ và test UI qua Playwright. [Cần ghi nhận, không tự quyết]
- Phương án đã loại: Jest (không lỗi nhưng ngoài khung; Vitest tích hợp Vite); Cypress (ngoài khung); Pa11y/Lighthouse CI (ngoài khung).
- Hệ quả: E2E không chạy được nếu không có trình duyệt tương thích (R-4).

### 4.9 D9 — Cấu trúc repo (rút gọn spec §8)

Giữ ranh giới logic của spec §8, rút gọn nếu cần (spec cho phép với ADR):

```
apps/web/            (React app; src/features/{pathway,lesson-player,exercises,progress,review})
packages/content-schema/   (Zod schema + kiểu; không phụ thuộc React)
scripts/validate-content/  (CLI validate; import-content là [ĐỀ XUẤT])
content/             (JSON; chỉ fixture synthetic gắn nhãn hoặc nội dung PO cung cấp)
tests/{e2e,fixtures,content-validation}/
docs/{adr,recon,discovery}/
```

- Quản lý package: npm workspaces (không thêm công cụ ngoài). `content-loader` và `shared-types` của spec §8 có thể gộp vào `content-schema`/app ở giai đoạn đầu; tách khi cần. [ĐỀ XUẤT]
- Lý do: ít phần chuyển động; vẫn tách UI / schema / script.
- Phương án đã loại: monorepo công cụ (pnpm/turbo/nx): thêm dependency và độ phức tạp, không cần ở quy mô này. Cấu trúc spec §8 đầy đủ ngay từ đầu: nhiều package rỗng.
- Đảo ngược: chuyển giữa các cấu trúc là di chuyển thư mục và sửa import, không đổi dữ liệu.

## 5. Bảng license dependency dự kiến

Nguồn: `npm view <gói> license version` và đọc trường `license` trong `package.json` của toàn bộ cây phụ thuộc (95 gói, cài thử với `--ignore-scripts` trong thư mục tạm ngoài repo, nền tảng linux-x64), ngày 2026-12-06. Phiên bản là bản mới nhất lúc tra cứu, **chưa phải phiên bản được chốt**; chốt phiên bản và lockfile là việc của TU thực thi. Cột "Trong khung" xét riêng license so với MIT/Apache-2.0/BSD/ISC.

### 5.1 Dependency trực tiếp dự kiến

| Gói | Vai trò | Phiên bản tra cứu | License | Trong khung? |
|---|---|---|---|---|
| react | UI | 19.3.1 | MIT | Có |
| react-dom | UI | 19.3.1 | MIT | Có |
| vite | build/dev server | 8.4.1 | MIT (gói) | Có (gói); cây phụ thuộc xem 5.2 |
| @vitejs/plugin-react | Vite plugin | 6.3.1 | MIT | Có |
| typescript | ngôn ngữ/type check | 7.0.2 | Apache-2.0 | Có |
| zod | schema + kiểu | 4.6.7 | MIT | Có |
| idb | IndexedDB wrapper | 8.0.4 | ISC | Có |
| vitest | unit/integration | 5.1.2 | MIT | Có |
| @playwright/test | E2E | 1.65.2 | Apache-2.0 | Có (license); trình duyệt UNKNOWN (L-3) |
| axe-core | accessibility engine | 4.14.1 | **MPL-2.0** | **Không** (L-1) |
| @axe-core/playwright | tích hợp axe với Playwright | 4.14.1 | **MPL-2.0** | **Không** (L-1) |
| fake-indexeddb | test IndexedDB (tùy chọn) | 6.2.9 | Apache-2.0 | Có |
| jsdom | môi trường DOM test (tùy chọn) | 31.0.1 | MIT | Có (gói); phụ thuộc `lru-cache` BlueOak-1.0.0 (L-2) |
| @testing-library/react | test UI (tùy chọn) | 16.3.3 | MIT | Có |
| @types/react, @types/react-dom | kiểu | (không tra riêng) | UNKNOWN | UNKNOWN (cây cài thử không báo ngoài tập hợp dưới; gói types DefinitelyTyped thường MIT, **không xác nhận riêng**) |
| Thư viện router (tùy chọn, ví dụ react-router-dom) | điều hướng | 7.18.7 (nếu chọn) | MIT | Có nếu chọn; chưa quyết |
| Alternatives đã tra: ajv 8.20.0 (MIT), dexie 4.4.7 (Apache-2.0) | thay thế D2/D3 | | | Có |

### 5.2 Kết quả quét toàn cây (95 gói, tập trực tiếp ở trên, trừ router/ajv/dexie/types)

| License | Số gói | Trong khung? |
|---|---|---|
| MIT | 73 | Có |
| Apache-2.0 | 10 | Có |
| ISC | 3 | Có |
| BSD-2-Clause | 2 | Có |
| BSD-3-Clause | 2 | Có |
| MPL-2.0 | 4 (`axe-core`, `@axe-core/playwright`, `lightningcss`, `lightningcss-linux-x64-gnu`) | **Không** |
| BlueOak-1.0.0 | 1 (`lru-cache` qua `jsdom`) | **Không** (không thuộc danh sách 4 license) |

Ghi chú:
- `lightningcss` (MPL-2.0) là phụ thuộc của `vite@8.4.1` (xác nhận qua `npm ls` và `npm view`). `vite@7.3.x` có phụ thuộc `fdir`, `rollup`, `esbuild`, `postcss`, `picomatch`, `tinyglobby` và **không** liệt kê `lightningcss`; tuy nhiên license của từng gói con của Vite 7 chưa được quét thật. Việc chọn Vite 7 hay 8 là điểm cần quyết (L-2), không tự quyết.
- Gói nhị phân theo nền tảng (ví dụ `lightningcss-<os>`, `@rollup/*`, `@esbuild/*`) khác nhau theo OS; quét chỉ phủ linux-x64. Các bản macOS/Windows: UNKNOWN (cùng gói mẹ nên nhiều khả năng cùng license, **không xác nhận**).
- Quét chỉ đọc trường `license` của `package.json`; không thay cho kiểm tra tệp LICENSE/NOTICE. Nên có kiểm license tự động trong TU thực thi (công cụ kiểm: chưa chọn; tự viết bằng script Node không thêm dependency là khả dĩ).

### 5.3 Telemetry và API ngoài

- Trạng thái: **UNKNOWN**. Chưa đọc mã/tài liệu từng gói để xác nhận không có telemetry. Cần kiểm trước khi chốt (ví dụ cờ/biến môi trường tắt thu thập nếu có, theo tài liệu chính thức của từng công cụ build/test).
- Runtime ứng dụng: thiết kế không gọi mạng ngoài; không dùng CDN/font ngoài/analytics. Trách nhiệm kiểm: test E2E có thể chặn mọi request ngoài origin để chứng minh (đề xuất cho TU-07).
- Dev time: `npm install` truy cập npm registry; Playwright tải trình duyệt từ máy chủ của Playwright. Đây là truy cập mạng lúc phát triển, không phải API ngoài của ứng dụng; có thể PO muốn xem lại cách hiểu "không API ngoài" (Q-A3).

## 6. Điểm lệch khung / không chắc (không tự quyết)

| Mã | Điểm | Chi tiết | Tác động | Cần ai quyết |
|---|---|---|---|---|
| L-1 | axe-core MPL-2.0 | AU-4 yêu cầu axe-core nhưng license axe-core và `@axe-core/playwright` là MPL-2.0, không thuộc MIT/Apache-2.0/BSD/ISC. Hai điều kiện AU-4 mâu thuẫn nhau | Không thể thỏa đồng thời "dùng axe-core" và "chỉ 4 license" | CEO/PO: chấp nhận ngoại lệ MPL-2.0 cho công cụ test (dev-only, không đóng gói vào bundle app) hay đổi công cụ a11y. Chưa tra phương án thay thế đáp ứng license; không đề xuất ở đây |
| L-2 | License trong cây phụ thuộc của công cụ build/test | `lightningcss` MPL-2.0 (Vite 8); `lru-cache` BlueOak-1.0.0 (jsdom 31). Hai điều này nằm ngoài danh sách 4 license dù gói trực tiếp là MIT | Điều kiện C17 không đạt nếu dùng đúng các phiên bản này | CEO/PO: chấp nhận ngoại lệ, hoặc chọn phiên bản/gói khác (ví dụ Vite 7.x, bỏ jsdom và test UI qua Playwright). Quét đầy đủ phương án thay thế chưa làm. Nếu chọn phương án khác, cần quét license lại |
| L-3 | Playwright browsers | `@playwright/test` cần trình duyệt; thư mục cache Playwright chưa có trong môi trường TU-00; chưa kiểm khả năng tải qua allowlist; chỉ có Chrome for Testing hệ thống trong môi trường sandbox, máy PO UNKNOWN. Bản trình duyệt kèm theo có license riêng (chưa tra) | E2E (C13) có thể không chạy được; ảnh hưởng TU-07 | CEO/PO: cho phép tải trình duyệt Playwright qua mạng, hoặc dùng Chrome cài sẵn, hoặc hoãn E2E. Chưa thử cài hay chạy |
| L-4 | `jsdom`/`@testing-library/react` | Ngoài chữ khung (chỉ Vitest/Playwright/axe) nhưng license hợp lệ (trừ phụ thuộc L-2) | Nhỏ | Ghi nhận; có thể bỏ |
| L-5 | Telemetry | UNKNOWN (mục 5.3) | C18 chưa chứng minh được | Verifier/TU thực thi kiểm trước khi G1 đóng hoàn toàn nếu cần |
| L-6 | Phiên bản | Chỉ là kết quả tra cứu ngày 2026-12-06; Vitest 5 yêu cầu Node `^22.12 || ^24 || >=26`; môi trường sandbox có Node v22.23.5 (đạt), máy PO UNKNOWN | Khả năng chạy trên máy PO | PO xác nhận Node (TU-00 câu hỏi mở) |
| L-7 | Trường điểm | Spec §7 có `score`/`best_score`; Q-03 cấm công thức scoring (R-1 của G0) | Ảnh hưởng schema Attempt/Progress | PO khi duyệt AC TU-05/06 |

Kết luận tự đánh giá: kiến trúc D1–D5, D7, D9 **nằm trong khung AU-4**. D6 (axe-core, Playwright) và D8 (license/telemetry) **không hoàn toàn nằm trong khung** do L-1, L-2, L-3 và L-5; theo quy tắc "lệch khung → BLOCKED", các điểm này cần CEO xác định trước khi G1 coi là đạt. ADR không tự chấp nhận ngoại lệ.

## 7. Câu hỏi mở cho PO/CEO

- Q-A1: Có cần chức năng xuất/nhập tiến độ cục bộ để giảm rủi ro mất dữ liệu IndexedDB (Portability) không? Hiện không thuộc FR; chưa thêm.
- Q-A2: Chọn xử lý L-1, L-2, L-3 (xem bảng mục 6).
- Q-A3: "Không API ngoài" chỉ áp dụng cho runtime ứng dụng, hay cả mạng lúc phát triển (npm registry, tải trình duyệt Playwright)?
- Q-A4: Router (tùy chọn) và thư viện test DOM (tùy chọn): chấp thuận dùng hay bỏ.
- Các quyết định mở của spec §14 vẫn mở và không bị ADR này đóng: nhóm tuổi/dữ liệu trẻ em, ngôn ngữ UI/brand, progression giữa stage, public release.

## 8. Hệ quả tổng thể và đảo ngược

- Mỗi lựa chọn ở mục 2 đảo ngược được độc lập: UI (framework) tách khỏi `content-schema` và repository; thư viện schema tách trong một package; IndexedDB sau repository interface (thay được bằng bản in-memory hoặc backend sau này mà không đổi UI); test stack độc lập với mã app.
- Không có quyết định nào ở đây ràng buộc nội dung giáo dục, đóng DoD, hoặc mở lại phạm vi FR-04/mastery/hosting/auth.
- Việc tiếp theo (ngoài ADR này): Verifier đối chiếu ADR với spec §9, §10, §14 và khung AU-4; CEO quyết L-1..L-3 trước khi G1 mở.
