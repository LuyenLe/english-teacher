# Audit sản phẩm trước khi tái cấu trúc (24/12/2026)

Phạm vi: chạy ứng dụng thật với dữ liệu mẫu và bản xem thử nội bộ có 13 bài nháp, trên khung 1280×860 và 390×844. Mỗi lỗi ghi trạng thái sau khi sửa. Cách kiểm chứng nằm ở `docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`.

## Chặn (Blocker): không học được

| Lỗi | Trạng thái |
|---|---|
| Một bài là 32 khối chung chung bấm "khối tiếp theo", không có giai đoạn dạy, làm cùng, tự làm, ôn | Đã sửa |
| Bài tập mở ra một trang riêng, làm xong không có đường quay lại bài | Đã sửa: bài tập nằm ngay trong bài học |
| 26 hoạt động viết bị bỏ mất khi nhập bài nháp | Đã sửa: cả 26 hoạt động viết có mặt, có dòng kẻ để viết |
| Không có âm thanh nên 109 bài nghe không làm được | Sửa một phần: có giọng máy nháp cho lời dẫn, từ, tên chữ, câu và đoạn; âm nào chưa có tệp đạt kiểm tra thì hiện lời để người lớn đọc |
| Hướng dẫn chỉ có chữ, trẻ chưa biết đọc không làm theo được (C1) | Đã sửa ở mức nháp: mọi bước có lời dẫn được đọc và nghĩa tiếng Việt cho người lớn |

## Nghiêm trọng (Critical): dạy sai hoặc đo sai

| Lỗi | Trạng thái |
|---|---|
| Nghe viết và ghép từ in sẵn đáp án (C3, c3) | Đã sửa; bộ kiểm tra nội dung và bài đi thử tự động đều chặn lỗi này |
| Ký hiệu phiên âm hiện cho trẻ (C2) | Đã sửa; có luật chặn |
| Bộ nhập làm mất giai đoạn, lời dẫn, gợi ý, phản hồi | Đã sửa: nhập đủ |
| Đoạn đọc bị in như tiêu đề câu hỏi | Đã sửa: màn đọc riêng, câu hỏi có đoạn đọc bên cạnh |
| Bài "hình hay chữ in" chỉ có chữ | Đã sửa: có hình thật |
| Phản hồi chỉ báo đúng hoặc sai | Đã sửa: chỉ ra âm, từ hoặc dấu cần xem lại; sau hai lần mới cho xem đáp án |

## Lớn (Major): trải nghiệm

| Lỗi | Trạng thái |
|---|---|
| Trang chủ là 8 ô giống nhau, không biết mình đang ở đâu, không có bài tiếp theo | Đã sửa |
| Trang chặng không nói mục tiêu, thứ tự, điều kiện hoàn thành | Đã sửa |
| Trên điện thoại, phần đầu trang chiếm khoảng 290 px | Đã sửa; trong bài học chỉ còn một thanh tiến trình |
| Lộ chữ nội bộ như "PROPOSAL, not decided" và nhãn trạng thái kỹ thuật | Đã sửa |

## Nhỏ (Minor)

| Lỗi | Trạng thái |
|---|---|
| Không có biểu tượng trang | Đã sửa |
| Trang "không tìm thấy bài tập" thiếu tiêu đề chính | Đã sửa |
