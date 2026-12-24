# Hướng dẫn merge cho CEO và deployment (bản nháp)

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

Operational pilot – no Factory Acceptance claim. Gói này chỉ hướng dẫn; Builder KHÔNG merge, KHÔNG push `main`/`integration`, KHÔNG deploy.

## 1. Chuỗi PR và SHA đã quan sát (repo LuyenLe/english-teacher, ngày 2026-12-06)
Tất cả PR hiện nhắm base `integration` (base SHA lúc mở: `37eebe4`); quan hệ cha-con nằm ở lịch sử commit, không ở trường base của PR. Vì vậy mỗi PR trên GitHub hiển thị diff chứa cả commit của PR cha.

| Thứ tự | PR | Task | Head SHA | Cha (nhánh/commit) |
|---|---|---|---|---|
| 1 | #3 | S0 discovery | `38f4362` | `integration` @ `37eebe4` |
| 2 | #4 | TU-00 | `9fb3d51` | `integration` @ `37eebe4` (độc lập, chỉ docs) |
| 3 | #5 | TU-01 | `17167bf` | `9fb3d51` (#4) |
| 4 | #6 | TU-02 | `c221ba9` | `17167bf` (#5) |
| 5 | #7 | TU-03 | `b85ed69` | `c221ba9` (#6) |
| 6 | #8 | TU-04 | `1a67d07` | `b85ed69` (#7) - nhánh song song |
| 7 | #9 | TU-05 | `b8e5653` | `b85ed69` (#7) |
| 8 | #10 | TU-06 | `d705e5f` | `b8e5653` (#9) |
| 9 | #11 | TU-07 | `83f0ebb` | hợp nhất `d705e5f` (#10) và `1a67d07` (#8) qua `2500b88` |
| 10 | TU-08 (PR này) | Handover | head ghi trong PR | `83f0ebb` (#11) |

Các PR #1, #2 (smoke, `test/hb2d`) nằm ngoài chuỗi; không merge như một phần chuỗi này.
Khi merge, SHA có thể đã khác: kiểm lại bằng lệnh bên dưới trước mỗi bước.

## 2. Kiểm trước mỗi bước
```
gh api repos/LuyenLe/english-teacher/pulls/<N> --jq '{head:.head.sha, base:.base.ref, base_sha:.base.sha, state:.state}'
git merge-base --is-ancestor <sha_PR_cha> <head_PR>   # phải trả 0
git diff --stat origin/integration...<head_PR>
```
Điều kiện: head khớp bảng trên (hoặc có giải thích); PR cha đã nằm trong `integration` (hoặc cùng được merge); `verifier_pass_sha` của PR khớp head.

## 3. Cảnh báo cách merge
- Dùng merge commit (`--no-ff`) hoặc merge theo thứ tự để giữ nguyên SHA. Squash/rebase đổi SHA: các PR con sau đó sẽ mang commit "trùng" và có thể xung đột hoặc lặp diff. Nếu bắt buộc squash, phải kiểm lại từng PR con sau mỗi bước.
- Vì mọi PR base `integration` và chứa commit của cha, #11 mang trong lịch sử #4..#10 (không gồm #3, là nhánh riêng từ `integration`). Merge #11 trước các PR cha sẽ khiến các PR cha thành "đã chứa"; vẫn nên merge theo thứ tự bảng trên để lịch sử và việc duyệt từng TU rõ ràng.
- #8 (TU-04) và #9/#10 (TU-05/06) song song từ #7. Xung đột đã biết khi hợp nhất #8 với chuỗi TU-06 (đã giải trong #11, xem `../qa/merge-notes.md`):
  - `apps/web/src/App.tsx`: khối import (giữ cả hai nhóm).
  - `apps/web/src/styles.css`: hai nhóm quy tắc chèn cùng vị trí (giữ cả hai).
  - `docs/contract/gaps.md`: hai nhóm mục thêm cuối tệp (giữ cả hai, thêm dòng trống).
- Nếu merge #8 vào `integration` TRƯỚC #9/#10 rồi mới merge chuỗi #9/#10/#11, xung đột trên có thể xuất hiện lại ở #9 hoặc #10; cách giải: giữ cả hai phía, không đổi logic, theo `merge-notes.md`. Phương án an toàn: merge theo chuỗi đến #7, rồi #9, #10, rồi #8, rồi #11 (khi đó #11 chỉ còn phần hardening/test/docs), hoặc merge thẳng #11 sau #7.
- `integration` hiện chỉ có `README.md`; spec nằm ở `origin/main`, chưa có trên `integration` (xem TU-00).
- Không merge TU-08 trước khi #11 được merge; TU-08 chỉ thêm `docs/handover/*`.

## 4. Sau khi merge: kiểm tối thiểu
Chạy các lệnh ở `README.md` mục 2 trên `integration` mới: `npm ci`, `npm run typecheck`, `npm test` (kỳ vọng 133 test), `npm run build`, `npm run test:e2e` (kỳ vọng 20 test). Clean-room run (thư mục mới, chỉ theo README) vẫn là việc của Verifier.

## 5. Deployment
- Bàn giao hiện tại: **bản chạy local** (`npm run dev`) và **production build** (`npm run build` -> `dist/web`, tĩnh, chạy qua `npm run preview` hoặc máy chủ tĩnh cục bộ).
- **Deploy KHÔNG nằm trong gói này.** Hosting chưa chốt; quyết định ADR hiện tại là không hosting (Q-04). Deploy là gate riêng của CEO (G-12); cần ADR hosting và duyệt riêng. Builder không tạo tài khoản dịch vụ, không đăng ký, không đẩy bản build đi đâu.
- Nếu CEO duyệt deploy sau này: sử dụng đúng `dist/web` từ commit đã merge; không có biến môi trường/secret bắt buộc; nhớ nội dung hiện chỉ là fixture "NOT EDUCATIONAL CONTENT" (không nên công bố như sản phẩm học).
