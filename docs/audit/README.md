# Audit chương trình, 26/12/2026

Trạng thái: **ĐỀ XUẤT, CHỜ CEO DUYỆT.** Chưa có nội dung bài, thứ tự âm hay mã ứng dụng nào bị đổi.

| Tệp | Nội dung |
|---|---|
| [LESSON_AUDIT.md](LESSON_AUDIT.md) | Kết luận cho từng bài trong 95 bài: giữ, sửa, dời, bỏ bài riêng; 8 bài cần thêm |
| [measurements.json](measurements.json) | Số đo của 23 bài đã soạn |

Chạy lại: `npm run draft:build`, `python3 tools/audit/measure.py --json docs/audit/measurements.json`, `python3 tools/audit/lesson_verdicts.py`.

## Cách đo

- “Tự tạo ra” gồm xếp chữ, đánh vần, viết và xếp câu. Còn lại là “chọn hoặc chạm”.
- “Từ chưa gặp” nghĩa là từ chưa từng xuất hiện ở bất kỳ chỗ nào trước đó, kể cả làm đáp án nhiễu.
- “Trọng tâm câu hỏi” đếm âm nằm trong từ hoặc chữ mà câu hỏi hỏi tới. Âm có mặt trong bài đọc hay thẻ từ không được đếm.
- Xác suất đoán đúng là trung bình 1 chia số lựa chọn; câu tự tạo tính bằng 0.
