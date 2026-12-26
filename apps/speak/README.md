# Hai khóa nói

Nội dung và giọng đọc là NHÁP do máy tạo, chưa được duyệt.

- `content/kids*.txt`, `content/adults*.txt`: bài học dạng chữ, sửa trực tiếp ở đây.
- `content/*-prompts.txt`: lời dẫn tiếng Việt.
- `tools/build.py kids|adults`: kiểm tra nội dung, tạo `kids/dist` hoặc `adults/dist` để chạy.
- `js/speak.js`: hoạt động chung và bản tiểu học. `js/pro.js`: hoạt động cho người lớn. `js/people.js`: nhân vật người và bối cảnh.
- Âm thanh: `APP_ROOT=apps/speak/kids python ../learn/tools/audio.py make|fix|pack ...` (xem `apps/learn/tools/audio.py`).

Chạy thử:

```
python3 tools/build.py kids && (cd kids/dist && python3 -m http.server 8130)
node test/run.cjs http://localhost:8130/ 1/4 390 844     # máy học hết các bài
node test/films.cjs http://localhost:8130/ thư-mục 1/4   # ảnh từng cảnh phim
node test/acts.cjs http://localhost:8130/ thư-mục 1/4 0  # ảnh câu được diễn
```
