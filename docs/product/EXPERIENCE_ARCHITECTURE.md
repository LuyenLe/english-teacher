# Kiến trúc trải nghiệm học

Tài liệu này mô tả sản phẩm đang chạy trên nhánh làm việc. Nó không thay đổi thứ tự dạy âm, bản đồ chương trình hay quyết định đã khóa.

## Người dùng

Trẻ (hoặc người mới bắt đầu) chưa biết đọc, có người lớn Việt Nam ngồi cùng. Trẻ nghe và làm. Người lớn đọc phần tiếng Việt.

## Ba tầng

1. **Trang chủ** trả lời ba câu: con đang ở đâu, học gì tiếp, đã luyện được gì. Lộ trình 00–07 luôn hiện đủ. Bốn kỹ năng (đọc, đánh vần, viết, hiểu bài) hiện bằng số bài tập đã làm được, không phải điểm.
2. **Trang chặng**: học xong làm được gì, các bài theo thứ tự với chữ mới của từng bài, điều kiện hoàn thành, các bài chưa soạn. Mức đạt chưa chốt nên trang nói rõ là chưa đánh giá.
3. **Bài học** toàn màn hình, mỗi lúc một việc.

## Nhịp một bài học

| Giai đoạn | Trẻ làm gì | Mức hỗ trợ |
|---|---|---|
| Ôn bài cũ | nghe âm chọn chữ, đọc lại từ của bài trước | gợi ý sau lần sai đầu |
| Học mới | nhìn chữ, nghe âm, xem cách viết, xem ghép âm, tự trượt ghép | làm mẫu, chưa hỏi |
| Làm cùng | nghe rồi ghép chữ thành từ, nối, đếm âm | ô âm hiện sẵn, có gợi ý |
| Tự làm | nghe rồi đánh vần, viết câu, chọn từ hợp nghĩa | không có ô âm |
| Đọc | tự đọc trước, nghe sau, trả lời câu hỏi | chạm từ khó để xem từng âm |
| Viết | viết chữ, viết từ và câu nghe được, viết câu của mình | so với mẫu, tự đánh dấu cùng người lớn |
| Kiểm tra lại | trộn cái mới và cái cũ | không gợi ý |

Không phải bài nào cũng đủ bảy giai đoạn: Stage 00 chưa có phần đọc.

## Quy tắc dạy được giữ bằng máy

- Chỉ dùng chữ đã dạy và từ đặc biệt đã dạy trong mọi chữ trẻ phải đọc.
- Hình của một từ chỉ hiện sau khi trẻ đã đọc hoặc đánh vần từ đó, để trẻ không đoán theo hình.
- Từ cần nghe viết không xuất hiện trên màn hình trước khi trẻ làm.
- Sai lần một: chỉ ra chỗ cần nghe lại. Sai lần hai: cho xem đáp án và từng âm.
- Chữ viết tay không do máy chấm.
- Âm chưa có tệp thì không có nút nghe. Thay vào đó là lời để người lớn đọc, đóng sẵn vì có thể chứa đáp án.

## Hình thức

- Mô-típ là dòng kẻ tập viết: đường trên, đường giữa nét đứt, đường chân màu đỏ.
- Màu có nghĩa: nguyên âm đỏ cam, phụ âm xanh dương, hai chữ một âm xanh lá, từ đặc biệt có trái tim. Vàng chỉ dùng cho việc cần làm tiếp.
- Chữ cho trẻ đọc dùng bộ chữ riêng của dự án, trùng với nét chữ trẻ tập viết (a và g một tầng).

## Hai bản dựng

| | Bản chính thức | Bản xem thử nội bộ |
|---|---|---|
| Lệnh | `npm run build` | `npm run draft:build` |
| Nội dung | chỉ dữ liệu mẫu, sau này chỉ bài đã xuất bản | 13 bài nháp, có dải "NHÁP – CHƯA DUYỆT" ở mọi màn |
| Âm và hình | chỉ tệp đã duyệt | cả tệp nháp |
| Nơi lưu tiến độ | cơ sở dữ liệu chính | cơ sở dữ liệu riêng, không trộn |

Khác biệt nằm ở đúng một tệp: `apps/web/src/content/source.ts`.
