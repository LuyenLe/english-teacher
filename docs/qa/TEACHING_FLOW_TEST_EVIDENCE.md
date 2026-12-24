# Bằng chứng kiểm tra luồng học mới

Ngày 24/12/2026. Môi trường: Chromium không giao diện, máy chủ nội bộ 127.0.0.1. **Chưa thử với trẻ, chưa thử trên điện thoại thật, chưa có người nghe âm thanh.**

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| Kiểm tra kiểu (`tsc`) | 0 lỗi |
| Test đơn vị và giao diện (`npm test`) | 185 đạt |
| Test trình duyệt của ứng dụng chính thức (`npm run test:e2e`) | 27 đạt |
| Bộ kiểm tra nội dung (`validate.py`) | 0 lỗi, 0 cảnh báo trên 13 bài, 296 bài tập |
| Nhập bản nháp | 0 lỗi, 317 bài tập (câu hỏi đọc hiểu tách riêng), 26 hoạt động viết |
| Bản chính thức có chứa nội dung nháp không | Không (đã tìm trong tệp dựng) |
| Giấy phép thư viện | Đạt |

## Đi hết 13 bài như người học

`tools/draft-import/walk.mjs` mở từng bài, làm mọi bài tập bằng nút trên màn hình, vẽ lên mọi khung viết và bấm hoàn thành.

| Lượt | Bài | Bước | Trả lời | Viết | Lỗi |
|---|---|---|---|---|---|
| Máy tính 1280×860, trả lời đúng | 13 | 433 | 291 | 26 | 0 |
| Điện thoại 390×844, sai hai lần trước mỗi bài | 13 | 433 | 291 | 26 | 0 |

Ở mỗi bước, công cụ báo lỗi khi:

- từ cần nghe viết hiện ra trước khi trả lời;
- có ký hiệu phiên âm trên màn hình;
- bài nghe không có tệp âm và cũng không có lời cho người lớn;
- ứng dụng từ chối đáp án của chính nó, không giúp sau lần sai đầu, hoặc không cho xem đáp án sau lần sai thứ hai;
- thiếu dải "NHÁP – CHƯA DUYỆT", hoặc có chữ nói rằng nội dung đã duyệt;
- trang tràn ngang, nút quá nhỏ, lỗi trợ năng (axe), lỗi trang, hoặc có yêu cầu ra ngoài mạng.

## Lỗi công cụ này đã tìm ra và đã sửa

- Màn hình trắng khi sang từ thứ hai của bài nghe viết.
- Nút nghe không có tên cho trình đọc màn hình.
- Bài ghép đôi, đánh vần và tập nét bị vỡ bố cục do trùng tên kiểu.
- Bài chạm theo thứ tự không xóa lựa chọn cũ sau khi sai.

Rà mã sau đó sửa thêm: bài bị bỏ qua nay được mời làm lại ở màn cuối; phần kiểm tra cuối bài không còn gợi ý; kéo thả tính theo quãng đường của ngón tay. Kéo thả đã thử bằng chuột và bằng cảm ứng giả lập.

## Ảnh màn hình

`docs/evidence/teaching-flow/`: trang chủ, Stage 00, Stage 01, bìa bài, học âm, ghép âm, làm cùng, đánh vần, đọc, viết; mỗi màn có bản máy tính và điện thoại.
