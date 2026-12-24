# Âm thanh nháp: có gì, thiếu gì, tin được đến đâu

Ngày 24/12/2026. **Chưa có người nào nghe các tệp này. Không tệp nào được duyệt. Không dùng cho trẻ.**

## Nguồn

Giọng máy Kokoro-82M v1.0 (giấy phép Apache-2.0), tạo ngoại tuyến, không tốn phí, không gửi dữ liệu ra ngoài. Công cụ: `tools/draft-audio/make_audio.py`. Mỗi tệp có nguồn, giấy phép, mã băm và kết quả kiểm tra trong `content-drafts/audio/index.json`.

## Kết quả

| Loại | Có tệp | Cần |
|---|---|---|
| Lời dẫn và phản hồi | 424 | 429 |
| Từ | 86 | 90 |
| Tên chữ cái | 24 | 26 |
| **Âm của chữ** | **18** | **26** |
| Câu | 15 | 15 |
| Đoạn đọc | 9 | 9 |
| **Tổng** | **576** | **595** |

Còn thiếu:

- Âm: i, e, u, m, n, f, h, ch.
- Tên chữ: O, Q.
- Từ: a, chip, dip, zip.
- 5 câu dẫn hoặc phản hồi (danh sách trong mục `failed` của `index.json`).

Chỗ nào thiếu, ứng dụng không hiện nút nghe mà hiện lời để người lớn đọc. Nếu một từ thiếu một âm, người lớn đọc cả chuỗi, không ghép nửa máy nửa người.

## Cách kiểm tra bằng máy

- Lời dẫn, câu, đoạn: một mô hình nhận dạng tiếng nói nghe lại; được phép lệch tối đa một từ mỗi mười từ. Tệp lệch hơn bị loại.
- Từ và tên chữ: thêm một mô hình nghe từng âm. Giữ khi cả hai khớp, hoặc một bên khớp hẳn và bên kia lệch một âm.
- Âm của chữ: cắt từ tiếng nói máy, mô hình âm nghe âm đứng một mình hoặc ghép vào một từ mẫu.

## Giới hạn

- Âm đơn là phần yếu nhất. Máy tạo giọng không được làm để nói âm rời; các âm s, r, l, v ngắn hơn cách giáo viên thường kéo dài. Tám âm không đạt kiểm tra nên bỏ, không dùng tạm.
- Mô hình nghe có thể nhầm cả hai chiều. Kết quả "đạt" không thay cho người nghe.

## Cách thay bằng giọng người

1. Thu 26 âm, tên tệp theo mẫu `aud-ph-s.wav`, `aud-ph-sh.wav`. Nội dung cần nói nằm ở `content-drafts/assets-manifest/audio.json`.
2. Chạy `python3 tools/draft-audio/import_sounds.py THƯ_MỤC --creator ... --source ... --license ...`
3. Chạy `npm run draft:content && npm run draft:build`.

Tệp thu vẫn là nháp cho đến khi có người duyệt.
