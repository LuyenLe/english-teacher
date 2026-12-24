# Checkpoint làm việc tự động – English Teacher

Hiệu lực: đến 07:00 ngày 25/12/2026 (giờ Việt Nam). Cập nhật mỗi giờ. Mục mới nhất nằm trên cùng.

## Mốc 2 – 21:55, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `e434038`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** toàn bộ luồng học cho 13 bài nháp; giọng máy nháp 575/594 tệp; trang chủ và trang chặng mới; bản xem thử đóng gói; tài liệu audit, kiến trúc trải nghiệm, trạng thái từng mục của bản rà soát.
- **Kết quả kiểm tra:** 183 test đạt; 27 test trình duyệt đạt; đi hết 13 bài trên máy tính và điện thoại: 0 lỗi (`docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`).
- **Việc tiếp theo:** đưa bản xem thử lên đường dẫn riêng tư; tự rà soát mã và nội dung lần cuối; sửa những gì tìm thấy.
- **Vướng mắc:** 19 âm chưa có tệp đạt kiểm tra, trong đó 8 âm đơn (i, e, u, m, n, f, h, ch). Cần giọng người.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 1 – 21:20, 24/12/2026 (giờ Việt Nam)

- **Commit khi ghi:** xem `git log` của nhánh `claude/practical-faraday-op76dj` tại thời điểm này.
- **Việc vừa xong:**
  - Đưa bài nháp ra khỏi `content/` sang `content-drafts/` (kiểm tra "chỉ dữ liệu giả trong content/" xanh trở lại).
  - Sửa 13 bài nháp ngay trong bộ sinh: bỏ ký hiệu phiên âm khỏi mọi chữ trẻ thấy, không in đáp án trước khi trẻ làm, mọi hướng dẫn có lời đọc và nghĩa tiếng Việt cho người lớn, sửa các lỗi trong REVIEW_13_LESSONS.
  - Bộ kiểm tra nội dung có thêm luật để các lỗi đó không quay lại.
  - Schema 1.1 (chỉ thêm trường tùy chọn), bộ chuyển đổi không còn bỏ mất giai đoạn, gợi ý, bài viết.
  - Giao diện mới: trang chủ, trang chặng, bài học toàn màn hình.
- **Kết quả kiểm tra:** bộ kiểm tra nội dung 0 lỗi; test nhập bản nháp 13/13 đạt; bộ test giao diện đang được cập nhật theo màn hình mới.
- **Việc tiếp theo:** âm thanh nháp, cập nhật test, đi hết 13 bài trên máy tính và điện thoại, bản xem thử.
- **Vướng mắc:** chưa có người nghe duyệt âm thanh; chưa có hình khẩu hình miệng.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Quyết định chờ CEO

1. Nguồn giọng đọc chính thức. Đề xuất: người bản ngữ thu 26 âm đơn trước, vì đây là phần máy làm kém nhất; giọng máy cho lời dẫn sau khi có người nghe duyệt.
2. Lời hướng dẫn nói bằng tiếng Anh (đang làm) hay tiếng Việt.
3. Người duyệt chuyên môn cho 13 bài nháp.
4. Cho phép bài tự viết (FR-04) trong ứng dụng chính thức, và mức đạt của các bảng tiêu chí.
5. Kiểu chữ viết tay (đang dùng chữ in đứng, a và g một tầng).
