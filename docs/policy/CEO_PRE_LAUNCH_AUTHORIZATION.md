# CEO PRE-LAUNCH AUTHORIZATION

**AI Project Factory · English Teacher + KIẾN TẠO · Cửa sổ 06–13/12/2026 · v1.2.1 (bản cuối) · lập 06/12/2026**
Căn cứ: Readiness Report v1.2.1. Baseline Revision 2.3 không đổi, ngoại trừ CR-01..CR-03 dưới đây.

## A. Cài đặt và kiểm tra (S-01..S-07) – khoảng 2–2,5 giờ, không phải quyết định

| ID | Việc | Thời gian |
|---|---|---|
| S-01 | Xác nhận gói có cloud session; ghi **% hạn mức tuần đã dùng và ngày reset** (claude.ai/code, settings/usage) | 5' |
| S-02 | Tạo 3 repo private có README: `ai-factory`, `english-teacher`, `kien-tao` | 15' |
| S-03 | Cài Claude GitHub App, chỉ chọn đúng 3 repo. **Chỉ dùng GitHub App, không dùng `/web-setup`**; không gửi token nào qua chat | 10' |
| S-04 | Ruleset `no-merge-window` cả 3 repo: nhánh mặc định (và `integration` ở english-teacher), **Restrict updates + Restrict deletions + Block force pushes**, **bypass trống**, Enforcement Active. Tắt "Allow auto-merge". Tạo nhánh `integration` (english-teacher) và `state` (ai-factory). **Nếu GitHub đòi nâng gói mới cho tạo ruleset ở repo private: dừng, chưa thể khởi chạy autonomous (báo cáo 3.7, P0)** | 20' |
| S-05 | Môi trường Default; không secret; **usage credits TẮT** | 10' |
| S-06 | Đưa tài liệu vào repo: spec v1.0 → `english-teacher/docs/source/`; Rev 2.3 → chỉ `ai-factory`; **`CHARTER.md` và `FOUNDER_DECISIONS.md` → `kien-tao/docs/source/`**. `FOUNDER_DECISIONS.md` là tệp đi kèm, **đã điền sẵn sáu năng lực cốt lõi nguyên văn, gắn `[APPROVED]`**; mô tả từng năng lực và mục B–F để trống cho đến khi Founder quyết (`[APPROVED]` hoặc `[PENDING]`); Claude không điền hộ. Thiếu Charter thì KIẾN TẠO không chạy, English Teacher vẫn chạy | 15' + chuẩn bị Charter |
| S-07 | Smoke test 30' (báo cáo 13.2). **Hard blocker – phải đạt trước khi ký:** HB-1 clone 3 repo, push nhánh, mở PR · **HB-2 (đủ a–d): a) push vào nhánh mặc định và `integration` bị từ chối; b) merge PR thử bị từ chối; c) session không tạo được hay sửa được ruleset; d) anh/chị tắt ruleset, merge được PR thử, bật lại Active** · HB-3 usage credits tắt, không secret (anh/chị xác nhận) · HB-4 heartbeat thử tạo, chạy, rồi xóa/tắt được · HB-5 `npm install` (chỉ cần cho English Teacher). **Có thể trì hoãn – lỗi không chặn ký:** D-1 Projects · D-2 Playwright · D-3 PR xếp chồng · D-4 đọc được usage · D-5 giới hạn task đồng thời · D-6 cron nhận ngày/tháng. Lỗi nhóm D chỉ làm đúng task liên quan thành BLOCKED. HB-5 hỏng: English Teacher chỉ L0/L1, KIẾN TẠO vẫn chạy | 30' |

## B. Phê duyệt (một lần, sáu điều khoản)

| | Điều khoản |
|---|---|
| **AU-1** CR-01 | Tự vận hành và song song trong 06–13/12 ở cấp L2: tối đa 2 Builder + 1 Verifier cùng lúc |
| **AU-2** CR-02 | Claude chỉ tạo branch, commit, push, PR và chờ Verifier PASS. **Không merge vào bất kỳ nhánh nào.** PR chồng nhau; chỉ CEO merge khi về. **Việc không merge được bảo đảm bằng ruleset GitHub (HB-2), không bằng lời dặn trong prompt.** Mọi PR nhắm `integration`/`main`, không nhắm nhánh `claude/*`. Mỗi PR ghi **parent PR và base SHA**; PR cha bị bác, đóng hoặc đổi sau Verifier PASS thì task con **dừng** và chờ đánh giá lại, không xây tiếp (báo cáo 3.6). Auto-merge chưa bật (điều kiện: báo cáo 9.3) |
| **AU-3** CR-03 | KIẾN TẠO chạy song song ở mức discovery, PRD, UX, chuẩn bị prototype. Chỉ tài liệu nháp, không code, **không phải Pilot 2**. Chỉ chạy khi Charter có trong repo; PRD, UX, prototype chỉ cho mục `[APPROVED]` |
| **AU-4** Cổng | Duyệt trước **có điều kiện**: **G0** – spec v1.0 là baseline xây dựng nếu registry của S0 khớp nguyên văn spec và không có Blocker mới. **G1** – khung kiến trúc (React + Vite + TypeScript, nội dung JSON, local-first IndexedDB, Vitest/Playwright/axe, không hosting, chi phí 0, license MIT/Apache/BSD/ISC) nếu ADR của TU-01 nằm trong khung. **G2** – schema đúng 7 thực thể của spec, nếu Verifier PASS. Lệch điều kiện → task đó BLOCKED chờ CEO. **G3, G4 vẫn là của CEO** |
| **AU-5** Quota | **N = ____ session làm việc/ngày** (giờ VN) do anh/chị điền. N là **bộ đếm số session, không phải phép đo token**; Claude không tự đặt hay đổi N; N trống hoặc 0 = không khởi chạy. Hạn mức 5 giờ và tuần **dùng chung** với RUVENIX và ARF, không chia riêng được: chọn N sau khi trừ phần RUVENIX/ARF cần trong tuần; so % hạn mức trước và sau S-07 để ước lượng thô (báo cáo 9.4). Heartbeat (tối đa 6 lượt/ngày) không tính vào N nhưng cũng tiêu hạn mức. Credits tắt. Chạm hạn mức cứng → dừng; lần hai hoặc hạn mức tuần → đóng băng đến khi anh/chị về |
| **AU-6** Xác nhận | **(a)** Phương án B: operational pilot, không E1–E7, không tuyên bố Factory Acceptance. **(b)** Mặc định thay quyết định: B1 không làm short-written, B2 đúng 7 thực thể, B3 slot audio rỗng, B4 axe tự động không tuyên bố WCAG, B6 i18n chuỗi tạm. **(c)** Đúng **một** heartbeat 4 giờ/lần, lịch giới hạn 06–13/12; **nền tảng không có ngày hết hạn cho task lặp lại**, nên anh/chị chịu trách nhiệm xóa hoặc tắt heartbeat **không muộn hơn 14/12/2026**; không chạy trùng; tối đa 2 lần khởi động lại mỗi task; ghi log; Claude không tạo hay sửa scheduled task nào khác (báo cáo 9.4, H-01..H-12) |

**Không bao giờ ủy quyền cho AI:** merge vào `main` hoặc bất kỳ PR nào trong cửa sổ này · deploy · nội dung giáo dục · Charter, sáu năng lực và triết lý KIẾN TẠO · secrets · usage credits · G3, G4 và nghiệm thu.

## C. S-08 – Ký và khởi chạy (chỉ sau khi HB-1..HB-5 của S-07 đạt; HB-2 phải đạt đủ a–d)

> Tôi phê duyệt AU-1..AU-6 với **N = ____ session/ngày**. Ngoại lệ (nếu có): ______________________
> Họ tên: __________ · Ngày giờ: __________

Cách ký: trả lời trong chat "AUTHORIZE v1.2.1 – N = ___", kèm ngoại lệ nếu có. Sau đó: giao lệnh khởi chạy, tạo heartbeat duy nhất, **đặt nhắc 14/12/2026 để xóa heartbeat**. Claude chép phê duyệt vào `ai-factory/state/DECISION_LOG.md` khi repo có sẵn.

**Nếu gạch một điều khoản:** AU-1 → chỉ L0/L1 · AU-2, AU-5, AU-6 → không khởi chạy · AU-3 → KIẾN TẠO không chạy · AU-4 → các TU sau cổng đó BLOCKED.

## D. Khi về

**Xóa hoặc tắt heartbeat, hạn 14/12/2026.** Coi là đã tắt khi đủ ba: (a) trang scheduled tasks không còn heartbeat hoặc nó ở trạng thái tắt; (b) anh/chị nhắn "HEARTBEAT OFF" (Claude ghi `state/HEARTBEAT_OFF`); (c) `HEARTBEAT_LOG.csv` không có lượt mới sau đó. Quá hạn chưa xác nhận → dòng đầu HANDOVER cảnh báo. Rồi: đọc `HANDOVER_REPORT`; **merge các PR theo thứ tự trong HANDOVER (kiểm parent PR): Settings → Rules → `no-merge-window` → Enforcement = Disabled → merge → đặt lại Active trước lần chạy sau**; xem Decision Packet, quyết định auto-merge và thí nghiệm chính thức bằng CR mới.
