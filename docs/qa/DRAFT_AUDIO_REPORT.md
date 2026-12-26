# Âm thanh nháp: có gì, thiếu gì, tin được đến đâu

Cập nhật 26/12/2026. **CEO đã nghe thử bản ngày 24/12 và thấy khá ổn. Các tệp thêm ngày 26/12 chưa ai nghe. Chưa chuyên gia nào kiểm tra, không tệp nào được duyệt, không dùng cho trẻ.**

## Nguồn

Giọng máy Kokoro-82M v1.0 (giấy phép Apache-2.0), tạo ngoại tuyến, không tốn phí, không gửi dữ liệu ra ngoài. Công cụ: `tools/draft-audio/make_audio.py`. Mỗi tệp có nguồn, giấy phép, mã băm và kết quả kiểm tra trong `content-drafts/audio/index.json`.

## Kết quả

| Loại | Có tệp | Cần |
|---|---|---|
| Lời dẫn và phản hồi | 651 | 658 |
| Từ | 176 | 181 |
| Vần (at, an, op ...) | 33 | 33 |
| Tên chữ cái | 26 | 26 |
| **Âm của chữ** | 26 | 26 |
| Câu | 18 | 18 |
| Đoạn đọc | 10 | 10 |
| **Tổng** | **940** | **952** |

Còn thiếu:

- Từ: a, banana, pencil, robot, umbrella.
- 7 câu dẫn hoặc phản hồi (danh sách trong mục `failed` của `index.json`).

## Cần nghe kỹ trước tiên (thêm ngày 26/12)

- Âm i, e, u: cắt phần nguyên âm từ một từ đọc rõ (bid, hed, hud) rồi kéo dài. Máy nhận âm không nhận ra nguyên âm ngắn đứng một mình, nên chỉ kiểm bằng cách đo giọng. **Độ tin thấp hơn các âm khác.**
- Âm ch: rất ngắn, kiểm khi ghép vào một vần. Âm h: máy nghe ra với độ chắc vừa phải (0,52).
- Vần máy nghe lệch một bậc hoặc hơn: ap, ich, ick, ig, im, ip, ish, ob, op, um, un, ut.
- Tên chữ O và Q: kiểm bằng cách đo giọng và bằng máy nhận lời.
- 10 từ qua lượt kiểm thứ hai, lỏng hơn: chip, cup, deck, dip, hip, mop, nip, rocket, tomato, zip.

Chỗ nào thiếu, ứng dụng không hiện nút nghe mà hiện lời để người lớn đọc. Nếu một từ thiếu một âm, người lớn đọc cả chuỗi, không ghép nửa máy nửa người.

## Cách kiểm tra bằng máy

- Lời dẫn, câu, đoạn: một mô hình nhận dạng tiếng nói nghe lại; được phép lệch tối đa một từ mỗi mười từ. Tệp lệch hơn bị loại.
- Từ và tên chữ: thêm một mô hình nghe từng âm. Giữ khi cả hai khớp, hoặc một bên khớp hẳn và bên kia lệch một âm.
- Âm của chữ: cắt từ tiếng nói máy, mô hình âm nghe âm đứng một mình hoặc ghép vào một từ mẫu.

## Giới hạn

- Âm đơn là phần yếu nhất. Máy tạo giọng không được làm để nói âm rời; các âm s, r, l, v ngắn hơn cách giáo viên thường kéo dài. Tám âm không đạt kiểm tra nên bỏ, không dùng tạm.
- Mô hình nghe có thể nhầm cả hai chiều. Kết quả "đạt" không thay cho người nghe.

## Thay bằng giọng người

CEO đã quyết định ngày 24/12/2026: âm thanh chính thức do người bản ngữ Mỹ thu, giọng máy chỉ dùng cho bản xem thử (`docs/decisions/DR-002-official-letter-sound-audio.md`). Bộ thu âm và các bước nằm ở `docs/audio/README.md`.
