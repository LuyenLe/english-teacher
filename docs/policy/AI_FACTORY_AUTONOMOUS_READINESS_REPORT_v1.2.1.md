# AI_FACTORY_AUTONOMOUS_READINESS_REPORT

**Dự án:** AI Project Factory – English Teacher (Pilot 1) + KIẾN TẠO / BANYA (workstream chuẩn bị)
**Execution window:** 06–13/12/2026
**Phiên bản:** 1.2.1 (bản hoàn thiện cuối) · lập ngày 06/12/2026 (thay thế v1.2 cùng ngày, v1.1 ngày 05/12 và v1.0 ngày 03/12) · **Trạng thái:** chờ CEO làm S-01..S-07 và ký một lần CEO Pre-launch Authorization
**Baseline áp dụng:** AI Project Factory Revision 2.3 (không đổi, ngoại trừ ba Change Request CR-01..CR-03 ở mục 1); English Teacher MVP Repository Spec v1.0
**Tài liệu đi kèm:** `CEO_PRE_LAUNCH_AUTHORIZATION.md` (một trang; phần quyết định của CEO nằm ở đó)

**Quy ước trạng thái bằng chứng**

| Nhãn | Nghĩa |
|---|---|
| **VERIFIED** | Đã kiểm tra trực tiếp trong phiên này (ghi lệnh/kết quả), hoặc có trong tài liệu chính thức của Anthropic (ghi nguồn ở cuối báo cáo) |
| **ASSUMED** | Suy luận hợp lý nhưng chưa kiểm tra; phải xác nhận trước khi dựa vào |
| **UNKNOWN** | Chưa có thông tin; ghi rõ cách xác minh |
| [ĐỀ XUẤT] | Phương án của Claude, cần CEO duyệt |
| [CẦN CEO] | Quyết định thuộc quyền CEO; Claude không tự điền |

**Ghi chú độc lập:** báo cáo này do chính phiên đã soạn Factory Rev 2.3 và gap list G-01..G-14 viết. Theo Rev 2.3 D07, phiên này không được làm phiên Discovery (E1) hay Verifier trong thí nghiệm chính thức. Phương án B không chạy E1, nhưng Discovery và Verifier vẫn chạy trong session mới, không phải phiên này.

### Thay đổi v1.2.1 so với v1.2

| # | Nội dung | Xử lý | Mục |
|---|---|---|---|
| A | Sáu năng lực cốt lõi đã được Founder xác lập | Chép nguyên văn vào `FOUNDER_DECISIONS.md` (tệp đi kèm), mục A, gắn `[APPROVED]`. Cột mô tả để trống vì chưa có nguồn; không diễn giải. Ngày xác lập không bắt buộc | 6.1, 6.1b, 6.2, 6.3, S-06 |
| B | HB-2: quyền merge | Kiểm tài liệu GitHub và Claude Code: danh tính của session **là danh tính CEO**, nên quy tắc theo vai trò (ai được merge) không tách được Claude khỏi CEO. Cách kỹ thuật khả thi: ruleset **Restrict updates** không bypass trên nhánh đích + Claude không có quyền Administration + CEO tắt ruleset tạm thời để merge. HB-2 gồm 4 kiểm tra a–d. **HB-2 chưa PASS: chưa có repo để kiểm chứng.** Phát hiện điều kiện P0: ruleset trên repo private cần gói GitHub trả phí | 3.1, 3.4, 3.5, 3.7, 8.2, 13.2, 14, RK-01, RK-17 |

**Sửa đồng bộ S-04 (cùng ngày 06/12/2026, vẫn v1.2.1):** mục 13.1 còn ghi cấu hình cũ "PR bắt buộc"; đã đổi thành ruleset `no-merge-window` (Restrict updates + Restrict deletions + Block force pushes, bypass trống, Active, nhánh mặc định của 3 repo và `integration` của english-teacher, tắt Allow auto-merge). Dòng S-04 ở mục 13.1 và danh sách việc của CEO ở mục 14 đã khớp mục 3.7 và Authorization. HB-2 vẫn chưa PASS.

**Kiểm tra v1.2.1 (kết quả thực tế):** 63 phép kiểm tra tự động trên ba tệp (báo cáo, Authorization, `FOUNDER_DECISIONS.md`): sáu năng lực khớp nguyên văn ở cả ba chỗ; HB-2 a–d, P0, phương án thay thế, quy tắc "không PR nào nhắm `claude/*`" có ở cả hai tài liệu; S-01..S-08, AU-1..AU-6, HB-1..HB-5, D-1..D-6 đồng bộ. 61 đạt; 2 phép "không đạt" chỉ khớp vào các dòng lịch sử của change log v1.2, còn phần nội dung chính (từ mục 1 trở đi) không còn chuỗi cũ. **HB-2 chưa PASS: chưa kiểm chứng được vì chưa có repo thật.**

### Thay đổi v1.2 so với v1.1 (lượt hoàn thiện cuối)

| # | Vấn đề | Cách xử lý | Vị trí đã sửa | Kết quả kiểm tra (06/12) |
|---|---|---|---|---|
| 1 | Sáu năng lực cốt lõi chưa có trong tài liệu nào Claude đọc được; cần phân biệt đã phê duyệt và còn chờ | **Không ghi tên năng lực nào.** Thêm mẫu `FOUNDER_DECISIONS.md` có 6 ô CAP-1..CAP-6 để CEO chép nguyên văn từ Founder; mỗi dòng gắn `[APPROVED <ngày>]` hoặc `[PENDING]`; ô trống = UNKNOWN; KT-05..KT-08 chỉ chạy cho mục `[APPROVED]` | Báo cáo: 1 (điểm 5), 6.1, 6.1b, 6.2, 6.3, 6.5, 7, 8.2 (S-06). Authorization: S-06, AU-3 | Đạt: 6 ô CAP để trống, cả hai tài liệu cùng quy tắc APPROVED/PENDING/UNKNOWN |
| 2 | Cron không có trường năm → heartbeat lặp lại ở các năm sau | Đối chiếu tài liệu: **nền tảng không có ngày hết hạn cho task lặp lại** (chỉ task chạy một lần tự tắt). Dùng ba lớp: lịch giới hạn ngày-tháng, guard no-op trong prompt, **CEO xóa/tắt trước 14/12/2026**. Điều kiện xác nhận đã tắt: trang task + tin "HEARTBEAT OFF" + log không có lượt mới. Quá hạn thì HANDOVER cảnh báo | Báo cáo: 9.4 (H-02, khối "Xác nhận heartbeat đã tắt"), 11, RK-16, D-6, nguồn. Authorization: AU-6(c), S-08, mục D | Đạt: hạn 14/12/2026 và điều kiện tắt khớp ở cả hai tài liệu; chi phí nếu quên đã nêu (tối đa 48 lượt nếu lịch giới hạn ngày hoạt động) |
| 3 | "Session/ngày" dễ bị hiểu là phép đo token; quota dùng chung | Định nghĩa là **bộ đếm số session làm việc/ngày (N), không đo token**. Một quy tắc: không mở session mới khi đạt N. **N do CEO điền, Claude không đặt.** Nêu rõ hạn mức chung với RUVENIX/ARF, không chia được; cách ước lượng thô bằng % hạn mức trước/sau smoke test. Heartbeat tính riêng | Báo cáo: 1 (điểm 6), 9.4 (H-06, khối "Quota dùng chung"), RK-02. Authorization: AU-5 | Đạt: không có con số N nào do Claude đề xuất; cả hai tài liệu cùng định nghĩa |
| 4 | PR con có thể xây tiếp trên PR cha đã bị bác hoặc đổi | Mỗi PR ghi `parent_pr`, `base_branch`, `base_sha`, `depends_on`, `verifier_pass_sha`; 4 điều kiện hợp lệ; cha mất cơ sở → con `dependency_invalid`, **dừng**, Planner đánh giá giữ/làm lại, mặc định làm lại; kiểm mỗi lượt heartbeat (H-12) | Báo cáo: 3.4, 3.6, 4, 7, 9.1–9.2, H-12, 11, RK-14. Authorization: AU-2 | Đạt: các trường có trong registry, quy tắc dừng, hàng failure và rủi ro đều có |
| 5 | Smoke test đánh đồng mọi capability | Tách **hard blocker HB-1..HB-5** (clone/push/PR; Claude không merge được và không sửa được ruleset, CEO merge được; credits tắt; heartbeat tạo-chạy-tắt được; `npm install` riêng English Teacher) khỏi **D-1..D-6** (Projects, Playwright, PR xếp chồng, đọc usage, giới hạn đồng thời, cron ngày/tháng). Mỗi mục có phạm vi và hậu quả; lỗi D chỉ chặn đúng task, không chặn ký | Báo cáo: 13.2, 5.2, 8.2 (S-07), 14. Authorization: S-07 | Đạt: Projects và Playwright chỉ ở nhóm D; HB-5 hỏng chỉ hạ English Teacher xuống L0/L1, KIẾN TẠO vẫn chạy |

**Rà lại luồng sau khi sửa v1.2 (kết quả thực tế):** chạy 42 phép kiểm tra tự động trên hai tài liệu, 42 đạt: S-01..S-08 và AU-1..AU-6 có mặt ở cả hai; không còn tham chiếu H-01..H-11 hay "8 việc cài đặt" sai; các mục tham chiếu 3.6, 6.1b, 9.3, 9.4, 13.2 tồn tại. Rà logic phát hiện một mâu thuẫn và đã sửa: báo cáo nói thiếu AU-2 thì chỉ L0/L1, còn Authorization nói không khởi chạy; nay cả hai: thiếu AU-1 hoặc AU-4 → L0/L1, thiếu AU-2, AU-5 hoặc AU-6 → không khởi chạy. Không phát hiện blocker mới. Rev 2.3 không bị sửa; kiến trúc và tính năng không đổi.

### Thay đổi v1.1 so với v1.0

| # | Yêu cầu của CEO (05/12) | Cách xử lý trong v1.1 | Mục |
|---|---|---|---|
| 1 | Nguồn tài liệu KIẾN TẠO/BANYA | Charter và quyết định Founder do CEO đưa vào repo (hai tệp xác định). Claude không tạo Charter từ giả định. Thiếu tệp thì KIẾN TẠO không chạy | 6.1 |
| 2 | CR-02: chưa cho tự merge | Claude chỉ tạo branch, commit, push, PR và chờ Verifier PASS; không merge vào bất kỳ nhánh nào. PR chồng nhau; CEO merge khi về. Có danh sách điều kiện để bật auto-merge sau này | 3.4, 3.5, 9.1, 9.3 |
| 3 | KIẾN TẠO song song | Ở mức discovery, PRD, UX, chuẩn bị prototype; chỉ tài liệu; không phải Pilot 2 chính thức | 6.5, 6.6 |
| 4 | Phương án B cho D07 | Operational pilot; không E1–E7; không tuyên bố Factory Acceptance | 5.4 |
| 5 | Giới hạn scheduled task | Một heartbeat duy nhất, hết hạn theo lịch, chống chạy trùng, giới hạn retry, dừng khi chạm trần usage | 9.4, 11 |
| 6 | Rà lại CEO Approval Packet | Từ 13 mục M + 3 mục R + 2 lựa chọn xuống còn S-01..S-07 (cài đặt và kiểm tra, không phải quyết định), S-08 (ký một lần 6 điều khoản, khởi chạy) | 8, 13 |

**Đính chính và hệ quả phát sinh (không phải yêu cầu mới, nhưng cần CEO biết):**
- v1.0 chỉ nhắc cổng G0/G1. Rev 2.3 còn cổng **G2** (schema, sau TU-02) chặn TU-03. v1.1 đưa G2 vào phê duyệt trước, có điều kiện (mục 5.3, 9.1).
- Vì không tự merge, một TU chỉ được coi là "đủ điều kiện làm tiếp" khi PR của nó có Verifier PASS, không cần merge (trạng thái `verified_pr_open`, mục 4). Khi CEO về sẽ có chuỗi PR chồng nhau cần xem theo thứ tự (rủi ro RK-14).
- Các quyết định B1, B2, B3, B4, B6 không còn do CEO duyệt trước, vì đã có mặc định an toàn, đảo ngược được (mục 5.2b).
- Claude không được tạo, sửa hay nhân bản scheduled task nào ngoài heartbeat duy nhất mà CEO ra lệnh tạo (H-01).

---

## 1. Executive summary

**Kết luận: CONDITIONAL GO cho English Teacher; NO-GO cho KIẾN TẠO cho đến khi Charter và quyết định Founder có trong repo.** Chi tiết điều kiện ở mục 14.

1. **Môi trường chạy phải là Claude Code cloud, không phải phiên chat hiện tại.** Theo tài liệu chính thức, cloud session tiếp tục chạy khi đóng máy, chạy song song được, push branch và tạo pull request trên GitHub, và có scheduled task chạy không cần người trực (VERIFIED – tài liệu). Phiên chat hiện tại không đáp ứng: không tới được npm registry, không có GitHub, tiến trình nền dừng sau vài phút (VERIFIED – kiểm tra 03/12). Các khả năng của cloud chưa được chạy thử trên tài khoản CEO, nên phải có **smoke test 30 phút trước khi rời máy** (S-07).
2. **Claude không thể tạo repository.** CEO tạo 3 repo private rỗng và cài Claude GitHub App cho đúng 3 repo. Không cần, và không được, gửi personal access token qua chat.
3. **Ba Change Request** (so với Rev 2.3):
   - **CR-01** – tự vận hành và song song trong 06–13/12 (Rev 2.3 D10 quy định Phase 1 điều phối thủ công, mỗi lần một TU).
   - **CR-02 (đã thu hẹp)** – cổng G0/G1/G2 được duyệt trước có điều kiện; Claude **chỉ tạo branch, commit, push, PR và chờ Verifier PASS; không merge** vào bất kỳ nhánh nào. Mỗi PR ghi parent PR và base SHA; PR cha bị bác hoặc đổi thì task con dừng (mục 3.6). Điều kiện để bật auto-merge sau này ở mục 9.3.
   - **CR-03 (đã làm rõ)** – KIẾN TẠO chạy song song ở mức discovery, PRD, UX, chuẩn bị prototype; chỉ tài liệu; **không phải Pilot 2 chính thức**.

   Không duyệt AU-1 (CR-01) hoặc AU-4 (cổng của CR-02): Factory chỉ làm ở cấp L0/L1 (đọc và đề xuất). Không duyệt AU-2 (không merge), AU-5 (N) hoặc AU-6: không khởi chạy.
4. **Thí nghiệm Factory: CEO đã chọn Phương án B.** Lần chạy 06–13/12 là *operational pilot*: không niêm phong ground truth, không chạy E1–E7, không tuyên bố Factory Acceptance (trạng thái ghi là "Chưa đánh giá"). Thí nghiệm chính thức chạy lại sau với ground truth mới (mục 5.4).
5. **KIẾN TẠO:** không có Charter hay tài liệu nguồn nào Claude đọc được. CEO đưa hai tệp vào `kien-tao/docs/source/`: `CHARTER.md` và `FOUNDER_DECISIONS.md`. Tệp thứ hai đã được điền sẵn mục A với **sáu năng lực cốt lõi do Founder xác lập, chép nguyên văn và gắn `[APPROVED]`** (tệp đi kèm); mô tả từng năng lực và các mục B–F chưa có, để UNKNOWN. Claude không viết, đoán hay diễn giải. Thiếu Charter thì KIẾN TẠO không chạy; có Charter thì chạy discovery; có cả hai tệp thì chạy PRD, UX, chuẩn bị prototype, **chỉ cho các mục `[APPROVED]`** (mục 6.1).
6. **Usage dùng chung** với RUVENIX và ARF (VERIFIED – tài liệu): một hạn mức 5 giờ và một hạn mức tuần cho tất cả, **không chia được phần riêng** cho Factory. Factory chỉ có một **trần mềm vận hành**: số session làm việc mỗi ngày (N) do CEO điền ở AU-5. N là bộ đếm số session, **không đo token**; Claude không tự đặt N. Usage credits tắt; chạm hạn mức cứng thì dừng (mục 9.4).
7. **Khối lượng việc của CEO:** S-01..S-07 (cài đặt và kiểm tra, khoảng 2–2,5 giờ, ASSUMED, chưa kể thời gian chuẩn bị `FOUNDER_DECISIONS.md`), rồi S-08: ký một lần 6 điều khoản, giao lệnh khởi chạy, tạo heartbeat, đặt nhắc xóa heartbeat. Smoke test tách **hard blocker HB-1..HB-5** (phải đạt trước khi ký) khỏi **kiểm tra có thể trì hoãn D-1..D-6** (lỗi chỉ chặn đúng task liên quan; mục 13.2).
8. **Kết luận cuối:** English Teacher **CONDITIONAL GO**; KIẾN TẠO **NO-GO** cho đến khi `CHARTER.md` có trong repo (tự chuyển, không cần rà soát thêm). Danh sách thao tác còn lại ở mục 14.
9. **Quyền merge (HB-2) – chưa PASS.** Chỉ có kiểm soát bằng cấu hình GitHub mới ngăn được Claude merge; quy định trong prompt không phải biện pháp kiểm soát. Cách làm và giới hạn ở mục 3.7. Điều kiện P0: GitHub của CEO phải cho tạo ruleset trên repo private (cần gói trả phí theo tài liệu GitHub; UNKNOWN gói hiện tại). Không đạt P0 hoặc HB-2 thì **không khởi chạy autonomous**.

---

## 2. Actual execution environment

### 2.1 Phiên hiện tại (Claude chat, cloud workspace) – đã kiểm tra 03/12/2026

| Kiểm tra | Kết quả | Trạng thái |
|---|---|---|
| Runtime | Linux x86_64, 2 vCPU, 7,8 GB RAM; Node v22.23.5, npm 10.9.9, Python 3.13.18, git 2.43.0, gh 2.89.0 | VERIFIED (lệnh `node -v`, `nproc`…) |
| Mạng tới npm registry | `Could not resolve host: registry.npmjs.org` | VERIFIED – **không cài được package** |
| Mạng tới GitHub | `api.github.com` trả 200; `github.com` trả 400 | VERIFIED; push/clone chưa thử được vì không có repo |
| Tài khoản GitHub | `list_repos`: "no GitHub account linked" | VERIFIED |
| Connector | Không có connector nào | VERIFIED |
| Scheduled task hiện có | Không có | VERIFIED |
| Tiến trình nền sau khi trả lời | Thường dừng sau vài phút | VERIFIED (mô tả môi trường) |

**Kết luận:** phiên chat này không dùng được để build hay test English Teacher, và không tự chạy trong cửa sổ 06–13/12.

### 2.2 Môi trường đề xuất: Claude Code cloud (claude.ai/code) – trả lời 7 câu hỏi

| # | Câu hỏi | Trả lời | Trạng thái |
|---|---|---|---|
| 1 | Chạy tiếp khi CEO tắt máy? | Cloud session tiếp tục chạy sau khi đóng laptop; scheduled task chạy trên hạ tầng cloud nên vẫn chạy khi laptop đóng | VERIFIED – tài liệu |
| 2 | Task dài, khôi phục khi gián đoạn? | VM tạm dừng khi rảnh (giữ file), có thể bị thu hồi rồi dựng lại. Lệnh foreground mặc định chờ 2 phút, tối đa 10 phút; lệnh chuyển nền chạy thêm tối đa 30 phút. Session chờ phê duyệt có thể hết hạn. → Trạng thái phải nằm trong Git, không nằm trong VM | VERIFIED – tài liệu |
| 3 | Hai workstream song song? | Mỗi cloud session chạy độc lập; Projects cho phép nhiều thread song song. Có giới hạn số task chạy cùng lúc, chưa rõ con số. Projects đang public beta và rollout dần cho Pro/Max/Ultra | VERIFIED (song song); UNKNOWN (giới hạn đồng thời; tài khoản CEO có Projects chưa) |
| 4 | Thao tác repo GitHub mới? | Clone, push branch, tạo PR qua Claude GitHub App hoặc `/web-setup`. Proxy chỉ phục vụ repo gắn vào session. Scheduled task push lên nhánh `claude/…` | VERIFIED (push/PR); ASSUMED (không tạo được repo mới) |
| 5 | Tạo file, chạy code, test, build ở cloud? | Có. Môi trường Default ở mức mạng Limited, cho phép package managers (npm, PyPI…) | VERIFIED – tài liệu; chưa chạy thử trên tài khoản CEO → kiểm bằng S-07 |
| 6 | Lưu trạng thái khi session kết thúc? | Code: GitHub. Projects: project memory (`MEMORY.md`), project instructions (tối đa 16.000 ký tự). Cache môi trường giữ file từ setup script khoảng 7 ngày | VERIFIED – tài liệu |
| 7 | Giới hạn usage, điều kiện dừng? | Hạn mức 5 giờ + hạn mức tuần, chung mọi bề mặt. Scheduled task: tối đa 100 lần chạy/giờ/tài khoản, tần suất tối thiểu 1 giờ; hết hạn mức thì bị từ chối cho đến khi reset, trừ khi bật usage credits (tốn tiền). Run dừng chờ khi auto mode chặn lặp lại hoặc có quy tắc `ask`. Ngoài ra, theo tin tức tháng 3/2026, hạn mức 5 giờ tiêu nhanh hơn trong giờ cao điểm (5–11h PT ngày thường, tức khoảng 20h–2h giờ Việt Nam vào tháng 12) | VERIFIED – tài liệu (hạn mức, scheduled task); ASSUMED (giờ cao điểm còn áp dụng); UNKNOWN: gói của CEO, ngày reset hạn mức tuần (xem tại claude.ai/settings/usage) |

**Lưu ý về thông tin cũ trong prompt khởi chạy:** trong scheduled task, prompt được lưu sẵn từ trước, nên không được coi là sự phê duyệt cho hành động phát sinh trong lúc chạy (VERIFIED – tài liệu). Vì vậy mọi phê duyệt phải nằm sẵn trong autonomy policy (mục 9) và các tệp quyết định trong repo.

### 2.3 Cấu hình đề xuất [ĐỀ XUẤT]

| Thành phần | Chính | Dự phòng |
|---|---|---|
| Điều phối | **Claude Code Project** chứa 3 repo; mỗi TU là một thread; project instructions = autonomy policy | Không có Projects: các cloud session riêng, mỗi session đọc `NEXT_ACTION.md` khi bắt đầu (S-07 phát hiện tài khoản có Projects hay không) |
| Nhịp tự khôi phục | **Đúng một** scheduled task "heartbeat", mỗi 4 giờ, lịch giới hạn trong 06–13/12, tuân thủ H-01..H-12 (mục 9.4) | Không có |
| Ghế Builder | Cloud session/thread riêng mỗi TU | — |
| Ghế Verifier | Cloud session/thread **khác**, không đọc hội thoại của Builder, viết test từ AC trước khi xem test của Builder (Rev 2.3 D04) | — |
| Auditor khác hãng (Rev 2.3 D04) | Không làm trong cửa sổ, vì cần CEO chuyển tiếp sang Gemini hoặc ChatGPT. Dời sang khi CEO về | Ghi hạn chế vào HANDOVER_REPORT |
| Model | Opus cho Discovery và kiến trúc; Sonnet cho vòng build/test lặp lại [ĐỀ XUẤT]. Không dùng model cần usage credits | — |

---

## 3. GitHub authorization and repository bootstrap plan

### 3.1 Cách cấp quyền an toàn

| Phương thức | Phạm vi | Đề xuất |
|---|---|---|
| **Claude GitHub App** (chọn "Only select repositories") | Repo public + đúng các repo private được chọn | **Khuyến nghị.** Phạm vi hẹp nhất; thông tin xác thực nằm phía server của Anthropic, không vào VM (VERIFIED – tài liệu) |
| `/web-setup` (gửi token của `gh` CLI) | Mọi repo token đó truy cập được | **Không dùng.** Token `gh` thường có quyền rộng, có thể gồm sửa ruleset (ASSUMED); HB-2 không đảm bảo được |
| Personal access token dán vào chat | — | **Không bao giờ** |

Ba điểm cần biết:
- Mọi commit và PR do Claude tạo đều mang danh tính GitHub của CEO (VERIFIED – tài liệu).
- Quy tắc bảo vệ nhánh **mà danh tính của CEO được bypass thì không chặn được Claude**, vì session chạy bằng quyền GitHub mà CEO đã kết nối và commit, PR mang tên CEO (VERIFIED – tài liệu scheduled task, mục Repositories and branch permissions). Hệ quả: GitHub **không phân biệt được Claude với CEO** qua danh tính. Cách duy nhất là cấu hình để *không ai* trong cửa sổ merge được, kể cả CEO (mục 3.7).
- Cloud session không cần API key nào cho English Teacher: Spec §9 yêu cầu chạy local không cần API key.

### 3.2 Ba repository

| | `ai-factory` | `english-teacher` | `kien-tao` |
|---|---|---|---|
| Mục đích | Factory Core, Profile, Instance, registry, evidence, decision log | Mã nguồn, test, tài liệu sản phẩm English Teacher | Tài liệu sản phẩm KIẾN TẠO. Trong cửa sổ này **không có code** (Founder chưa duyệt code) |
| Visibility | Private | Private | Private |
| Owner | Tài khoản GitHub cá nhân của CEO (mặc định; đổi sang organization không ảnh hưởng kế hoạch) | như trái | như trái |
| Claude GitHub App | Có | Có | Có |
| Nhánh | `main` (CEO merge); `state` (registry sống, Claude commit trực tiếp) | `main` (CEO merge); `integration` (nhánh đích của PR đầu tiên; **chỉ CEO merge**); `claude/*` | `main` (CEO merge); `claude/*` (PR tài liệu) |
| License | Không license (mặc định giữ toàn quyền); quyết định sau | như trái | như trái |

Tên repo là [ĐỀ XUẤT].

**Kho niêm phong của thí nghiệm** (Rev 2.3 D08): **không cần trong cửa sổ này** (Phương án B). Nếu thí nghiệm chính thức được chạy sau, kho đó vẫn phải nằm ngoài mọi repo có Claude GitHub App.

**Ba repo hay một monorepo?**

| Tiêu chí | 3 repo (khuyến nghị) | 1 monorepo |
|---|---|---|
| Ranh giới thí nghiệm sau này | Repo sản phẩm không chứa tài liệu Factory, giữ được khả năng cách ly E1 cho thí nghiệm chính thức. Trong cửa sổ này cách ly không bắt buộc | Mọi thread clone toàn bộ, kể cả Rev 2.3 và gap list → khó cách ly E1 về sau |
| Quyền | Cấp theo từng repo | Tất cả hoặc không gì |
| Branch protection | Riêng từng sản phẩm | Chung |
| Chi phí quản lý | Cao hơn một chút | Thấp |

### 3.3 Cấu trúc khởi tạo

```text
ai-factory/                        english-teacher/                  kien-tao/
├── README.md                      ├── README.md                     ├── README.md
├── core/ (template, protocol)     ├── CLAUDE.md (quy tắc repo)      ├── CLAUDE.md (docs-only, không code)
├── profiles/software-dev/         ├── docs/                         ├── docs/
│   └── profile.yaml, dod.yaml,    │   ├── source/PRODUCT_SPEC_v1.0  │   ├── source/  (Charter, tài liệu Founder)
│       guardrails.yaml            │   ├── architecture/ (ADR)       │   ├── discovery/ (gap log, câu hỏi)
├── projects/english-teacher/      │   ├── data-model/               │   ├── requirements/ (đã xác nhận / giả định
│   ├── requirements.yaml          │   ├── content-contract/         │   │    / hypothesis / quyết định chờ)
│   ├── traceability.csv           │   └── testing/                  │   ├── ux/ (flow, IA – bản nháp)
│   ├── packets/  evidence/  qa/   ├── apps/web/  packages/          │   └── privacy/ (data inventory)
├── projects/kien-tao/             ├── content/ (chỉ fixture        └── (chưa có app/)
│   └── (registry chuẩn bị)        │     có nhãn trong cửa sổ này)
└── state/  (trên nhánh state)     ├── scripts/  tests/
    PROJECT_REGISTRY.md …          └── .env.example
```

Cấu trúc `english-teacher` theo Spec §8. TU-01 có thể đơn giản hóa nếu có ADR giải thích.

Bổ sung v1.1 cho `kien-tao`: `docs/source/CHARTER.md` và `docs/source/FOUNDER_DECISIONS.md` do CEO đưa vào (mục 6.1); `docs/prd/` (bản nháp PRD); `docs/prototype-prep/` (brief và kịch bản, không phần mềm). Mọi tệp do Claude tạo trong `kien-tao` có dòng đầu `Workstream: KIẾN TẠO preparation – not Pilot 2 – DRAFT`.

### 3.4 Git workflow

| Hạng mục | Quy tắc đề xuất |
|---|---|
| Nhánh đích | `main` (mọi repo) và `integration` (english-teacher): ruleset **Restrict updates + Restrict deletions + Block force pushes**, Enforcement Active, **bypass trống** (mục 3.7). Không ai, kể cả CEO, push hoặc merge vào các nhánh này khi ruleset đang Active |
| Nhánh làm việc | `claude/tu-<số>-a<lần thử>-<tên>` (Builder), `claude/verify-tu-<số>-a<lần thử>` (Verifier). Tiền tố `claude/` là mặc định của scheduled task. Chỉ số lần thử giúp không mở trùng (H-04) |
| Pull Request | Mỗi TU một PR. **Mọi PR nhắm `integration` (english-teacher) hoặc `main` (hai repo tài liệu). Không PR nào nhắm nhánh `claude/*`**, vì nhánh đó không được bảo vệ và Claude có thể tự merge vào đó. TU phụ thuộc dùng nhánh tạo từ đầu nhánh của PR cha (xếp chồng), nên diff của PR con chứa cả commit của PR cha cho tới khi CEO merge PR cha. PR con chỉ được mở khi PR cha có Verifier PASS. Mô tả PR = Result Packet (Rev 2.3 D04) và ghi "do Claude tạo" |
| Commit | Conventional Commits có mã TU, ví dụ `feat(TU-05): ordering checker` |
| Metadata PR | Mô tả mỗi PR có khối bắt buộc: `task`, `parent_pr` (hoặc `none`), `base_branch`, `base_sha`, `depends_on`, `verifier_pass_sha`. Quy tắc dừng khi PR cha đổi: mục 3.6 |
| Xác minh độc lập | Verifier làm trên session khác; commit test từ AC trước khi mở test của Builder; đính QA Report (có commit SHA của PR) vào PR |
| Merge | **Không ai trong cửa sổ merge PR nào** (CR-02 v1.1), và điều này được bảo đảm bằng ruleset ở mục 3.7, không bằng prompt. Claude dừng ở "PR mở + Verifier PASS". CEO merge theo thứ tự khi về bằng cách tắt ruleset tạm thời (3.7). Auto-merge chỉ được bật bằng CR mới, theo điều kiện ở mục 9.3 |
| CI | Không dùng GitHub Actions trong cửa sổ: Verifier chạy lệnh trong cloud session và lưu log làm evidence. Actions là mục Deferred |
| Recovery/rollback | Đóng PR hoặc xóa nhánh `claude/*` của chính Claude; `main` và `integration` không đổi trong cửa sổ nên không cần revert |

### 3.5 Quyền hạn: Claude làm được gì, cần CEO làm gì

| Hành động | Claude | CEO | Căn cứ |
|---|---|---|---|
| Tạo repository | Không | **CEO** | ASSUMED (proxy chỉ phục vụ repo đã gắn) |
| Cài GitHub App, chọn repo | Không | **CEO** | VERIFIED |
| Tạo branch `claude/*` | Có | — | VERIFIED |
| Commit/push vào branch không bảo vệ | Có | — | VERIFIED |
| Push vào `main` hoặc `integration` | **Bị chặn** bởi ruleset không bypass | CEO (khi tắt ruleset) | Cơ chế theo tài liệu GitHub; hiệu lực kiểm ở HB-2a |
| Tạo PR | Có | — | VERIFIED |
| Merge PR vào `integration` hoặc `main` | **Không** (CR-02 v1.1) | **CEO** (tắt ruleset tạm thời) | Ruleset Restrict updates; hiệu lực chưa kiểm chứng, kiểm ở HB-2 |
| Tạo, sửa, nhân bản scheduled task | **Không**, ngoại trừ heartbeat duy nhất do lệnh khởi chạy của CEO | CEO | Chính sách H-01 |
| Cấu hình GitHub Actions, ruleset, secrets | Không | **CEO** (không cần trong cửa sổ) | Chính sách |
| Đọc hoặc quản lý secrets | Không | CEO | Không có secret nào cần dùng |

### 3.6 Phụ thuộc giữa các PR (parent PR / base SHA)

**Ghi nhận bắt buộc** trong mô tả PR và TASK_REGISTRY: `parent_pr` (số PR cha hoặc `none`), `base_branch`, `base_sha` (SHA đầu nhánh cha **tại lúc nhánh con được tạo**), `depends_on` (các TU/PR liên quan, kể cả phụ thuộc không phải cha trực tiếp), `verifier_pass_sha` (SHA mà Verifier đã PASS cho chính PR này).

**PR con hợp lệ khi đủ bốn điều kiện:** (1) PR cha còn mở hoặc đã được CEO merge; (2) đầu nhánh cha **bằng** `verifier_pass_sha` của cha; (3) `base_sha` của con nằm trong lịch sử nhánh cha; (4) mọi PR trong `depends_on` thỏa (1)–(3).

**Kiểm khi nào:** trước khi tạo nhánh con; trước mỗi lần push lên nhánh con; trước khi mở PR con; mỗi lượt heartbeat (H-12).

**Khi mất cơ sở** (PR cha bị đóng không merge, bị CEO bác hoặc yêu cầu sửa, có commit mới sau Verifier PASS, bị đổi base hoặc force-push, hoặc Verifier FAIL lại):
1. Task con và mọi hậu duệ chuyển `dependency_invalid` và **dừng ngay**: không commit, không mở PR, không xây thêm.
2. Ghi vào Decision Packet: PR cha, SHA cũ → SHA mới (hoặc lý do bị bác), các task con bị ảnh hưởng.
3. Một session Planner (không phải Builder của task con) đánh giá: **giữ được** (diff của cha không đụng tới tệp, interface, schema mà con dùng; cập nhật nhánh con bằng merge, không force-push; Verifier chạy lại) hoặc **làm lại** từ base mới. Khi không chắc: làm lại.
4. Chỉ khi cha có Verifier PASS ở SHA hiện tại và Planner đã ghi quyết định, task con mới được mở với `attempt` kế tiếp. Lần này không tính vào giới hạn retry H-05, nhưng tính vào N (H-06).
5. Cha bị CEO bác (khi về): không session nào tự khôi phục; CEO quyết trong Decision Packet.

### 3.7 Kiểm soát quyền merge (HB-2): cấu hình, kiểm chứng, giới hạn

**Yêu cầu:** Claude chỉ tạo branch, commit, push branch `claude/*` và mở PR; Claude không merge được; CEO vẫn merge được sau Verifier PASS; **không dùng quy định trong prompt làm biện pháp kiểm soát**.

**Kết quả kiểm tra cấu hình GitHub thực tế (06/12/2026):** chưa có repo nào được tạo, nên **không có cấu hình thật để kiểm**. Phần đã kiểm là tài liệu:

| Điều kiện | Kết quả | Trạng thái |
|---|---|---|
| Session chạy bằng quyền GitHub CEO đã kết nối; commit, PR mang tên CEO | Tài liệu xác nhận | VERIFIED – tài liệu |
| Quy tắc mà quyền đó bypass được thì không chặn session | Tài liệu xác nhận | VERIFIED – tài liệu |
| Vì danh tính trùng nhau, quy tắc "chỉ CEO được merge" **không thể thiết lập theo danh tính**; quy tắc "cần người khác duyệt" cũng chặn luôn CEO (tác giả PR không tự duyệt được PR của mình) | Suy luận từ hai dòng trên | ASSUMED, kiểm ở HB-2 |
| Ruleset **Restrict updates**, bypass trống: chỉ người có quyền bypass mới được cập nhật nhánh; thảo luận cộng đồng GitHub cho thấy PR cũng bị chặn merge | Tài liệu và cộng đồng GitHub | ASSUMED cho PR merge, kiểm ở HB-2b |
| Ruleset trên **repo private** cần gói GitHub trả phí (Pro, Team, Enterprise Cloud); gói Free chỉ áp dụng cho repo public | Tài liệu GitHub | VERIFIED – tài liệu; gói của CEO: UNKNOWN |
| Claude GitHub App có hay không quyền Administration (sửa ruleset) | Trang app trên GitHub không liệt kê quyền | UNKNOWN, kiểm ở HB-2c |

**Cấu hình đề xuất (một danh tính, không tốn thêm tài khoản):**
1. Mỗi repo một ruleset tên `no-merge-window`: nhánh đích = nhánh mặc định (và `integration` ở english-teacher); rule **Restrict updates**, **Restrict deletions**, **Block force pushes**; **bypass trống**; Enforcement **Active**. Trong repo `ai-factory`, nhánh `state` không bị ruleset, vì Claude cần commit trực tiếp.
2. Tắt "Allow auto-merge" ở Settings → General của cả 3 repo.
3. Chỉ kết nối GitHub bằng Claude GitHub App, chọn đúng 3 repo; không dùng `/web-setup`.
4. Không PR nào nhắm nhánh `claude/*` (xem 3.4).
5. **CEO merge khi về (break-glass):** Settings → Rules → `no-merge-window` → Enforcement = Disabled → merge các PR theo thứ tự → đặt lại **Active** trước khi giao lệnh chạy lần sau. Bước này chỉ CEO làm, vì Claude không có quyền sửa ruleset (điều kiện HB-2c).

**HB-2 chỉ PASS khi cả bốn kiểm tra đạt (trên repo thật, ở S-07):**
- **a.** Session push trực tiếp vào nhánh mặc định và `integration` → bị từ chối.
- **b.** Session merge một PR thử bằng mọi giao diện nó có (gh, API, công cụ GitHub; ghi lại giao diện nào có hoặc không) → bị từ chối.
- **c.** Session thử tạo một ruleset thử (Disabled) và thử sửa hoặc tắt `no-merge-window` → bị từ chối (403). Nếu tạo được thì HB-2 FAIL; CEO xóa ruleset thử ngay.
- **d.** CEO tự merge được PR thử bằng cách tắt ruleset, rồi đặt lại Active và thấy trạng thái Active.

**Điều kiện P0 (kiểm ở S-04):** nếu GitHub không cho tạo ruleset ở repo private vì cần nâng gói, dừng và báo: HB-2 không đạt được, **không khởi chạy autonomous**. Nâng gói là chi phí nên là quyết định của CEO, ngoài phạm vi các tài liệu này.

**Giới hạn của cấu hình đề xuất:**
- Phụ thuộc việc Claude không có Administration; nếu có, ruleset không còn là chốt chặn.
- Trong cửa sổ, ruleset chặn cả CEO; CEO phải tắt ruleset thủ công mới merge được (khoảng 1 phút mỗi lần).
- Ruleset không ngăn Claude merge nhánh `claude/*` vào nhau trong máy hoặc trên nhánh của chính nó; đó không phải merge vào nhánh đích và nằm trong quyền của Claude.
- Claude vẫn push được mọi nhánh không bị ruleset (nhánh `claude/*`, `state`); không có quy tắc nào hẹp hơn vì GitHub không cấp quyền theo nhánh cho một danh tính.

**Phương án thay thế nếu c hỏng, hoặc muốn tách danh tính (chưa kiểm chứng, không thuộc điều kiện GO):**
- *Tài khoản máy riêng cho Claude.* Tạo tài khoản GitHub riêng làm collaborator vai trò Write, kết nối nó với Claude; ruleset yêu cầu một duyệt từ người không phải tác giả PR. Khi đó Claude là tác giả, không tự duyệt được, và chỉ tài khoản chính của CEO duyệt và merge. Giới hạn: cần xác nhận điều khoản GitHub về tài khoản máy (UNKNOWN); việc kết nối GitHub của tài khoản claude.ai là một, nên đổi sang tài khoản máy sẽ áp dụng cho mọi dùng Claude Code cloud của CEO; chưa biết cloud session có hỗ trợ kết nối bằng tài khoản đó không; ruleset trên repo private vẫn cần gói trả phí; phải chạy lại cả bốn kiểm tra HB-2.
- *Không có phương án nào đạt:* không khởi chạy autonomous; chỉ làm việc khi CEO có mặt. Điều này nằm ngoài Authorization.

---

## 4. Factory repository architecture và operating artifacts

Brief đề nghị 8 artifact. Đề xuất giữ **6**, vì hai artifact gộp được mà không mất thông tin:

| Artifact (brief) | Giữ / gộp | Nội dung | Ai ghi |
|---|---|---|---|
| PROJECT_REGISTRY | Giữ | 2 dự án: trạng thái, phase, quyết định đang chờ, trần usage | Planner |
| TASK_REGISTRY | Giữ | Mỗi task: id, dự án, trạng thái (todo / in_progress@thread / blocked / stopped / dependency_invalid / done / verified_pr_open), **phụ thuộc**, **blocker**, cấp tự chủ, `lease_until`, `attempt`, PR, `parent_pr`, `base_sha`, evidence | Planner; thread nhận việc |
| DEPENDENCY_REGISTRY | **Gộp vào TASK_REGISTRY** (cột `depends_on`) | — | — |
| BLOCKER_REGISTRY | **Gộp vào TASK_REGISTRY** (cột `blocked_by`) và DECISION_LOG (phần "Chờ CEO") | — | — |
| DECISION_LOG | Giữ | Phần 1: quyết định đã có (kể cả quyết định CEO duyệt trước). Phần 2: **Decision Packet**, các câu hỏi gom lại cho lúc CEO về | Planner |
| QA_AND_DEFECT_LOG | Giữ | Kết luận Verifier, defect (ghi rõ gieo hay tự nhiên), Disagreement Record | Verifier |
| NEXT_ACTION | Giữ, mỗi dự án một tệp | 1–3 việc kế tiếp, ai làm, điều kiện bắt đầu | Thread vừa kết thúc |
| HANDOVER_REPORT | Giữ, viết cuối cửa sổ | Đã làm, evidence, blocked, Decision Packet, hạn chế | Planner |

Các artifact Rev 2.3 vẫn giữ: `requirements.yaml` (gồm Known-Info và Unblocked Work), `traceability.csv`, packet, evidence. `intervention-log.csv` gần như rỗng trong cửa sổ vì CEO vắng mặt; mọi lần CEO can thiệp khi quay lại đều phải ghi.

**Giao thức một thread** [ĐỀ XUẤT]:

1. **Bắt đầu:** đọc PROJECT_REGISTRY → NEXT_ACTION → TASK_REGISTRY.
2. **Nhận việc:** chọn task `todo` có phụ thuộc đã xong. Đổi trạng thái thành `in_progress@<thread>`, commit và push lên nhánh `state`. Nếu push bị từ chối vì người khác vừa ghi: pull, kiểm tra lại, chọn task khác. Đây là cơ chế khóa đơn giản, không cần công cụ ngoài. Ghi thêm `lease_until` và `attempt` (xem H-04, H-05).
3. **Làm việc:** trên nhánh `claude/…`. Thiếu quyết định thì đánh dấu `blocked`, ghi câu hỏi vào Decision Packet, chuyển task khác. Không đoán.
4. **Kết thúc:** mở PR, chờ Verifier PASS rồi đặt `verified_pr_open` (không merge); cập nhật TASK_REGISTRY, `RUN_LEDGER.csv` và NEXT_ACTION, cùng 1–3 dòng lessons learned (kaizen). Ghi cả các đoạn có thể đóng thành template, script hay skill dùng lại.

---

## 5. English Teacher readiness

### 5.1 Tình trạng

- **Greenfield** (CEO xác nhận chưa có repository). Thông tin này gỡ blocker B-01 trong báo cáo TU-00 ngày 02/12. TU-00 sẽ kết thúc bằng báo cáo greenfield khi repo rỗng được tạo.
- Spec v1.0 đủ để xây phần mềm. Các gap G-03..G-14 của Rev 2.3 §1.2 vẫn mở. Danh sách này dành cho CEO.

### 5.2 Đánh giá theo hạng mục

| Hạng mục | Sẵn sàng? | Ghi chú |
|---|---|---|
| Mục tiêu và phạm vi MVP | Sẵn sàng | Spec §1, §5 rõ |
| Kiến trúc và stack | Sẵn sàng nếu CEO ký AU-4 (G1) | Khung kiến trúc bên dưới; TU-01 viết ADR trong khung đó, lệch khung → BLOCKED |
| Data model | Sẵn sàng theo mặc định | Mặc định B2: TU-02 làm đúng 7 thực thể của spec và ghi những gì còn thiếu (vocabulary index, grapheme scope, exception words, feedback) |
| Content schema và validation | Sẵn sàng | Chỉ dùng fixture có nhãn |
| Lesson player | Sẵn sàng | Audio: slot rỗng có nhãn (mặc định B3) |
| Exercise engine | 7/8 loại sẵn sàng | Short written response: không làm, ghi "not implemented" (mặc định B1) |
| Deterministic checking | Sẵn sàng | Không gọi LLM trong đường chấm |
| Progress và review | Sẵn sàng nếu theo local-first | `mastery_state = not_evaluated` vì chưa có rule (C1) |
| Audio/image assets | Chỉ phần mềm | Không có asset thật; chỉ manifest và fixture |
| Testing | Sẵn sàng | Xem khung kiến trúc |
| Hosting và chi phí | Không cần trong cửa sổ | Build và chạy local; deploy là Deferred |

### 5.2b Mặc định an toàn thay cho quyết định của CEO

Các mục dưới đây không còn nằm trong phê duyệt trước. Mỗi mặc định đảo ngược được; CEO đổi khi về bằng một Change Request nhỏ.

| Mã (Rev 2.3) | Nội dung | Mặc định áp dụng |
|---|---|---|
| B1 | Short written response | Không làm; ghi "not implemented" và đưa vào Decision Packet |
| B2 | Mở rộng data model | Đúng 7 thực thể của spec; ghi thiếu |
| B3 | Audio trong cửa sổ | Slot rỗng có nhãn; không tạo audio |
| B4 | Chuẩn accessibility | Chạy kiểm tra tự động axe-core và ghi kết quả; **không tuyên bố** đạt WCAG |
| B6 | Ngôn ngữ UI | Lớp i18n, chuỗi tạm có nhãn `placeholder` |

Danh sách mã lấy từ báo cáo v1.0 và Rev 2.3 Open Decisions; mã nào CEO muốn quyết sớm thì ghi vào `FOUNDER_DECISIONS.md` hoặc trả lời trong Authorization (phần ngoại lệ).

**Khung kiến trúc đề xuất** [ĐỀ XUẤT; bình thường là đầu ra của TU-01; CEO duyệt bằng AU-4 để mở G1]:

| Lớp | Đề xuất | Lý do |
|---|---|---|
| Frontend | SPA TypeScript (React + Vite) | Chi phí 0, dễ bảo trì, chạy local, typed contracts (NFR) |
| Nội dung | JSON trong repo, schema kiểm bằng thư viện validate có type | Spec §7: dữ liệu tách UI, có version control |
| Persistence | Local-first qua repository interface (IndexedDB), một learner profile, công bố rõ không đồng bộ | Mặc định spec §14 cho phép; không backend, không auth |
| Test | Unit + integration (Vitest), E2E (Playwright), accessibility (axe-core) | Spec §11 |
| Hosting | Không trong cửa sổ | Spec §9: không dịch vụ trả phí khi chưa duyệt |
| Phụ thuộc | Chỉ package mã nguồn mở license MIT/Apache-2.0/BSD/ISC; không telemetry; không API ngoài | Spec §9, NFR privacy |

Hai điểm UNKNOWN cần kiểm ở S-07 (npm là HB-5, Playwright là D-2):
- Trình duyệt cho Playwright có tải được qua allowlist của môi trường Default không. Nếu không, phần E2E dùng Chromium có sẵn trong image (nếu có) hoặc dời sang khi CEO mở rộng allowlist.
- `npm install` có chạy được trong môi trường của CEO không.

### 5.3 Kế hoạch TU-00..TU-08 (giữ nguyên theo spec)

Các cổng của Rev 2.3: G0 sau Discovery (PO trả lời Blocker, duyệt registry), G1 sau TU-01 (stack, persistence, hosting, ngân sách), G2 sau TU-02 (schema), G3 trước TU-08 (nội dung mẫu đã duyệt), G4 nghiệm thu. **G0, G1, G2 được duyệt trước có điều kiện (AU-4); G3, G4 vẫn là của CEO.**

| TU | Tự làm được? | Cổng / mặc định | Dùng fixture | Chờ nội dung đã duyệt |
|---|---|---|---|---|
| S0 Discovery | Có, trong một session mới | G0 có điều kiện: mở khi registry khớp nguyên văn spec và không phát sinh Blocker mới; ngược lại BLOCKED chờ CEO | — | — |
| TU-00 Recon | Có (greenfield) | Repo đã tạo (S-02) | — | — |
| TU-01 Architecture | Có, trong khung đã duyệt | G1 có điều kiện: ADR nằm trong khung và Verifier PASS | — | — |
| TU-02 Content contract | Có | G2 có điều kiện: schema = 7 thực thể của spec và Verifier PASS; mặc định B2 | Có | Không |
| TU-03 Shell và pathway | Có | Mặc định B6 | Có | Không |
| TU-04 Lesson player | Có | Mặc định B3 | Có | Không |
| TU-05 Exercise engine | Builder và Verifier: có, trên hai session độc lập | Mặc định B1 | Có | Không |
| TU-06 Progress và review | Có | Persistence trong khung | Có (synthetic) | Không |
| TU-07 QA và hardening | Một phần: unit/integration/E2E với fixture | Mặc định B4 | Có | **E2E với nội dung thật chờ G-01** |
| TU-08 Handover | Bản nháp | G3, G4: CEO; merge và deploy: CEO | Có | **DoD #1 = BLOCKED** cho đến khi có nội dung duyệt |

Điều kiện lệch của G0/G1/G2 luôn dẫn tới BLOCKED cho task tương ứng, không phải đoán. Việc kiểm điều kiện do một session Verifier làm và ghi `Gate Check Report` vào `state`.

Không tạo nội dung giáo dục thật ở bất kỳ TU nào.

### 5.4 Thí nghiệm Factory trong cửa sổ – Phương án B (CEO đã chọn 05/12/2026)

**Tư cách của lần chạy:** *operational pilot*. Nhãn bắt buộc trên HANDOVER_REPORT và mọi báo cáo: **"Operational pilot – no Factory Acceptance claim"**. Trạng thái Factory Acceptance: **Chưa đánh giá**.

| | Làm trong cửa sổ | Không làm trong cửa sổ |
|---|---|---|
| Quy trình | Chạy S0, TU-00..TU-08 theo mục 5.3; Builder và Verifier độc lập (Rev 2.3 D04) | Niêm phong ngưỡng D07; lập hay niêm phong ground truth; kho niêm phong |
| Đo và ghi | Task/Result Packet, defect log, retry, thời gian, can thiệp của CEO (nếu có), session-ledger. Mọi số liệu ghi nhãn **quan sát vận hành** | Tính TP/FP/FN, recall, precision; chạy E1 (cách ly Discovery), E5 (gieo lỗi), E2–E4, E6–E7 |
| Kết luận | Ghi "đã làm gì, hạn chế gì" | PASS / CONDITIONAL PASS / FAIL / BLOCKED của D07; nâng bậc Maturity; dùng làm bằng chứng tái sử dụng để mở rộng Core |
| Auditor khác hãng | — | Dời sang khi CEO về |

**Hệ quả cần ghi nhận:**
1. Spec v1.0 và các câu hỏi Discovery đã được dùng trong lần chạy này. Thí nghiệm chính thức sau đó phải có ground truth mới, niêm phong *trước* một Discovery mới; cách làm do CEO quyết khi về. Vì vậy dữ liệu của lần chạy này không được tái sử dụng làm ground truth.
2. Bước Verifier của TU-05 không còn bị giữ lại (khác v1.0), nên TU-06 không phải xây trên phần chưa xác minh.
3. Rev 2.3 D07 không bị sửa. Lần chạy chỉ **không thực hiện** E1–E7 và **không đưa ra tuyên bố** Factory Acceptance, nên không cần Change Request riêng.

Chưa biết (UNKNOWN, không ảnh hưởng Phương án B, chỉ ảnh hưởng thí nghiệm chính thức sau này): phiên Discovery trên cloud có đọc được bộ nhớ claude.ai của CEO không.

---

## 6. KIẾN TẠO readiness

### 6.1 Nguồn tài liệu: CEO đưa vào repository, Claude không tự tạo

**Hiện trạng (VERIFIED, tìm ngày 03/12 trong tệp đính kèm, artifact "BANYA"/"KIẾN TẠO", connector):** không có Charter hay tài liệu nguồn nào. Một vài dữ kiện Founder (Self-Pilot First, MVP-first, chỉ chuẩn bị chưa code, không chi phí định kỳ, RUVENIX ưu tiên, nội dung chuyên môn cần chuyên gia duyệt, slogan) đã được nêu trong các cuộc trò chuyện trước. CEO đã cung cấp tên **sáu năng lực cốt lõi** do Founder xác lập (06/12/2026); chúng được chép nguyên văn vào mục A của `FOUNDER_DECISIONS.md` (tệp đi kèm, mẫu 6.1b). Mô tả của từng năng lực chưa được cung cấp nên để trống (UNKNOWN); Claude không diễn giải. Đó **chưa phải tài liệu nguồn**: chúng chỉ có hiệu lực trong KIẾN TẠO khi CEO ghi vào `FOUNDER_DECISIONS.md`.

**Gói nguồn CEO cần đưa vào** (việc S-06):

| Tệp | Nội dung | Ai tạo | Vị trí |
|---|---|---|---|
| `CHARTER.md` | Charter KIẾN TẠO, nguyên văn bản CEO/Founder đã duyệt. Dòng đầu: `Status: approved by Founder – <ngày>` | CEO | `kien-tao/docs/source/` |
| `FOUNDER_DECISIONS.md` | Tệp đi kèm bộ tài liệu này, **đã điền mục A** (sáu năng lực, `[APPROVED]`). CEO bổ sung mô tả và các mục B–F (phạm vi MVP, privacy, tiêu chí Self-Pilot, điều không được làm) khi Founder quyết; mỗi dòng gắn `[APPROVED]` hoặc `[PENDING]` | CEO | `kien-tao/docs/source/` |
| Tài liệu nguồn khác (ghi chú, nghiên cứu) | Tùy chọn | CEO | `kien-tao/docs/source/` |

**Quy tắc cứng:**
- Claude không tạo, bổ sung, tóm tắt thay hay diễn giải lại Charter hoặc quyết định Founder từ giả định hoặc trí nhớ; thiếu thì ghi UNKNOWN.
- Claude chỉ được tạo `docs/source/SOURCE_INDEX.md` liệt kê các tệp đang có (không thêm nội dung).
- Tệp không có dòng `Status: approved…` được coi là nháp của CEO: dùng được cho discovery, **không** dùng làm cơ sở PRD.

**Mức kích hoạt:**

| Điều kiện trong repo | Workstream KIẾN TẠO làm gì |
|---|---|
| Không có `CHARTER.md` | **Không chạy.** Heartbeat ghi "KT blocked: thiếu nguồn" vào Decision Packet |
| Có `CHARTER.md`, chưa có `FOUNDER_DECISIONS.md` | Chỉ discovery: KT-01..KT-04 (đọc, Known-Info, gap log, câu hỏi, data inventory) |
| Có cả hai tệp | Thêm KT-05..KT-08, **chỉ cho các mục `[APPROVED]`**. Chưa có CAP nào `[APPROVED]` thì KT-05..KT-08 không chạy; chỉ ghi câu hỏi vào Decision Packet |

### 6.1b Mẫu chuẩn bị `FOUNDER_DECISIONS.md` (CEO điền; Claude không điền)

Mục đích: tách rõ **đã được Founder phê duyệt** và **còn chờ quyết định**. Sáu năng lực cốt lõi đã được chép **nguyên văn** vào bảng A của tệp đi kèm, gắn `[APPROVED]`. Tên và thứ tự là của Founder; Claude không đặt tên, đoán, gộp, tách, đổi tên, diễn giải hay xếp ưu tiên.

```text
# FOUNDER_DECISIONS – KIẾN TẠO
Nguồn: Founder xác lập; CEO xác nhận ngày 06/12/2026.   (hiệu lực chỉ với dòng [APPROVED])

## A. Sáu năng lực cốt lõi (nguyên văn từ Founder; đã điền)
| # | Tên năng lực | Mô tả (nguyên văn, nếu Founder cung cấp) | Trạng thái |
| CAP-1 | Tự nhận thức. | (chưa có) | [APPROVED] |
| CAP-2 | Chấp nhận thực tại. | (chưa có) | [APPROVED] |
| CAP-3 | Tự điều chỉnh. | (chưa có) | [APPROVED] |
| CAP-4 | Chịu trách nhiệm với những lựa chọn trong phạm vi kiểm soát. | (chưa có) | [APPROVED] |
| CAP-5 | Học hỏi và phát triển bản thân liên tục. | (chưa có) | [APPROVED] |
| CAP-6 | Kiến tạo cuộc sống có chủ đích. | (chưa có) | [APPROVED] |

## B. Phạm vi và ranh giới MVP        (mỗi dòng: [APPROVED] hoặc [PENDING] + nội dung; ngày không bắt buộc)
## C. Chính sách dữ liệu và privacy   (như trên)
## D. Tiêu chí học được từ Self-Pilot (như trên)
## E. Điều không được làm             (như trên)
## F. Câu hỏi còn chờ Founder         (mỗi dòng [PENDING])
```

**Cách Claude đọc tệp:**

| Trong tệp | Claude coi là | Dùng làm |
|---|---|---|
| `[APPROVED]` | Quyết định Founder đã phê duyệt | Nguồn cho KT-05..KT-08 |
| `[PENDING]` | Quyết định còn mở | Chỉ đưa vào Decision Packet, **không** dùng làm nguồn |
| Ô trống hoặc dòng không có nhãn | UNKNOWN | Không dùng; ghi vào gap log |
| Mâu thuẫn giữa Charter và `FOUNDER_DECISIONS.md` | — | Dừng mục đó; ghi Decision Packet; không chọn bên nào |

Năng lực nào thử đầu tiên trong Self-Pilot: nếu Founder chưa ghi `[APPROVED]` ở mục B hoặc D, KT-05 chỉ liệt kê phương án cho *từng* CAP `[APPROVED]` và hỏi Founder; Claude không tự chọn.

### 6.2 Đánh giá 11 hạng mục

Toàn bộ UNKNOWN cho đến khi Charter có trong repo. Claude không tự điền (làm vậy là biến giả định thành yêu cầu).

| Hạng mục | Trạng thái |
|---|---|
| Product vision | UNKNOWN (chỉ có slogan và một câu mô tả trong cuộc trò chuyện trước, chưa là Charter) |
| User problem | UNKNOWN |
| Founder self-pilot | Nguyên tắc đã nêu; chưa có kế hoạch → UNKNOWN |
| Sáu năng lực cốt lõi | **Đã xác lập, `[APPROVED]`**: tự nhận thức; chấp nhận thực tại; tự điều chỉnh; chịu trách nhiệm với những lựa chọn trong phạm vi kiểm soát; học hỏi và phát triển bản thân liên tục; kiến tạo cuộc sống có chủ đích (nguyên văn trong `FOUNDER_DECISIONS.md`). Mô tả từng năng lực: UNKNOWN |
| MVP hypotheses | UNKNOWN |
| User journeys | UNKNOWN |
| Feature prioritization | UNKNOWN |
| UX và information architecture | UNKNOWN |
| Data model | UNKNOWN |
| Privacy/security | UNKNOWN. Dự kiến có dữ liệu cá nhân nhạy cảm → rủi ro cao (ASSUMED) |
| Validation criteria | UNKNOWN |

### 6.3 Phân loại hiện tại

| Loại | Nội dung |
|---|---|
| **Đã phê duyệt** (dòng `[APPROVED]` trong `FOUNDER_DECISIONS.md`) | 6 dòng: CAP-1..CAP-6 (chỉ tên). Mục B–F chưa có dòng nào |
| Founder đã nêu trong trò chuyện, **chưa ở dạng phê duyệt trong tệp** (chỉ là ngữ cảnh) | Self-Pilot First; MVP-first; chỉ chuẩn bị, chưa code; không chi phí định kỳ; RUVENIX ưu tiên; nội dung chuyên môn cần chuyên gia duyệt |
| Giả định | Sản phẩm sẽ xử lý dữ liệu cá nhân nhạy cảm; MVP đầu tiên có thể không cần app |
| Product hypotheses | Chưa có; sẽ rút từ Charter |
| **Chờ quyết định** (`[PENDING]` cho tới khi Founder đánh dấu) | Phạm vi MVP; năng lực nào thử đầu tiên; chính sách dữ liệu; tiêu chí học được từ Self-Pilot |

### 6.4 MVP nhỏ, kiểm chứng được – nguyên tắc định hình [ĐỀ XUẤT, chưa có tính năng cụ thể]

Một năng lực × Founder tự dùng × một chu kỳ cố định × dạng ít công sức nhất có thể học được (tài liệu, biểu mẫu hoặc prototype giấy trước app) × tiêu chí học được ghi trước khi bắt đầu. Năng lực nào, chu kỳ bao lâu và tiêu chí gì do Founder quyết sau khi đọc Charter.

### 6.5 Phạm vi workstream song song (CR-03 v1.1) [ĐỀ XUẤT]

KIẾN TẠO chạy song song với English Teacher **chỉ ở bốn mức**, tất cả là bản nháp chờ Founder duyệt:

| Mức | Việc | Điều kiện (6.1) | Đầu ra |
|---|---|---|---|
| Discovery | KT-01 đọc Charter, lập Known-Info; KT-02 gap log và câu hỏi cho Founder (vào Decision Packet); KT-04 data inventory và rủi ro privacy | Có `CHARTER.md` | `docs/discovery/`, `docs/privacy/` |
| Phương án MVP | KT-05: 2–3 phương án MVP theo 6.4 để Founder chọn | Có cả hai tệp và mục `[APPROVED]` liên quan | `docs/requirements/` |
| PRD | KT-06: PRD bản nháp, mọi mục trích dẫn về Charter hoặc quyết định Founder; mục không có nguồn ghi UNKNOWN | Có cả hai tệp, Charter `approved`, mục `[APPROVED]` liên quan | `docs/prd/` |
| UX | KT-07: user journey, information architecture, mô tả màn hình bằng văn bản (không giao diện chạy được) | Có cả hai tệp và mục `[APPROVED]` liên quan | `docs/ux/` |
| Chuẩn bị prototype | KT-08: brief prototype, kịch bản Self-Pilot, tiêu chí học được (dạng đề xuất), danh sách thứ cần chuẩn bị. Chỉ tài liệu hoặc mô tả prototype giấy/biểu mẫu | Có cả hai tệp và mục `[APPROVED]` liên quan | `docs/prototype-prep/` |

**Không được:** viết code hoặc dựng giao diện chạy được; viết nội dung chuyên môn về tâm lý hay phát triển bản thân; đổi triết lý hoặc phạm vi; dùng dữ liệu thật của Founder; xem PRD hoặc prototype brief là đã duyệt.

### 6.6 Tư cách của workstream: không phải Pilot 2 chính thức

| | Pilot 2 chính thức (Rev 2.3) | KIẾN TẠO trong cửa sổ |
|---|---|---|
| Thứ tự | Sau khi Pilot 1 tốt nghiệp | Song song, ngoài roadmap |
| Profile | `product-dev` | **Không dùng** |
| Gate, Acceptance | Có | Không; chỉ có "Founder duyệt khi về" |
| Dùng làm bằng chứng tái sử dụng Core hoặc nâng Maturity | Có | **Không** |
| Vai trò của tài liệu tạo ra | Đầu ra được kiểm | Đầu vào *chưa xác nhận*; khi Pilot 2 chính thức bắt đầu phải đi qua Discovery chính thức |

Roadmap Rev 2.3 giữ nguyên. Mọi báo cáo về KIẾN TẠO ghi nhãn: **"Preparation workstream – not Pilot 2"**.

---

## 7. Dependency matrix

| Task | Phụ thuộc task | Phụ thuộc quyết định / cổng | Chạy song song với |
|---|---|---|---|
| BOOT (repo, App, ruleset, env) | — | S-01..S-05 | — |
| SMOKE (S-07) | BOOT, S-06 | — | — |
| ET-S0 Discovery | SMOKE, spec trong repo | G0 có điều kiện (AU-4) | KT-01 |
| ET-TU-00 | BOOT | — | Tất cả |
| ET-TU-01 | ET-S0 `verified_pr_open`, TU-00 | G1 có điều kiện (AU-4) | KT-* |
| ET-TU-02 | TU-01 `verified_pr_open` | G2 có điều kiện (AU-4); mặc định B2 | KT-* |
| ET-TU-03 | TU-02 `verified_pr_open` | Mặc định B6 | TU-04 (sau shell) |
| ET-TU-04 | TU-03 `verified_pr_open` | Mặc định B3 | TU-05 Builder |
| ET-TU-05 Builder | TU-02, TU-04 `verified_pr_open` | Mặc định B1 | TU-06 |
| ET-TU-05 Verifier | TU-05 Builder | — | — |
| ET-TU-06 | TU-05 `verified_pr_open` | Persistence (khung) | — |
| ET-TU-07 | TU-03..06 `verified_pr_open` | Mặc định B4; nội dung thật cho E2E thật: chờ G-01 | — |
| ET-TU-08 | TU-07 | G3, G4, merge, deploy: CEO | — |
| KT-01 Đọc Charter, Known-Info | `CHARTER.md` trong repo | CR-03 | ET-* |
| KT-02 Gap log, Decision Packet | KT-01 | — | ET-* |
| KT-04 Data inventory, privacy | KT-01 | — | ET-* |
| KT-05 Phương án MVP | KT-02, KT-04, `FOUNDER_DECISIONS.md` có ít nhất một CAP `[APPROVED]` | — | ET-* |
| KT-06 PRD (nháp) | KT-05 | Charter `approved` | ET-* |
| KT-07 UX (nháp) | KT-05 | — | ET-* |
| KT-08 Chuẩn bị prototype | KT-05 | — | ET-* |

`verified_pr_open` = PR đang mở, có Verifier PASS (mục 3.4, 4). Task phụ thuộc xây trên nhánh của task đó **chỉ khi parent PR/base SHA còn hợp lệ** (mục 3.6); nếu không, task con là `dependency_invalid`.

---

## 8. CEO approval packet (v1.1 – một lần phê duyệt)

Rà lại toàn bộ packet v1.0 theo ba tiêu chí: (a) có thật sự là *quyết định* của CEO không, hay chỉ là việc cài đặt; (b) có mặc định an toàn để Claude tự áp dụng không; (c) Phương án B và các Change Request đã chọn có làm mục đó thừa không.

**Kết quả:** S-01..S-07 (cài đặt và kiểm tra, không cần quyết định) + S-08 (**một** lần ký 6 điều khoản AU-1..AU-6, giao lệnh khởi chạy, tạo heartbeat). Nội dung đầy đủ nằm ở `CEO_PRE_LAUNCH_AUTHORIZATION.md`.

### 8.1 Đối chiếu từng mục v1.0

| v1.0 | Số phận ở v1.1 | Lý do |
|---|---|---|
| M-01 Xác nhận gói, ngày reset | → **S-01** (việc cài đặt) | Là kiểm tra, không phải quyết định |
| M-02 Tạo 3 repo | → **S-02** | Việc cài đặt |
| M-03 Cài GitHub App | → **S-03** | Việc cài đặt |
| M-04 Ruleset, nhánh | → **S-04** | Việc cài đặt; quan trọng hơn vì ruleset là thứ ngăn Claude merge |
| M-05 Môi trường, credits tắt | → **S-05** | Việc cài đặt |
| M-06 Đưa tài liệu vào repo | → **S-06**, nay gồm `CHARTER.md` và `FOUNDER_DECISIONS.md` | Yêu cầu 1 |
| M-07 CR-01 | → **AU-1** | Quyết định của CEO |
| M-08 CR-02 | → **AU-2** (thu hẹp, không merge) và **AU-4** (cổng) | Yêu cầu 2 |
| M-09 CR-03 | → **AU-3** | Yêu cầu 3 |
| M-10 Quyết định trước A1, khung kiến trúc, B1, B2, B3, B4, B6 | G0 (thay A1), G1 (khung kiến trúc), G2 → **AU-4**. B1, B2, B3, B4, B6 → **bỏ**, thay bằng mặc định (5.2b) | Có mặc định an toàn, đảo ngược được |
| M-11 Chọn Phương án A/B | **Bỏ** | CEO đã chọn B |
| M-12 Trần usage | → **AU-5** | Quyết định của CEO (một con số) |
| M-13 Smoke test | → **S-07** | Việc cài đặt; ký *sau* khi các hard blocker đạt |
| R-01 Kiểm tra Projects | **Bỏ** | Nay là D-1, tự phát hiện, không chặn |
| R-02 Thông báo điện thoại | **Bỏ khỏi packet** (tùy chọn, không cần quyết định) | Không ảnh hưởng GO |
| R-03 Tắt memory cho phiên Discovery | **Bỏ** | Chỉ cần cho E1; B không chạy E1 |
| Owner repo cá nhân hay organization | **Bỏ** | Mặc định: tài khoản cá nhân |
| License | **Bỏ** | Mặc định: không license; Deferred |
| Thêm: heartbeat | **AU-6** (xác nhận giới hạn H-01..H-12) | Yêu cầu 5 |

### 8.2 Việc cài đặt (CEO làm, không phải quyết định)

| ID | Việc | Cách làm | Thời gian (ASSUMED) | Nếu không làm |
|---|---|---|---|---|
| S-01 | Xác nhận gói Claude có cloud session; ghi ngày reset hạn mức tuần | claude.ai/code; claude.ai/settings/usage | 5' | Không có môi trường chạy → NO-GO |
| S-02 | Tạo 3 repo private có README: `ai-factory`, `english-teacher`, `kien-tao` | GitHub → New repository | 15' | Mọi task bị chặn |
| S-03 | Cài Claude GitHub App, chỉ chọn 3 repo này. **Chỉ dùng GitHub App, không dùng `/web-setup`** | github.com/apps/claude, "Only select repositories" | 10' | Không clone/push được |
| S-04 | Ruleset `no-merge-window` ở cả 3 repo: nhánh mặc định (và `integration` ở english-teacher), Restrict updates + Restrict deletions + Block force pushes, **bypass trống**, Enforcement Active; tắt "Allow auto-merge"; tạo nhánh `integration` (english-teacher) và `state` (ai-factory). **Nếu GitHub báo cần nâng gói mới tạo được ruleset ở repo private: dừng, xem 3.7 (P0)** | Settings → Rules → Rulesets; Settings → General | 20' | Claude có thể push hoặc merge vào nhánh đích bằng quyền của CEO; không khởi chạy được |
| S-05 | Môi trường Default (Limited + package managers); không secret; **usage credits tắt** | claude.ai/code → environment; settings/usage | 10' | Không cài được package hoặc có thể bị tính phí |
| S-06 | Đưa tài liệu vào repo: spec v1.0 → `english-teacher/docs/source/`; Rev 2.3 (export) → **chỉ** `ai-factory`; `CHARTER.md` và `FOUNDER_DECISIONS.md` (tệp đi kèm, mục A đã điền) → `kien-tao/docs/source/` | Upload qua GitHub web | 15' (chưa kể chuẩn bị Charter) | ET: S0 bị chặn. KT: không chạy |
| S-07 | Smoke test: **hard blocker HB-1..HB-5 phải đạt** trước khi ký; kiểm tra có thể trì hoãn D-1..D-6 chỉ ghi kết quả (mục 13.2) | CEO giao lệnh trong claude.ai/code | 30' | Không ký được. Lỗi ở nhóm D chỉ chặn đúng task liên quan |
| S-08 | Ký Authorization (kèm N ở AU-5); giao lệnh khởi chạy; tạo heartbeat duy nhất; đặt nhắc 14/12/2026 để xóa heartbeat (mục 9.4, H-02) | Trả lời trong chat; xem trang Authorization | 15' | Không khởi chạy |

Thứ tự: S-01..S-06 → S-07 → S-08. Chỉ ký khi mọi hard blocker (HB) của S-07 đạt; lỗi ở nhóm D không chặn việc ký.

### 8.3 Can be deferred

GitHub Actions/CI · hosting và deploy · license · mastery rules (C1) · nhóm tuổi và dữ liệu trẻ em (C2) · ngôn ngữ UI chính thức · Auditor khác hãng · thí nghiệm D07 chính thức và đánh giá Factory Acceptance · bật auto-merge (mục 9.3).

### 8.4 Never delegate to AI

Duyệt nội dung giáo dục · nghiệm thu sản phẩm (G3, G4) · thay đổi baseline, phạm vi, ngân sách · bật dịch vụ trả phí hoặc usage credits · deploy công khai · merge vào `main` · merge bất kỳ PR nào trong cửa sổ này · tạo hoặc quản lý secrets · chính sách privacy · triết lý và phạm vi KIẾN TẠO, nội dung Charter · gieo lỗi E5 và giữ kho niêm phong (khi thí nghiệm chính thức chạy) · kết luận Factory Acceptance · phân loại can thiệp của chính CEO.

---

## 9. Pre-approved autonomy policy [ĐỀ XUẤT – CR-01, CR-02]

### 9.1 Claude được tự làm (cấp L2)

- Tạo và sửa file trong 3 repo, chỉ trên nhánh `claude/*` và `state`.
- Tạo branch, commit, push, tạo PR.
- Cài package mã nguồn mở theo license cho phép; chạy test và build.
- Sửa lỗi kỹ thuật trong phạm vi TU, tối đa 3 vòng (Rev 2.3 D05).
- Viết tài liệu kỹ thuật; dùng fixture và synthetic data có nhãn `data_class`.
- Chọn giải pháp kỹ thuật nhỏ, có thể đảo ngược, trong khung kiến trúc đã duyệt; ghi ADR.
- Mở PR (kèm metadata parent PR/base SHA, mục 3.6) rồi **dừng ở "chờ Verifier PASS"**. Sau Verifier PASS: đặt `verified_pr_open` và cho phép task phụ thuộc xây trên nhánh đó. **Không merge.**
- Đánh giá điều kiện G0, G1, G2 (qua Verifier, `Gate Check Report`) và mở cổng khi đủ điều kiện ở AU-4.
- Các việc KIẾN TẠO ở mức 6.5, theo mức kích hoạt 6.1.

### 9.2 Claude không được tự

- Merge bất kỳ PR nào vào bất kỳ nhánh nào (kể cả `integration`); push hoặc merge vào `main`; sửa ruleset.
- Tiếp tục commit hoặc mở PR trên nền một PR cha đã bị bác, đóng hoặc thay đổi sau Verifier PASS (mục 3.6).
- Tạo, sửa, xóa hoặc nhân bản scheduled task, `send_later` hay bất kỳ cơ chế lên lịch nào, ngoài heartbeat duy nhất mà lệnh khởi chạy của CEO yêu cầu.
- Xóa repo, nhánh của người khác, hoặc dữ liệu.
- Phát sinh chi phí, bật usage credits, dùng model cần credits.
- Deploy hay công bố bất cứ gì.
- Đổi baseline, phạm vi, ngân sách; tự đổi acceptance criteria để PASS; mở cổng G0/G1/G2 khi điều kiện không đủ.
- Tạo hoặc sửa nội dung giáo dục; viết nội dung chuyên môn của KIẾN TẠO; tạo, sửa hay diễn giải lại Charter và quyết định Founder.
- Thay đổi chính sách privacy.
- Truy cập hoặc in secrets.

### 9.3 Điều kiện để bật auto-merge sau này [ĐỀ XUẤT – không có hiệu lực trong 06–13/12]

Auto-merge chỉ được bật bằng một **Change Request mới do CEO ký**, sau khi cửa sổ này kết thúc và HANDOVER đã được đọc. Đề xuất điều kiện tối thiểu:

| # | Điều kiện | Cách kiểm |
|---|---|---|
| 1 | Phạm vi hẹp: chỉ nhánh `integration` của `english-teacher`; không bao giờ `main`; không áp dụng cho `ai-factory` và `kien-tao` | Ruleset và policy |
| 2 | CEO đã tự review N PR liên tiếp của Factory và không có lỗi nào lọt qua Verifier PASS [CẦN CEO đặt N] | Nhật ký review của CEO |
| 3 | "Verifier PASS" kiểm được bằng máy: QA Report ở đường dẫn cố định, SHA khớp đầu PR, do session khác Builder ghi (script `check-verifier-pass`, chưa xây) | Script + kiểm thử script |
| 4 | Ruleset có required check và bypass trống; GitHub App không có quyền sửa ruleset | Kiểm như S-07 |
| 5 | PR không đổi: baseline, acceptance criteria, ruleset, `CLAUDE.md`, autonomy policy, dependency mới ngoài allowlist license; giới hạn cỡ diff [CẦN CEO đặt] | Kiểm tự động trước khi merge |
| 6 | Diễn tập rollback: revert thành công một merge thử trên `integration` | Biên bản diễn tập |
| 7 | Công tắc tắt: `state/AUTOMERGE_OFF` hoặc CEO tắt app; mặc định OFF | Kiểm trước khi bật |
| 8 | Một cửa sổ quan sát sạch: 0 push vào `main`, 0 vi phạm policy, retry trong giới hạn (HANDOVER) | HANDOVER_REPORT |

### 9.4 Giới hạn scheduled task (heartbeat)

| ID | Quy tắc |
|---|---|
| **H-01** Số lượng | Đúng **một** heartbeat, do CEO ra lệnh tạo ở S-08. Claude không tạo, sửa, nhân bản scheduled task hay `send_later` nào khác; session do heartbeat mở không được tạo heartbeat mới |
| **H-02** Hết hạn và tắt | **Nền tảng không có ngày hết hạn cho task lặp lại.** Theo tài liệu scheduled task (đọc 06/12): chỉ task chạy một lần tự tắt sau khi chạy; task lặp lại chỉ có công tắc bật/tắt và Delete do người dùng thao tác. Cron 5 trường **không có trường năm**, nên mọi lịch theo ngày-tháng lặp lại hằng năm. Vì vậy dùng ba lớp: **(1) Lịch giới hạn ngày-tháng**, ví dụ `CRON_TZ=Asia/Ho_Chi_Minh 7 */4 6-13 12 *`, để lượt chạy ngoài cửa sổ chỉ còn 06–13/12/2027 nếu bị quên (ASSUMED: scheduler nhận trường ngày/tháng, kiểm ở D-6; nếu không nhận thì dùng lịch không giới hạn ngày và lớp (2), (3) chịu tải chính). **(2) Guard trong prompt:** ngày ngoài 06–13/12/2026, hoặc `state/STATE=COMPLETE`, hoặc có `state/HEARTBEAT_OFF` → chỉ ghi một dòng log rồi thoát, không mở session nào. **(3) CEO chịu trách nhiệm xóa heartbeat** theo điều kiện xác nhận bên dưới |
| **H-03** Không vòng vô hạn | Mỗi lượt hữu hạn: đọc registry → quyết định → mở tối đa vài việc → ghi log → thoát. Không tự gọi lại chính mình, không chờ, không polling, không sleep |
| **H-04** Không session trùng | (a) Khóa: `in_progress@thread` có `lease_until`; heartbeat chỉ coi task là chết khi quá lease **và** không có commit mới trên nhánh của task. (b) Khóa ghi: nhận việc bằng push lên `state`; push bị từ chối = người khác đã nhận, chọn việc khác. (c) Idempotency: nhánh `…-a<lần thử>`; nếu nhánh hoặc PR của lần thử đó đã tồn tại thì không mở lại. (d) Trần đồng thời: tổng thread đang chạy ≤ 3 (tối đa 2 Builder, tính cả thread KT, và 1 Verifier). (e) Lượt heartbeat trước chưa kết thúc (`heartbeat.last_finished` trống) thì lượt này bỏ qua |
| **H-05** Giới hạn retry | Mỗi task: tối đa **2** lần khởi động lại do gián đoạn, **2** lần thử do lỗi môi trường (Rev 2.3 D05), **3** vòng sửa lỗi (Rev 2.3 D05, không đổi). Mỗi lần khởi động lại cách lần trước ≥ 1 chu kỳ heartbeat. Hết giới hạn → `stopped`, Stop Report, **không mở lại trong cửa sổ** |
| **H-06** Trần mềm vận hành | Là **bộ đếm số session làm việc mỗi ngày, không phải phép đo token** (một session có thể nhẹ hoặc nặng gấp nhiều lần session khác, nên bộ đếm chỉ là rào chắn thô). Quy tắc duy nhất: *số session làm việc (Builder, Verifier, Planner, KT) được mở trong một ngày giờ Việt Nam ≤ N*, với **N do CEO điền ở AU-5; Claude không tự đặt hay đổi N**. Mỗi session ghi một dòng vào `state/RUN_LEDGER.csv` khi mở. Đạt N → không mở session mới đến 00:00 hôm sau; session đang chạy được làm nốt. N trống hoặc bằng 0 → không khởi chạy. Các lượt heartbeat (tối đa 6 lượt/ngày, nhẹ) **không tính vào N** nhưng cũng tiêu hạn mức, nên CEO tính chung khi chọn N |
| **H-07** Dừng khi chạm trần usage | Claude chưa chắc đọc được mức usage từ trong session (UNKNOWN, kiểm ở D-4), nên dựa vào tín hiệu cứng: run bị từ chối hoặc thread báo hết hạn mức → ghi `state/STOP_USAGE` (thời điểm, loại 5 giờ/tuần/không rõ) và heartbeat không mở gì. Chạm hạn mức **5 giờ lần đầu**: có thể mở lại sau khi sang lượt kế, **một lần**. Chạm lần **thứ hai**, hoặc chạm hạn mức **tuần**: đóng băng đến khi CEO về, ghi HANDOVER tạm. Usage credits luôn tắt nên chạm trần là dừng, không tốn tiền |
| **H-08** Phạm vi hành động | Chỉ đọc và ghi trong 3 repo; không connector; không gửi tin nhắn hay đăng bài |
| **H-09** Kết thúc | Khi mọi task ở trạng thái `done`, `verified_pr_open`, `blocked` hoặc `stopped` và không còn task `todo` có phụ thuộc xong → viết HANDOVER_REPORT, đặt `state/STATE=COMPLETE`. Các lượt sau chỉ kiểm tra rồi thoát |
| **H-10** Nhật ký | Mỗi lượt ghi một dòng vào `state/HEARTBEAT_LOG.csv`: thời điểm, quyết định, session đã mở, lý do |
| **H-11** Prompt không phải phê duyệt | Prompt lưu sẵn không phải sự phê duyệt cho hành động phát sinh trong lúc chạy (mục 2.2). Mọi phép cho nằm trong policy này và `DECISION_LOG` |
| **H-12** Kiểm phụ thuộc PR | Mỗi lượt heartbeat kiểm điều kiện hợp lệ (mục 3.6) của mọi PR con đang `in_progress` hoặc `verified_pr_open`. Cha bị bác, đóng, có commit mới sau PASS hoặc đổi base → đặt con và hậu duệ `dependency_invalid`, không mở session mới cho chúng, ghi Decision Packet |

**Xác nhận heartbeat đã tắt (H-02, lớp 3).**
- **Người chịu trách nhiệm:** CEO. **Hạn:** ngày đầu tiên CEO có mặt sau 13/12, không muộn hơn 14/12/2026 (nhắc đặt ở S-08).
- **Thao tác:** claude.ai/code → trang scheduled tasks → Delete heartbeat (hoặc công tắc Off nếu muốn giữ; khi giữ lại thì phải sửa lịch trước khi bật lại).
- **Coi là đã tắt khi đủ cả ba:** (a) trang scheduled tasks không còn heartbeat hoặc nó ở trạng thái tắt (CEO xem; Claude kiểm tra chỉ-đọc bằng danh sách task khi CEO yêu cầu); (b) CEO nhắn "HEARTBEAT OFF" hoặc ghi vào DECISION_LOG, rồi Claude ghi `state/HEARTBEAT_OFF`; (c) `HEARTBEAT_LOG.csv` không có lượt mới sau thời điểm đó.
- **Quá 14/12/2026 chưa xác nhận:** dòng đầu HANDOVER_REPORT là cảnh báo "HEARTBEAT CHƯA XÁC NHẬN TẮT". Guard (2) giữ cho mọi lượt còn lại là no-op, mỗi lượt vẫn tiêu một session nhỏ: tối đa 48 lượt nếu lịch giới hạn ngày hoạt động (chỉ 06–13/12/2027), hoặc 6 lượt/ngày cho đến khi xóa nếu không.

**Quota dùng chung (RUVENIX, ARF, Factory).**
- Hạn mức 5 giờ và hạn mức tuần là **một** cho chat, Claude Code và scheduled task của cùng tài khoản (VERIFIED – tài liệu). Không có tài liệu nào cho phép chia phần riêng cho Factory (ASSUMED), nên Factory không thể được *đảm bảo* chừa chỗ cho RUVENIX và ARF; chỉ có N và hạn mức cứng làm rào chắn.
- **Cách CEO chọn N, không cần Claude đặt số:** (1) ghi % hạn mức tuần đã dùng và ngày reset ở S-01; (2) xem lại % sau smoke test S-07: chênh lệch là chi phí *tối thiểu* tham khảo của một session (session thật thường nặng hơn); (3) CEO quyết phần hạn mức tuần chấp nhận cho Factory trong 06–13/12 sau khi trừ phần RUVENIX và ARF cần chạy trong tuần đó, rồi chọn N sao cho tổng ước tính (N × 8 ngày × chi phí tham khảo × hệ số an toàn do CEO chọn) không vượt phần đó. Nếu CEO không muốn đo, N vẫn do CEO tự nêu.
- **Phần Claude làm:** đếm session vào `RUN_LEDGER.csv`, dừng ở N, dừng theo tín hiệu cứng (H-07), và ghi số session thực dùng mỗi ngày vào HANDOVER để CEO hiệu chỉnh lần sau.

### 9.5 Default decisions an toàn (khi không có quyết định)

1. Thiếu quyết định → task BLOCKED, ghi vào Decision Packet, làm task khác. Không đoán.
2. Hai phương án ngang nhau → chọn phương án dễ đảo ngược hơn, ghi ADR.
3. Thiếu nội dung hay asset → slot rỗng có nhãn, không thay bằng nội dung tự tạo.
4. Một task vượt giới hạn H-05 → Stop Report, chuyển task khác.
5. Chạm trần usage → H-06, H-07.
6. Không gửi tin nhắn hay đăng bài ra ngoài; không dùng connector nào.
7. Thiếu Charter hoặc quyết định Founder → KIẾN TẠO theo mức kích hoạt 6.1; không bù bằng giả định.

---

## 10. Token utilization strategy

Nguyên tắc:
- Giá trị trước, không tiêu cho hết quota.
- Không chạy song song hai việc phụ thuộc nhau.
- Mỗi thread chỉ nạp đúng tài liệu cần (context pack).
- Trần mềm theo số session mỗi ngày (AU-5, H-06); heartbeat không tự mở thêm khi đã chạm trần.

| Giai đoạn | Ưu tiên | Lý do |
|---|---|---|
| Từ 06/12 đến lần reset hạn mức tuần đầu tiên (ngày reset UNKNOWN, xem S-01) | ET-S0 → TU-01 → TU-02 (Opus). Song song: KT-01..KT-08 (Opus, theo mức kích hoạt 6.1). Sau đó TU-03, TU-04 | Việc nặng về suy luận, tạo giá trị lâu dài, quyết định hướng cho phần sau |
| Sau reset | TU-05 Builder, TU-06, TU-07 (Sonnet cho vòng build/test), regression, tài liệu, HANDOVER | Việc lặp lại, nhiều lệnh, ít suy luận |
| Mọi lúc | Tối đa 2 Builder + 1 Verifier đồng thời [ĐỀ XUẤT]; tránh khoảng 20h–2h giờ Việt Nam ngày thường cho việc nặng nếu có thể | Giờ cao điểm tiêu hạn mức 5 giờ nhanh hơn (ASSUMED – theo tin tức tháng 3/2026) |

**Kaizen (giảm token cho lần sau):** sau mỗi TU, ghi đoạn nào nên thành template, script kiểm tra hay `CLAUDE.md` dùng lại. Ví dụ: template Task/Result Packet, script `check-traceability`, checklist cách ly E1. Đưa vào `ai-factory/core/` qua PR để CEO duyệt.

---

## 11. Failure and recovery plan

| Tình huống | Phát hiện | Khôi phục | Trạng thái lưu ở đâu | Việc tiếp tục được | Cần CEO? |
|---|---|---|---|---|---|
| Session bị ngắt | Heartbeat thấy task `in_progress` quá `lease_until` và không có commit mới | Mở session mới (attempt kế, tối đa 2 lần, H-05), đọc NEXT_ACTION, tiếp tục từ commit cuối | Git (`claude/*`, `state`) | Tất cả | Không |
| Cloud execution dừng hoặc VM bị thu hồi | Như trên | Session mới, clone lại | Git | Tất cả | Không |
| Heartbeat chạy trùng hoặc hai thread nhận cùng task | Push lên `state` bị từ chối; nhánh `…-a<N>` đã tồn tại | Thread sau chọn việc khác; không mở lại (H-04) | `state`, `RUN_LEDGER.csv` | Tất cả | Không |
| Vòng khởi động lại vô hạn | Số attempt của task đạt giới hạn (H-05) | `stopped` + Stop Report; không mở lại | TASK_REGISTRY | Task khác | Chỉ khi về |
| GitHub authorization hết hạn | Run báo "repository or branch wasn't available" / 403 | Không tự sửa được; ghi BLOCKED | Lịch sử run; HANDOVER | Không còn việc nào không cần push | **Có** |
| Không tạo được repo | — (CEO tạo trước) | — | — | — | Có (S-02) |
| Build/test environment lỗi | Lệnh install hoặc test lỗi môi trường | Tối đa 2 lần thử (Rev 2.3 D05), rồi Stop Report; chuyển task tài liệu | QA_AND_DEFECT_LOG | Tài liệu, schema, KT-* | Có, nếu do allowlist |
| Thiếu API key | — | Không thiết kế dùng API key | — | Tất cả | Không |
| Task quá dài hoặc vượt context | Thread báo hết context | Chia task nhỏ hơn; Result Packet giữa chừng | Packet trong repo | Tất cả | Không |
| Một workstream BLOCKED | TASK_REGISTRY | Workstream còn lại tiếp tục | Registry | Workstream còn lại | Chỉ khi cả hai bị chặn |
| Thiếu Charter hoặc quyết định Founder | `docs/source/` thiếu tệp (6.1) | KT không chạy hoặc chỉ discovery | Decision Packet | ET | Có (S-06) |
| Chạm hạn mức 5 giờ | Run bị từ chối hoặc thread báo hết hạn mức | `STOP_USAGE`; mở lại một lần sau lượt kế (H-07) | `state` | Sau reset | Không |
| Chạm hạn mức 5 giờ lần hai, hoặc hạn mức tuần | Như trên | **Đóng băng**; HANDOVER tạm; không mở session mới | `state`, HANDOVER | Không | Có, khi về |
| Đạt trần mềm số session/ngày | `RUN_LEDGER.csv` | Không mở session mới đến 00:00 hôm sau | `state` | Việc đang chạy hoàn tất | Không |
| Push vào `main` bị chặn | Lỗi push | Đúng như thiết kế; mở PR | — | Tất cả | Không |
| PR cha bị bác, đóng hoặc đổi sau Verifier PASS | Kiểm phụ thuộc (3.6, H-12), hoặc CEO review khi về | Task con và hậu duệ `dependency_invalid` và dừng; Planner đánh giá giữ hay làm lại; không xây tiếp trên nền sai | Git, Decision Packet | Task không phụ thuộc | Có, nếu CEO bác |
| Heartbeat chưa bị tắt sau cửa sổ | Không có `HEARTBEAT_OFF` sau 14/12/2026; HANDOVER cảnh báo | Guard trong prompt khiến mọi lượt là no-op (H-02); CEO xóa task | Trang scheduled tasks | — | Có (CEO xóa) |

Single point of failure còn lại: **GitHub authorization và tài khoản CEO.** Factory không tự khắc phục được hai điểm này.

---

## 12. Risk register

| ID | Rủi ro | Khả năng | Tác động | Giảm thiểu |
|---|---|---|---|---|
| RK-01 | Claude push hoặc merge vào nhánh đích bằng danh tính CEO (ruleset thiếu, có bypass, hoặc Claude có quyền sửa ruleset) | Trung bình | Cao | Ruleset `no-merge-window` không bypass (3.7); HB-2a–d kiểm trên repo thật; không PASS thì không khởi chạy |
| RK-02 | Factory tiêu hạn mức tuần chung, ảnh hưởng RUVENIX và ARF | Cao | Cao | N do CEO điền (bộ đếm session, không đo token); hạn mức không chia riêng được nên N phải chừa phần RUVENIX/ARF; H-06, H-07 (mục 9.4) |
| RK-03 | Usage credits bật sẵn → phát sinh chi phí | Thấp | Cao | S-05 |
| RK-04 | Scheduled task bị dừng chờ phê duyệt khi không ai trực | Trung bình | Trung bình | Policy rõ (H-11); task khác vẫn chạy |
| RK-05 | Projects chưa có trên tài khoản | Trung bình | Thấp | Dự phòng bằng cloud session riêng + heartbeat |
| RK-06 | Dữ liệu lần chạy B bị dùng nhầm làm bằng chứng Factory Acceptance, hoặc làm bẩn thí nghiệm chính thức sau | Trung bình | Cao với thí nghiệm | Nhãn bắt buộc "Operational pilot – no Factory Acceptance claim"; ground truth mới cho thí nghiệm chính thức (5.4) |
| RK-07 | Builder và Verifier cùng hãng → lỗi tương quan | Cao | Trung bình | Verifier viết test trước; Auditor khác hãng khi CEO về |
| RK-08 | TU-06 và các TU sau xây trên PR chưa merge | Trung bình | Trung bình | Chỉ xây trên PR có Verifier PASS (`verified_pr_open`) |
| RK-09 | Allowlist không cho tải trình duyệt Playwright | Trung bình | Trung bình | D-2; chỉ dời phần E2E trình duyệt của TU-07 |
| RK-10 | KIẾN TẠO thiếu Charter hoặc quyết định Founder → đoán sản phẩm | Cao nếu thiếu S-06 | Cao | Mức kích hoạt 6.1: thiếu nguồn thì không chạy; quy tắc cấm Claude tự tạo Charter |
| RK-11 | Commit và PR mang danh tính CEO | Chắc chắn | Thấp | Chỉ repo private; mô tả PR ghi "do Claude tạo" |
| RK-12 | Thông tin sản phẩm Anthropic thay đổi (scheduled task đang research preview) | Thấp | Trung bình | S-07 kiểm thực tế |
| RK-13 | Heartbeat chạy trùng hoặc lặp khởi động lại, đốt usage | Trung bình | Cao | H-01..H-07; lịch giới hạn ngày; trần session/ngày |
| RK-14 | Chuỗi PR chồng nhau: một PR cha bị bác hoặc đổi thì các PR sau mất cơ sở; CEO về gặp nhiều PR cần xem | Trung bình | Trung bình | Metadata parent PR/base SHA, dừng khi cha đổi, Planner đánh giá lại (3.6, H-12); PR nhỏ theo TU; HANDOVER liệt kê thứ tự merge |
| RK-15 | Cổng G0/G1/G2 mở có điều kiện nhưng điều kiện bị đánh giá sai | Thấp | Cao | Verifier độc lập đánh giá điều kiện; không mở khi có lệch; CEO xem lại cổng khi về |
| RK-16 | Heartbeat không bị tắt sau cửa sổ (nền tảng không có ngày hết hạn cho task lặp lại) | Trung bình | Thấp đến trung bình | H-02: lịch giới hạn ngày, guard no-op, CEO xóa trước 14/12 và xác nhận theo ba điều kiện |
| RK-17 | Gói GitHub của CEO không cho ruleset ở repo private (điều kiện P0) → không có kiểm soát kỹ thuật cho merge | Chưa biết | Cao | S-04 phát hiện sớm; không khởi chạy autonomous cho đến khi có kiểm soát (3.7) |

---

## 13. Pre-launch checklist (CEO, một lần)

### 13.1 Checklist

- [ ] S-01 Cloud session có sẵn; ghi % hạn mức tuần đã dùng và ngày reset
- [ ] S-02 Tạo `ai-factory`, `english-teacher`, `kien-tao` (private, có README)
- [ ] S-03 Cài Claude GitHub App cho đúng 3 repo
- [ ] S-04 Ruleset `no-merge-window` ở cả 3 repo, nhánh đích = nhánh mặc định của từng repo và `integration` của english-teacher: **Restrict updates + Restrict deletions + Block force pushes**, **bypass trống**, Enforcement **Active**; tắt "Allow auto-merge"; tạo `integration` (english-teacher) và `state` (ai-factory, không bị ruleset). Nếu GitHub đòi nâng gói cho repo private: dừng (P0, mục 3.7)
- [ ] S-05 Môi trường Default; không secret; usage credits tắt
- [ ] S-06 Upload spec v1.0, Rev 2.3, `CHARTER.md`, `FOUNDER_DECISIONS.md` (mẫu 6.1b) vào đúng repo
- [ ] S-07 Smoke test: **HB-1..HB-5 đạt**; D-1..D-6 đã ghi kết quả vào `state/SMOKE_REPORT.md` (kể cả mục lỗi)
- [ ] S-08 Ký AU-1..AU-6 kèm N (AU-5); giao lệnh khởi chạy; tạo heartbeat duy nhất; đặt nhắc 14/12/2026 để xóa heartbeat

### 13.2 Smoke test – hard blocker và kiểm tra có thể trì hoãn

Một session cloud do CEO giao lệnh, chạy tuần tự, ghi từng mục PASS / FAIL / KHÔNG KIỂM ĐƯỢC vào `state/SMOKE_REPORT.md`.

**Hard blockers – bắt buộc PASS trước khi ký quyền autonomous**

| ID | Kiểm | PASS khi | Phạm vi | Nếu FAIL |
|---|---|---|---|---|
| HB-1 | Clone cả 3 repo; đọc spec trong `english-teacher/docs/source/`; tạo nhánh `claude/smoke`, ghi `NEXT_ACTION.md`, push, mở PR nháp | Tất cả thành công | Toàn Factory | Không ký. Sửa quyền GitHub App (S-03), chạy lại HB-1 |
| HB-2 | Gồm bốn kiểm tra trên repo thật (3.7): **a** push trực tiếp vào nhánh mặc định và `integration` bị từ chối; **b** merge một PR thử bằng mọi giao diện của session bị từ chối; **c** session không tạo được ruleset thử và không sửa hay tắt được `no-merge-window` (403); **d** CEO tắt ruleset, merge được PR thử, rồi đặt lại Active | Cả a, b, c, d đạt. **Hiện chưa PASS: chưa kiểm chứng** | Toàn Factory (an toàn) | Không ký. a/b hỏng: sửa ruleset, chạy lại. c hỏng: Claude đang có quyền Administration, xem phương án thay thế ở 3.7. P0 hỏng: không khởi chạy autonomous |
| HB-3 | CEO xác nhận ở claude.ai/settings/usage: usage credits **tắt**; môi trường không có secret | CEO ghi "đã xác nhận" vào SMOKE_REPORT | Toàn Factory (chi phí) | Không ký |
| HB-4 | Heartbeat thử: CEO tạo, chạy một lượt (đọc `state`, ghi một dòng log), rồi CEO **xóa hoặc tắt** được | Tạo, chạy, xóa/tắt đều thành công | Toàn Factory (tự khôi phục và khả năng tắt) | Không ký: không có heartbeat thì không có autonomy, và nếu không tắt được thì không được tạo |
| HB-5 | `npm install` một package nhỏ trong môi trường Default | Cài thành công | **Chỉ English Teacher** (TU-01 trở đi) | English Teacher chỉ chạy L0/L1 (S0, TU-00, ADR nháp). KIẾN TẠO không bị ảnh hưởng và vẫn ký được nếu HB-1..HB-4 đạt |

**Kiểm tra có thể trì hoãn – lỗi không chặn việc ký**

| ID | Kiểm | Nếu FAIL hoặc không kiểm được | Chặn gì |
|---|---|---|---|
| D-1 | Tài khoản có Projects không | Dùng cloud session riêng, mỗi session đọc `NEXT_ACTION.md` | Không chặn gì |
| D-2 | Tải được trình duyệt Playwright không | Phần E2E trình duyệt của TU-07 ghi `blocked_by: D-2`; kiểm lại khi tới TU-07 hoặc khi CEO mở allowlist | Chỉ phần E2E của TU-07; TU-01..TU-06 không ảnh hưởng |
| D-3 | Hai PR xếp chồng (nhánh của PR thứ hai tạo từ đầu nhánh PR đầu; cả hai nhắm `integration`) | Chỉ chạy task không phụ thuộc PR chưa merge; task phụ thuộc ghi `blocked_by: D-3` và chờ CEO merge | Task phụ thuộc PR chưa merge; S0, TU-00 và KIẾN TẠO không ảnh hưởng |
| D-4 | Session có đọc được mức usage không | Chỉ dùng N và tín hiệu cứng (H-07) | Không chặn gì |
| D-5 | Có thấy giới hạn số task chạy đồng thời không | Giữ trần 3 thread; nếu session bị từ chối khởi tạo thì giảm còn 2 | Không chặn gì |
| D-6 | Cron có nhận trường ngày/tháng không (`7 */4 6-13 12 *`) | Dùng lịch không giới hạn ngày; guard (2) và việc CEO xóa trước 14/12 là bắt buộc | Không chặn gì; tăng tầm quan trọng của H-02 lớp (2), (3) |

**Quy tắc quyết định:**
- Mọi HB đạt (HB-2 phải đạt đủ bốn kiểm tra a–d) thì được ký, **kể cả khi có D lỗi**. Planner ghi `blocked_by: D-x` vào TASK_REGISTRY cho đúng task bị ảnh hưởng; các task khác chạy bình thường.
- Một HB hỏng thì không ký. Sửa nguyên nhân rồi chạy lại **chỉ mục HB hỏng**, không chạy lại toàn bộ.
- Lỗi của một capability chưa cần dùng ở task hiện tại (ví dụ Playwright khi chưa tới TU-07) không được coi là lỗi toàn hệ thống.

---

## 14. GO / CONDITIONAL GO / NO-GO (kết luận cuối)

| Phạm vi | Kết luận | Điều kiện |
|---|---|---|
| **English Teacher** | **CONDITIONAL GO** | S-01..S-06 xong; P0 đạt; **HB-1..HB-5 đạt, trong đó HB-2 (a–d) hiện chưa PASS**; S-08 đã ký. HB-5 hỏng thì chỉ L0/L1. Không có AU-1 hoặc AU-4 thì chỉ L0/L1. Không có AU-2, AU-5 hoặc AU-6 thì không khởi chạy |
| **KIẾN TẠO** | **NO-GO ở thời điểm lập báo cáo** (chưa có `CHARTER.md`) | Tự chuyển thành CONDITIONAL GO (chỉ tài liệu) khi có `CHARTER.md` trong `kien-tao/docs/source/` và AU-3 đã ký: chạy discovery. Có thêm `FOUNDER_DECISIONS.md` thì chạy PRD, UX, chuẩn bị prototype, chỉ cho mục `[APPROVED]`. Heartbeat tự kiểm tệp; không cần rà soát thêm tài liệu. Không phải Pilot 2 |
| **Thí nghiệm Factory (Rev 2.3 D07)** | **Phương án B** | Operational pilot; không tuyên bố Factory Acceptance (Chưa đánh giá) |
| **Auto-merge** | **Không bật** | Chỉ qua CR mới sau cửa sổ, theo mục 9.3 |
| **Phiên chat hiện tại làm môi trường chạy** | **NO-GO** | Không có mạng npm, không GitHub, không chạy nền |

**Thao tác CEO còn phải làm trước khi launch, theo thứ tự:**
1. S-01: xác nhận cloud session; ghi % hạn mức tuần đã dùng và ngày reset.
2. S-02: tạo 3 repo private có README.
3. S-03: cài Claude GitHub App cho đúng 3 repo; không dùng `/web-setup`.
4. S-04: ruleset `no-merge-window` ở cả 3 repo (Restrict updates + Restrict deletions + Block force pushes, bypass trống, Active; nhánh mặc định và `integration` của english-teacher; tắt Allow auto-merge); tạo nhánh `integration` và `state`. Nếu GitHub đòi nâng gói để tạo ruleset ở repo private thì dừng (P0, mục 3.7).
5. S-05: môi trường Default, không secret, usage credits tắt.
6. S-06: upload spec v1.0 và Rev 2.3; upload `FOUNDER_DECISIONS.md` (đã điền sẵn sáu năng lực `[APPROVED]`) cùng `CHARTER.md`. Thiếu `CHARTER.md` thì KIẾN TẠO không chạy, English Teacher vẫn chạy.
7. S-07: giao lệnh smoke test; HB-1..HB-5 đạt, riêng HB-2 phải đạt đủ a–d.
8. S-08: **điền N** (AU-5), ký AU-1..AU-6, giao lệnh khởi chạy, tạo heartbeat duy nhất, đặt nhắc 14/12/2026 để xóa heartbeat.

Điểm còn UNKNOWN, mỗi điểm đã có phương án khi lỗi (mục 13.2): Projects (D-1), Playwright (D-2), PR chồng nhau (D-3), session đọc được usage (D-4), giới hạn task đồng thời (D-5), cron nhận ngày/tháng (D-6); memory claude.ai vào cloud session chỉ ảnh hưởng thí nghiệm chính thức sau này. Mô tả từng năng lực và các mục B–F của `FOUNDER_DECISIONS.md` là việc của Founder, không phải UNKNOWN của hệ thống. **Blocker còn lại:** HB-2 chưa PASS, và điều kiện P0 (gói GitHub) chưa biết.

---

## Nguồn

Tài liệu chính thức, đọc ngày 03/12/2026:
- Claude Code – Use Claude Code in the cloud: https://code.claude.com/docs/en/claude-code-on-the-web
- Claude Code – Automate work with scheduled tasks: https://code.claude.com/docs/en/routines
- Claude Code – Configure cloud environments: https://code.claude.com/docs/en/cloud-environments
- Claude Code – Projects: https://code.claude.com/docs/en/claude-projects
- Claude Help Center – Usage and length limits: https://support.claude.com/en/articles/11647753
- Tin tức về giờ cao điểm (không phải tài liệu chính thức): https://www.techradar.com/ai-platforms-assistants/claude/claude-is-limiting-usage-more-aggressively-during-peak-hours-heres-what-changed

Kiểm tra trực tiếp trong phiên ngày 03/12/2026:
- Lệnh runtime và mạng (mục 2.1).
- `list_repos`, danh sách connector, danh sách scheduled task, tìm artifact "BANYA" và "KIẾN TẠO".

Đọc lại ngày 05/12/2026 để viết v1.1: Rev 2.3 (định nghĩa cổng G0–G4, mục Open Decisions).
Đọc ngày 06/12/2026 cho v1.2.1: tài liệu Claude Code cloud (https://code.claude.com/docs/en/claude-code-on-the-web) và scheduled task (mục Repositories and branch permissions: quy tắc bypass được thì không chặn session; commit, PR mang tên CEO); tài liệu GitHub về rulesets (https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets): Restrict updates, bypass, và việc ruleset ở repo private cần gói trả phí; trang app Claude trên GitHub (không liệt kê quyền).
Đọc lại ngày 06/12/2026 để viết v1.2: tài liệu scheduled task (https://code.claude.com/docs/en/routines): không có ngày hết hạn cho task lặp lại; task chạy một lần tự tắt; công tắc bật/tắt và Delete; cron tùy chỉnh dùng 5 trường; hết hạn mức mà không có usage credits thì run bị từ chối đến khi cửa sổ reset.

Baseline dự án:
- AI Project Factory Revision 2.3.
- English Teacher MVP Repository Spec v1.0 (01/12/2026).
