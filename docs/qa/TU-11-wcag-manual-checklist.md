# TU-11: WCAG 2.1 AA, kiểm tự động (axe) và kiểm tay

Phạm vi: chỉ fixture "NOT EDUCATIONAL CONTENT". Đây KHÔNG phải tuyên bố tuân thủ WCAG 2.1 AA. Chỉ ghi những gì công cụ và kiểm tay dưới đây đã cho thấy; mọi thứ khác là OPEN.

## 1. Tự động
- Công cụ: axe-core 4.14.1, `runOnly` tags `wcag2a, wcag2aa, wcag21a, wcag21aa`, bật `color-contrast`, Chrome hệ thống, giao diện tiếng Việt, 21 route (`tests/e2e/tu11.spec.ts`).
- Kết quả: 0 vi phạm trên 21 route (`docs/evidence/TU-11-axe-wcag21aa.json`).
- `incomplete` (axe không kết luận được) ở `#/exercise/ex-synth-ordering`: `color-contrast` (4 nút) và `label-content-name-mismatch` (6 nút). Đã kiểm tay ở mục 2 (dòng M-9, M-10).
- Phát hiện và đã sửa trong TU-11: lưới thẻ `minmax(16rem,1fr)` gây cuộn ngang ở 320px khi chữ gốc 200% (SC 1.4.10 Reflow); đổi thành `minmax(min(16rem,100%),1fr)`. Có kiểm e2e giữ lại.

## 2. Kiểm tay (Builder, bằng Chrome điều khiển bằng script và đọc mã; KHÔNG dùng screen reader)
| # | SC liên quan | Kiểm | Kết quả |
|---|---|---|---|
| M-1 | 3.1.1 | `<html lang>` là `vi` khi mở lần đầu, đổi theo công tắc ngôn ngữ | Đạt (test e2e + vitest) |
| M-2 | 3.1.2 | Nội dung học (tiêu đề stage/lesson, mục tiêu, thân khối, đề bài, lựa chọn, phản hồi) có `lang="en"` | Đạt cho các phần tử đã gắn; mục ordering/matching đã gắn; chưa rà mọi nội dung thật (chưa có) |
| M-3 | 2.1.1, 2.4.7 | Nút xuất tiến độ focus bằng bàn phím có viền focus hiện (`outline` khác none) và Enter tải tệp | Đạt (e2e) |
| M-4 | 1.4.10 | 320px rộng, chữ gốc 200%, 21 route: không cuộn ngang | Đạt sau sửa (e2e) |
| M-5 | 1.4.1 | Trạng thái đúng/sai và status luôn có chữ, không chỉ màu | Đạt theo đọc mã và test hiện có (TU-05, TU-07) |
| M-6 | 4.1.3 | Kết quả xuất ("Đã tạo tệp xuất.") nằm trong vùng `aria-live=polite` với `role=status`; lỗi dùng `role=alert` | Đạt theo đọc mã và test vitest; chưa nghe bằng screen reader |
| M-7 | 3.3.2, 1.3.1 | Nút xuất có tên hiển thị, mô tả bằng `aria-describedby`; tiêu đề h2 | Đạt theo đọc mã |
| M-8 | 2.5.8 (WCAG 2.2, chỉ tham khảo) | Nút cao tối thiểu 2.5rem | Không thuộc 2.1; không dùng làm căn cứ |
| M-9 | 1.4.3 (axe incomplete) | Nút mũi tên ordering: chữ đen trên nền `rgb(239,239,239)` (đọc bằng getComputedStyle); nút vô hiệu hóa được miễn | Đạt (tương phản cao; ký hiệu mũi tên không phải chữ nên axe không tính) |
| M-10 | 2.5.3 | Nút mũi tên: nhãn hiển thị là ký hiệu ↑/↓, tên truy cập "Chuyển lên/xuống: ..." | Không có chữ hiển thị để so; coi là không áp dụng, ghi để PO/Verifier xem lại |

## 3. OPEN (chưa kiểm, không được coi là đạt)
- Screen reader thật (NVDA/VoiceOver/TalkBack): chưa chạy.
- Thiết bị thật và trình duyệt khác Chrome: chưa chạy.
- Thứ tự focus, chuyển focus sau điều hướng route trên mọi tình huống: chỉ kiểm một phần (TU-07).
- Văn bản thay thế ảnh thật, phụ đề/transcript cho audio thật: chưa có nội dung thật (G-01 BLOCKED).
- Nhãn tiếng Việt chưa được biên tập viên duyệt.
- Mọi SC của WCAG 2.1 AA không nằm trong luật axe đã chạy và bảng trên: chưa kiểm.
