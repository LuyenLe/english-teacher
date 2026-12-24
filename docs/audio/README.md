# Thu âm chính thức: làm gì, theo thứ tự nào

Quyết định của CEO: `docs/decisions/DR-002-official-letter-sound-audio.md`.

## Các bước

| Bước | Ai làm | Tài liệu |
|---|---|---|
| 1. Luật sư xem các điều khoản quyền sử dụng | CEO giao | `RIGHTS_TERMS_DRAFT.md` |
| 2. Chọn chuyên gia phonics độc lập, nhờ xem kịch bản và độ dài âm | CEO giao | `EXPERT_REVIEW_GUIDE.md`, `RECORDING_SCRIPT_26_SOUNDS.md` |
| 3. Nghe thử người thu: mỗi âm t, b, i, e, r, sh ba lần | Chuyên gia nghe | Mục "Audition" trong kịch bản |
| 4. Ký hợp đồng | CEO | Bản đã được luật sư duyệt |
| 5. Thu trong một buổi, một phòng | Người thu, phòng thu | `RECORDING_SCRIPT_26_SOUNDS.md`, `recording_sheet_26_sounds.csv` |
| 6. Kiểm tra kỹ thuật, thu lại tệp hỏng | Claude chạy | `takes.py check` |
| 7. Duyệt từng âm | Chuyên gia | `expert_review_sheet.csv` |
| 8. Đưa âm đã đạt vào bản xem thử, vẫn là NHÁP | Claude chạy | `takes.py import` |
| 9. Phê duyệt cho ứng dụng chính thức | CEO hoặc người được giao | Chưa mở |

## Tiêu chí chọn người thu

- Người bản ngữ Mỹ, giọng General American.
- Đã dạy phonics cho trẻ nhỏ, và nói được âm thuần khi nghe thử.
- Giọng ấm, rõ, đều; không diễn.
- Đồng ý cả ba quyền: thương mại, chỉnh sửa, phân phối.
- Sẵn sàng thu đợt sau: tên chữ, từ, câu, lời dẫn (`later_lines.csv`).

## Tiêu chí chọn chuyên gia

- Có chuyên môn về Structured Literacy hoặc systematic phonics cho người mới học đọc.
- Không phải người thu và không làm cho phòng thu.

## Lệnh

```bash
python3 tools/recording/takes.py check THU_MUC_BAN_THU
```

```bash
python3 tools/recording/takes.py import THU_MUC_BAN_THU --review THU_MUC_BAN_THU/expert_review_sheet.csv --rights THU_MUC_BAN_THU/rights.json
```

Thư mục bản thu, hợp đồng và tên người phải để **ngoài repo này**, vì repo đang công khai.

Máy chỉ tìm lỗi kỹ thuật và dấu hiệu thêm nguyên âm. Máy không kết luận một âm là đúng; việc đó thuộc về chuyên gia.
