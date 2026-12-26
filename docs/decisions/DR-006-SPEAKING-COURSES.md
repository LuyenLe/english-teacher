# DR-006: Hai khóa nói tách riêng khỏi khóa đọc và viết

Trạng thái: NHÁP. Người soạn: AI. Chưa có giáo viên, chuyên gia hay người bản ngữ duyệt nội dung và giọng đọc.

## Yêu cầu của CEO (26/12/2026)

- "làm tiếp phiên bản cho học sinh tiểu học biết cách nói, ghép câu từ đơn giản tới phức tạp, tiêu chí vẫn là thu hút người học, dễ hiểu, nhớ sâu, có tương tác cao"
- "làm tiếp bản cho người lớn tập trung luyện 2 kỹ năng nghe và nói"

## Quyết định

1. Đây là hai sản phẩm riêng, nằm ở `apps/speak`. Thứ tự GPC, curriculum map và tiến độ của `apps/learn` không đổi.
2. Dùng chung phần vẽ nhân vật, chuyển động, âm thanh của `apps/learn`. Mỗi khóa lưu tiến độ dưới một khóa lưu trữ khác nhau, không đụng nhau.
3. Bản tiểu học "Đoàn Tàu Nói": 40 bài, 8 chặng, mỗi bài 3 phần ngắn.
   - Câu là một đoàn tàu, mỗi toa là một vai trong câu (ai, làm gì, cái gì, ở đâu, khi nào).
   - Con ghép câu nào thì câu đó được đọc lên và các nhân vật diễn đúng câu đó.
   - Mỗi bài có một phim ngắn. Cuối bài con lồng tiếng cho một vai trong phim.
4. Bản người lớn "Nghe Nói Mỗi Ngày": 30 tình huống, 6 chặng, mỗi bài hai phần.
   - Nghe trước khi có chữ, rồi nghe từng câu, nghe ra từ, nghe lại không chữ.
   - Nói: nói đuổi, khuôn câu, đóng vai, trả lời câu hỏi mở về chính mình.
5. Mọi hoạt động giữ thứ tự: xem và nghe mẫu, làm cùng, rồi tự làm.
6. Máy nghe chỉ báo "nghe được mấy trên mấy từ". Không báo là nói sai, không chấm âm hay ngữ điệu. Không có micro thì người học nói to, nghe lại mẫu và tự nhận. Không hiển thị thanh nghe giả.
7. Lịch ôn từng câu 1, 3, 7, 16, 35 ngày là giả thuyết, chưa đo trên người học thật.

## Bằng chứng còn mỏng

- Tô màu vai trò trong câu (kiểu Colourful Semantics) dùng nhiều trong hỗ trợ ngôn ngữ cho trẻ. Bằng chứng cho trẻ học tiếng Anh như ngoại ngữ còn ít. Coi là hợp lý, chưa phải đã chứng minh.
- Nói đuổi (shadowing) có nghiên cứu ủng hộ cho kỹ năng nghe. Mức lợi cho phát âm khác nhau giữa các nghiên cứu.

## Việc cần người thật

- Giáo viên tiếng Anh tiểu học và người bản ngữ Mỹ đọc lại toàn bộ câu và lời dịch.
- Thử với trẻ 7 đến 10 tuổi và người lớn mới học, có theo dõi.
- Thu giọng người thật thay giọng máy trước khi phát hành chính thức.
