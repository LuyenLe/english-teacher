# Ngữ pháp trung học và luyện thi TOEIC, IELTS

Nội dung và giọng đọc là NHÁP do máy tạo, chưa được duyệt. Xem `docs/decisions/DR-007-JUDGED-SPEAKING-AND-EXAM-COURSES.md`.

- `content/school*.txt`, `toeic.txt`, `ielts.txt`, `tests.txt`, `prompts.txt`: nội dung dạng chữ, sửa trực tiếp ở đây. Đáp án đúng luôn viết đầu tiên, app tự đảo thứ tự.
- `tools/build.py school|cert`: kiểm tra nội dung, tạo `school/dist` hoặc `cert/dist`.
- `js/tasks.js`: một câu hỏi. `js/exam.js`: các bước của bài và đề tính giờ. `js/home.js`: trang chính, ôn, tiến độ.
- Dùng lại nhân vật, âm thanh, chấm nói của `apps/learn` và `apps/speak`.

```
python3 tools/build.py school && (cd school/dist && python3 -m http.server 8132)
node test/run.cjs http://localhost:8132/ 1/2 390 700          # máy làm hết bài và đề
WRONG=1 node test/run.cjs http://localhost:8132/ 1/2 360 640  # cố ý làm sai một nửa
```
