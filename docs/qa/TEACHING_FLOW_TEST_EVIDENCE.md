# Bằng chứng kiểm tra luồng học mới

Ngày 24/12/2026. Môi trường: Chromium không giao diện, máy chủ nội bộ 127.0.0.1. **Chưa thử với trẻ, chưa thử trên điện thoại thật, chưa có người nghe âm thanh.**

## Cập nhật 26/12/2026: bảng chữ cái trước và đường đi tới đọc từ lạ (DR-003)

Các bảng phía dưới là kết quả của bản 19 bài. Bản 23 bài (528 bài tập) đã chạy lại như sau.

| Kiểm tra | Kết quả |
|---|---|
| `validate.py` | 0 lỗi, 0 cảnh báo |
| Kiểm thử đơn vị và giao diện | 225 đạt |
| Kiểm thử trình duyệt (e2e) | 27 đạt |
| Trẻ mới đi hết 23 bài (`journey.mjs`) | 0 lỗi |
| Làm đủ từng bài (`walk.mjs`), 390×844 hoặc 390×664 | 23 bài, 0 lỗi sau khi sửa |
| Sai hai lần trước mỗi bài | l00-11, l00-14 ở 320×568; l01-01, l02-02 ở 390×844; l01-02, l02-01 ở 820×1180: 0 lỗi |
| Máy tính 1280×860 | l00-13, l01-05: 0 lỗi |
| Màn ngang 844×390 | l01-03: 0 lỗi |
| “Ôn nhanh hôm nay” | nằm trong mọi lượt `walk.mjs`: 5 câu, xong thì báo xong |
| Yêu cầu ra ngoài mạng | 0 |

Lỗi tìm thấy và đã sửa: trên điện thoại cao 800 đến 960 px, thanh nút che 48 đến 62 px phần viết chữ ở L00-03 và L00-06.

Chưa chạy lại trên bản 23 bài: ma trận đầy đủ 23 bài ở mọi cỡ màn hình, câu trả lời sai ở mọi bài.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| Kiểm tra kiểu (`tsc`) | 0 lỗi |
| Test đơn vị và giao diện (`npm test`) | 199 đạt |
| Test trình duyệt của ứng dụng chính thức (`npm run test:e2e`) | 27 đạt |
| Bộ kiểm tra nội dung (`validate.py`) | 0 lỗi, 0 cảnh báo trên 19 bài, 414 bài tập |
| Nhập bản nháp | 0 lỗi, 19 bài, 37 hoạt động viết |
| Bản chính thức có chứa nội dung nháp không | Không (đã tìm trong tệp dựng) |
| Giấy phép thư viện | Đạt |

## Đi hết các bài như người học

`tools/draft-import/walk.mjs` mở từng bài, làm mọi bài tập bằng nút trên màn hình, vẽ lên mọi khung viết và bấm hoàn thành.

| Lượt | Bài | Bước | Trả lời | Viết | Lỗi |
|---|---|---|---|---|---|
| Điện thoại 390×844, sai hai lần trước mỗi bài | 19 | 582 | 401 | 37 | 0 |
| Điện thoại nhỏ nhất 320×568 (bằng phóng to 400% trên máy tính), sai hai lần trước mỗi bài | 19 | 582 | 401 | 37 | 0 |
| iPhone có thanh trình duyệt 390×664, sai hai lần trước mỗi bài (thêm phép đo khung viết không bị che) | 19 | 582 | 401 | 37 | 1, đã sửa và đi lại |
| Máy tính 1280×860, trả lời đúng: 6 bài mới và L00-04, L01-01, L01-07 | 9 | 237 | 171 | 16 | 0 |

Cỡ màn hình khác, sau lần sửa bố cục cuối, đều 0 lỗi (Chromium giả lập, không phải máy thật):

- máy tính bảng dựng đứng 820×1180: L00-05, L00-08, L01-01, L01-06; sai hai lần trước mỗi bài: L00-10, L02-02;
- điện thoại xoay ngang 844×390, sai hai lần: L00-08, L01-01, L01-07; và 667×375: L02-01;
- máy tính bảng lớn 1024×1366: L02-01;
- màn hình lớn 1920×1080: L01-08.

Sau khi đổi cách đặt cỡ chữ cho máy tính bảng, đi lại ở 820×1180: L00-01, L00-05, L00-08, L01-01, L01-06, L01-07: 0 lỗi.

Lộ trình liền mạch: `tools/draft-import/journey.mjs` đi 19 bài trong một trình duyệt, có nghỉ và tải lại: 0 lỗi. Lượt này bấm "Bỏ qua" để kiểm tra đường đi và tiến độ, không kiểm tra câu trả lời.

Cảm ứng nhiều điểm (giả lập): tì tay khi viết không tạo nét thừa; thả ô chữ ra ngoài không để lại ô dính.

10 bài còn lại đã đi hết trên máy tính ở mốc trước, khi phần ôn bài chưa được đưa lên đầu mọi bài. Trong đó L01-02, L01-06, L02-01, L02-02 đã đi lại sau thay đổi: 0 lỗi.

Ở mỗi bước, công cụ báo lỗi khi:

- từ cần nghe viết hiện ra trước khi trả lời;
- có ký hiệu phiên âm trên màn hình;
- bài nghe không có tệp âm và cũng không có lời cho người lớn;
- ứng dụng từ chối đáp án của chính nó, không giúp sau lần sai đầu, hoặc không cho xem đáp án sau lần sai thứ hai;
- thiếu dải "NHÁP – CHƯA DUYỆT", hoặc có chữ nói rằng nội dung đã duyệt;
- trang tràn ngang, nút quá nhỏ, lỗi trợ năng (axe), lỗi trang, hoặc có yêu cầu ra ngoài mạng.

## Mạng chậm và mất mạng (giả lập, không phải máy thật)

- Máy chậm 4 lần, mạng 1,6 Mbit/s, trễ 150 ms, tệp có nén: trang chủ của bản xem thử dùng được sau 2,0 đến 2,3 giây (3 lần đo). Mức đã duyệt là 3 giây. Nếu máy chủ không nén, thời gian là 8,7 giây, nên nơi đặt ứng dụng phải bật nén.
- Mọi bài nằm chung một tệp dữ liệu. Khi có nhiều bài hơn, cần tách theo chặng để giữ mức 3 giây.
- Mất mạng giữa bài: ứng dụng dừng từ đang phát, báo "Không phát được âm thanh", cho thử lại hoặc cho người lớn đọc. Đã thử trên cả hai kiểu bản xem thử.

## Lỗi công cụ này đã tìm ra và đã sửa

- Màn hình trắng khi sang từ thứ hai của bài nghe viết.
- Nút nghe không có tên cho trình đọc màn hình.
- Bài ghép đôi, đánh vần và tập nét bị vỡ bố cục do trùng tên kiểu.
- Bài chạm theo thứ tự không xóa lựa chọn cũ sau khi sai.

Rà mã sau đó sửa thêm: bài bị bỏ qua nay được mời làm lại ở màn cuối; phần kiểm tra cuối bài không còn gợi ý; kéo thả tính theo quãng đường của ngón tay. Kéo thả đã thử bằng chuột và bằng cảm ứng giả lập.

## Ảnh màn hình

`docs/evidence/teaching-flow/`: trang chủ, Stage 00, Stage 01, bìa bài, học âm, ghép âm, làm cùng, đánh vần, đọc, viết; mỗi màn có bản máy tính và điện thoại. Chỉ có bản điện thoại: từ cùng vần, nhịp, trang người lớn, trang ôn lại, mất mạng.
