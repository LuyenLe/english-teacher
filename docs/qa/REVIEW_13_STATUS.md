# Trạng thái từng mục của REVIEW_13_LESSONS (24/12/2026)

Người sửa: Claude. Mọi bài vẫn là **NHÁP**, chưa có chuyên gia duyệt. "Chặn bằng máy" nghĩa là `tools/content-authoring/validate.py`, test hoặc bài đi thử `tools/draft-import/walk.mjs` sẽ báo lỗi nếu lỗi quay lại.

| Mục | Kết quả | Chặn bằng máy |
|---|---|---|
| C1 hướng dẫn chỉ có chữ | Đã sửa: mỗi bước có lời đọc, tệp giọng máy nháp, nghĩa tiếng Việt | Có |
| C2 phiên âm hiện cho trẻ | Đã sửa | Có |
| C3 nghe viết in sẵn đáp án | Đã sửa | Có |
| C4 đáp án ở vị trí đầu | Đã sửa trong dữ liệu; màn hình còn trộn thứ tự | Có |
| c1 ngưỡng rubric không khớp | Đã sửa mẫu số; mức đạt vẫn là đề xuất | Có |
| c2 mục sắp xếp theo thứ tự ngược | Đã sửa; màn hình trộn và không bao giờ bày sẵn đáp án | Có |
| c3 "Build the word: sat" | Đã sửa: nghe rồi ghép | Có |
| c4 thiếu lời đọc tách âm | Đã sửa: phát từng âm rồi cả từ; âm chưa đạt kiểm tra thì người lớn đọc | Có |
| c5 phân biệt hoa thường | Đã sửa; câu thiếu chữ hoa được nhắc riêng | Có |
| c6 chưa dạy viết chữ hoa | Giảm nhẹ: bài viết câu có mẫu chữ hoa kèm nét viết. Bài L00-07 vẫn chưa soạn | Không |
| c7 cụm cuối "nd" trong "and" | Có ghi chú cho người dạy; thứ tự dạy giữ nguyên | Không |
| L00-01 chọn hình hay chữ in | Đã sửa: hình thật | Test |
| L00-01 vị trí lộ đáp án | Đã sửa: chạm thẳng vào từ trên dòng in | Test |
| L00-01 "Stop reading" | Đã sửa: nói rõ còn một dòng bên dưới | Không |
| L00-01 thiếu trang in | Đã sửa: dòng chữ hiện ngay trên khung viết | Không |
| L00-02 chữ cái và từ | Đã sửa: có từ chỉ gồm một chữ, như a và I | Không |
| L00-02 "Move to the next space" | Đã sửa: next word | Không |
| L00-02 "The mat sat." | Đã sửa: "The cat sat." | Không |
| L00-03 đếm sai bài nghe | Đã sửa | Không |
| L01-01 nối có bốn cách đúng | Đã sửa: từ bắt đầu bằng âm đó, một nghiệm | Có |
| L01-01 "Who sat?" lộ vì chữ hoa | Đã đổi thành chạm tên trong câu | Không |
| L01-02 "Dan did nap." | Đã sửa | Không |
| L01-02 kịch bản "a" | Đã ghi rõ âm yếu | Không |
| L01-03 "Tom's pets" | Đã sửa: "Tom and a dog" | Có |
| L01-05 mâu thuẫn "bus" và "log" | Đã sửa | Không |
| L01-06 Zed xuất hiện đột ngột | Đã sửa: Wes và Zed cùng vào từ đầu | Không |
| L01-07 rubric không thể đạt | Đã sửa | Có |
| L01-07 câu của riêng con | Đã sửa: ngân hàng 18 từ | Không |
| L01-07 "ten-sentence story" | Đã sửa | Không |
| L01-07 âm của s trong is, his | Đã sửa lời phản hồi | Không |
| L02-01 câu hỏi cuối mơ hồ | Đã sửa: "Where did Mom put the fish?" | Không |
| L02-01 gọi sh, ch là "letter" | Đã sửa: "letters" | Không |
| L02-01 "Chad did chat and chat." | Đã sửa: "Chad and Mom had a chat." | Không |
| L02-02 "Match the letter" | Đã sửa: "letters" | Không |

## Phát hiện thêm khi làm

- Trong đoạn đọc của ứng dụng cũ, tên bài trùng với câu duy nhất của bài L01-01 nên câu bị in hai lần. Đã sửa.
- Dòng thứ hai của câu mẫu bị canh giữa, trái với điều đang dạy (quay lại lề trái). Đã sửa.
