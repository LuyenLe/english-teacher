# DR-002: Âm thanh chính thức cho 26 âm của chữ

Trạng thái: **CEO ĐÃ QUYẾT ĐỊNH**, 24/12/2026.

## Quyết định

1. Âm thanh chính thức cho 26 âm mục tiêu do người bản ngữ Mỹ (en-US) có kinh nghiệm dạy phonics cho trẻ nhỏ thu.
2. Không dùng giọng máy làm nguồn âm thanh chính thức.
3. Không tự lấy tệp của Cambridge, Oxford hay nguồn ngoài khi chưa có quyền sử dụng.
4. Chuẩn bị danh sách 26 âm, cách phát âm mong muốn và kịch bản thu.
5. Phân biệt âm của chữ với tên chữ cái.
6. Phụ âm phải là âm thuần, không thêm schwa.
7. Chuyên gia phonics độc lập kiểm tra trước khi đưa vào ứng dụng.
8. Xác nhận quyền sử dụng thương mại, quyền chỉnh sửa và quyền phân phối bản ghi.
9. Trong lúc chờ: bản xem thử tiếp tục dùng giọng máy; âm chưa có bản chính thức thì người lớn đọc. Các việc khác không dừng lại vì chờ âm thanh.

## Đã đưa vào hệ thống

| Quyết định | Nơi thực hiện |
|---|---|
| 1, 4, 5, 6 | `docs/audio/RECORDING_SCRIPT_26_SOUNDS.md`, `recording_sheet_26_sounds.csv` |
| 2 | `packages/content-schema`: tệp giọng máy mang trạng thái "approved" bị từ chối, với mọi loại âm thanh |
| 5 | `validate.py`: bài hỏi tên chữ phải phát tên chữ, bài hỏi âm phải phát âm |
| 6 | `tools/recording/takes.py check`: báo khi nghe thấy nguyên âm trong phụ âm vô thanh, hoặc phụ âm hữu thanh quá dài |
| 7 | `docs/audio/EXPERT_REVIEW_GUIDE.md`, `expert_review_sheet.csv`; công cụ nhập chỉ nhận âm chuyên gia đã cho đạt, và người duyệt không được là người thu |
| 8 | `docs/audio/RIGHTS_TERMS_DRAFT.md`; thiếu một trong ba quyền thì không nhập được tệp nào |
| 9 | Không đổi cách chạy của bản xem thử |

## Cách hiểu cần CEO biết

- **Điểm 2 được áp dụng cho mọi âm thanh chính thức**, không riêng 26 âm. Vì vậy tên chữ cái, từ, câu, bài đọc và lời dẫn (748 mục, khoảng 5.600 từ khi có 19 bài nháp) cũng cần người thu trước khi ra bản chính thức. Đề xuất: ghi phần này vào cùng hợp đồng như một đợt sau, cùng người thu, và chỉ thu khi nội dung các bài đã được duyệt để khỏi thu lại. Danh sách: `docs/audio/later_lines.csv`.
- **26 âm không phải 26 chữ cái.** c, k và ck dùng chung một âm. Chữ q chưa có trong các bài. sh và ch được thêm vào. x là hai âm /k/ và /s/ liền nhau.
- **Âm hữu thanh ngắn** (b, d, g, j, w, y) khó tách hoàn toàn khỏi nguyên âm. Chuẩn áp dụng: không nghe thành một nguyên âm và trẻ vẫn ghép đúng từ. Chuyên gia quyết định từng âm.

## Còn mở

- Ngân sách, người thu và chuyên gia: chưa chọn, chưa liên hệ ai, chưa có báo giá.
- Repo này đang công khai. Hợp đồng, tên người và bản thu gốc phải để ở nơi riêng tư. Bản ghi đã xử lý khi đưa vào repo thì ai cũng tải được, nên hoặc hợp đồng cho phép việc đó, hoặc để repo riêng tư, hoặc lưu âm thanh ở nơi khác.
