# DR-005. App học trọn khóa, 26/12/2026

**Trạng thái:** bản học thử (NHÁP). Nội dung do AI soạn, giọng do máy tạo, chưa có chuyên gia hay người bản ngữ duyệt. Chưa phát hành chính thức.

## CEO yêu cầu
- Cuối mỗi bài có một phim ngắn ôn lại điều vừa học.
- App luôn đọc mẫu, làm mẫu trước, rồi mới mời trẻ làm.
- App sống động cả hình lẫn tiếng.
- Học xong khóa, trẻ biết đọc, biết viết như trẻ lớp 3 bản ngữ.
- Cách làm ở các khâu giữa: nhóm làm tự quyết.

## Quyết định
| Việc | Chọn | Vì sao |
|---|---|---|
| Nơi đặt | App mới ở `apps/learn`, không sửa `apps/web` | Tiến độ và dữ liệu cũ giữ nguyên |
| Chương trình | 96 bài theo `docs/audit/CODE_MAP.md`, vẫn là bản tạm | Chưa đổi thứ tự âm đã khóa. Bài tập viết (S00) xen giữa các bài âm đầu |
| Nhịp dạy | Xem mẫu, Làm cùng, Con làm; nút Xem mẫu luôn có | Yêu cầu của CEO |
| Buổi học | Mỗi bài 2 đến 4 phần, tối đa 2 âm mới mỗi phần | DR-004 |
| Kiểm tra | Từ thật chưa gặp và từ không nghĩa, ghi riêng | Đo khả năng tự ghép âm, không đo trí nhớ |
| Truyện | App đọc mẫu, sau đó che tranh cho trẻ tự đọc | Tranh không thành gợi ý |
| Phim | 96 phim: phần đầu nhắc âm và từ của bài theo nhạc, phần sau là tình huống | Yêu cầu của CEO |
| Ôn tập | Sau 1, 3, 7, 16, 35 ngày | DR-004, là giả định có thể chỉnh |
| Phần thưởng | Nhãn dán, tủ sách, rạp phim. Không trừ điểm, không xếp hạng, không chuỗi ngày | DR-004 |
| Chấm nói | Tùy chọn, bố mẹ bật. Chỉ chấm từ và câu; máy nghe chưa rõ thì mời đọc lại, không ghi là sai | Máy dễ nghe nhầm giọng trẻ em; âm lẻ máy không chấm được |
| Bố mẹ xác nhận | Đúng, Chưa chắc, Chưa được. Không bắt buộc | DR-004 |

## Nguồn dùng lại
| Thứ | Nguồn | Giấy phép |
|---|---|---|
| Hình | Fluent Emoji, Microsoft | MIT |
| Nhân vật, cảnh nền, nhạc, tiếng động | Tự vẽ và tự tạo bằng mã | Của dự án |
| Giọng Anh nháp | Kokoro-82M | Apache 2.0 |
| Giọng Việt nháp | Piper, dữ liệu vais1000 | CC BY 4.0, phải ghi nguồn |
| Từ điển phát âm | CMUdict | BSD |
| Chữ | Andika, Baloo 2 | OFL |

## Chưa làm được, chưa chứng minh
- Chưa có trẻ nào học thử. Chưa thể nói trẻ học xong đạt mức lớp 3 bản ngữ.
- Giọng máy chưa đạt chuẩn chính thức theo DR-002. Cần bản thu của người bản ngữ và chuyên gia ngữ âm.
- Từ L02-03 trở đi, mã âm vẫn chờ chuyên gia duyệt (PROPOSAL-003).
