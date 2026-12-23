# Phương án import 13 bài nháp: chạy thử nội bộ, backup, rollback (23/12/2026)

**Trạng thái: CHƯA import vào ứng dụng.** Mọi bài vẫn là NHÁP. Mã ứng dụng (`apps/`, `packages/`) không đổi so với `integration` (`912e346`).

## Cách chạy thử (máy nội bộ)
```
npm ci
npx tsx tools/draft-import/build-bundle.ts
npx vite build --config tools/draft-import/vite.preview.config.ts
npx vite preview --config tools/draft-import/vite.preview.config.ts     # http://127.0.0.1:4188
node tools/draft-import/walk.mjs                                        # duyệt tự động, ở cửa sổ khác
```
`CHROME_PATH` trỏ tới Chrome/Chromium nếu không ở `/usr/bin/google-chrome`.

## Kết quả chạy thử 23/12
| Kiểm | Kết quả |
|---|---|
| Kiểm cấu trúc bằng bộ kiểm của ứng dụng | 0 lỗi (13 bài, 407 khối, 291 bài tập) |
| Test bộ chuyển (`tests/draft-import`) | 6/6 đạt: chỉ nhận nội dung nháp; đáp án của mọi bài tập được chấm đúng |
| Duyệt trên trình duyệt (390 px) | 13 bài, 407 khối, 291 bài tập; 0 lỗi; không tràn ngang; không gọi mạng ngoài |
| Nhãn NHÁP | Dải cảnh báo ở mọi màn hình; tên mọi bài và chặng có `[NHÁP]`; `status: draft` giữ nguyên; danh sách QA duyệt rỗng |
| Bản build thường của ứng dụng | Giống từng byte trước và sau khi chạy thử (so SHA-256) |

## Cái mất hoặc chưa thử được khi chuyển đổi
- 26 bài viết tự luận bị bỏ (ứng dụng chưa hỗ trợ).
- 109 bài cần âm thanh: hiện được nhưng **không làm đúng nghĩa được** vì chưa có tệp; thêm 2 bài cần hình.
- Phản hồi "đúng/sai/gợi ý" riêng bị bỏ (ứng dụng chỉ có một lời phản hồi chung); chỉ giữ câu giải thích.
- 3 bài sắp xếp theo bố cục trang của L00-01 mất bố cục (hiện thành danh sách đã đảo).
- 9 bài đọc hiểu nhiều câu tách thành 30 câu đơn, mỗi câu lặp lại đoạn đọc.
- Một khối bài tập trong bài học tách thành nhiều khối, mỗi khối một bài (bài dài hơn, tới 32 khối trở lên).
- Trường `data_class` phải ghi `po_supplied` vì lược đồ chỉ có hai giá trị; **không đúng nghĩa** với nội dung do AI soạn. Nhãn của gói ghi rõ NHÁP.
- Nhãn chọn trên bản thử là thay chữ lúc build; ứng dụng thật chưa có trạng thái hiển thị "nháp".

## Backup
- Nội dung nguồn nằm trong git; bộ chuyển chỉ đọc, ghi vào `dist/` (không vào git).
- Trước khi import thật: ghi lại SHA commit của `integration`, tạo tag, và lưu `dist/web` đang chạy kèm SHA-256.
- Tiến độ người học nằm trong IndexedDB trên từng máy. Ứng dụng **xuất được nhưng chưa nhập lại được**. Bản thử dùng cơ sở dữ liệu riêng (`english-teacher-draft-preview`) và cổng riêng nên không đụng tiến độ của bản thường.

## Rollback
- Bản thử: dừng máy chủ xem thử, xóa `dist/draft-preview` và `dist/draft-import`. Không có gì khác phải hoàn tác.
- Import thật (nếu sau này được duyệt): revert commit import, build lại; so SHA-256 với bản đã lưu.
- Giới hạn: nếu người học đã làm bài trên bản import, bản ghi của các bài đó ở lại trên máy họ; không có chức năng khôi phục từ tệp xuất.

## Chặn trước khi import thật
1. Gộp `content/` nháp vào `integration` làm **35 kiểm tra `content-integrity` đỏ** (luật hiện hành: mọi tệp dưới `content/` phải là dữ liệu giả có nhãn FIXTURE). Trên nhánh này: 158 đạt, 35 đỏ. Không sửa hay tắt kiểm tra. Phải quyết: để nội dung nháp ngoài `content/`, hoặc duyệt đổi luật.
2. Các lỗi nội dung trong `docs/qa/independent-review/REVIEW_13_LESSONS.md` chưa sửa.
3. Chưa có âm thanh và hình.

## Việc tiếp theo (sau kỳ reset 25/12)
1. Sửa lỗi nội dung không cần quyết định: ngưỡng rubric (c1), đáp án in sẵn trong đề chính tả (C3), IPA hiện cho trẻ (C2), các lỗi riêng từng bài.
2. Có phương án âm thanh cho 109 bài, rồi chạy thử lại.
3. Rà soát lại độc lập sau khi sửa.
