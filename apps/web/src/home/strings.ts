import type { Locale } from "../i18n/strings";
const en = {
  here: "You are here", begin: "Start learning", go: "Continue learning", redoAll: "Practise again", allDone: "Every lesson that is ready has been finished.", none: "No lesson is ready yet.", lesson: "Lesson",
  "state.done": "Finished", "state.sofar": "Ready lessons finished", "state.current": "Learning now", "state.begin": "Start here", "state.open": "Ready", "state.closed": "Not open yet", "lesson.done": "Finished", "lesson.doing": "Started", "lesson.new": "Not started",
  lessons: "lessons finished", notWritten: "lessons still being written", skills: "What has been practised", reading: "Reading", spelling: "Spelling", writing: "Writing", comprehension: "Understanding",
  reading_d: "sounds, words, sentences", spelling_d: "from sound to letters", writing_d: "letters, words, sentences", comprehension_d: "what the text says",
  exercises: "exercises done", counts: "Exercises finished at least once, not a grade. Handwriting is not marked by the app.", mastery: "Mastery state: not evaluated",
  goals: "After this stage the learner can", skillList: "Skills", exit: "The stage is finished when the learner", exitNote: "How well is enough has not been decided yet, so the app does not judge it.", planned: "Lessons not written yet",
  newLetters: "New", start: "Start", resume: "Continue", again: "Again", order: "Lessons, in order",
  today: "Quick review", todayLead: "A few old exercises, mixed. It helps the learner remember.", todayStart: "Start", todayCount: "exercises", todayAgain: "Do another round", todayDone: "Today's review is done.", todayDoneBody: "Well done! The rest comes back another day.", todayNone: "Finish one lesson first. Then old exercises come back here.", toHome: "Back to the lessons",
  shelf: "Words read correctly", shelfLead: "Read the word first, then tap to check.", shelfAll: "Show all words",
  age: "The learner's age", ageLead: "Optional, kept on this device only. It sets when a short rest is offered and how long the quick review is. The lessons stay the same.",
} as const;
export type HKey = keyof typeof en;
const vi: Record<HKey, string> = {
  here: "Con đang ở đây", begin: "Bắt đầu học", go: "Học tiếp", redoAll: "Ôn lại các bài tập", allDone: "Con đã học xong mọi bài đang có.", none: "Chưa có bài nào sẵn sàng.", lesson: "Bài",
  "state.done": "Đã học xong", "state.sofar": "Xong các bài đang có", "state.current": "Đang học", "state.begin": "Bắt đầu ở đây", "state.open": "Sẵn sàng", "state.closed": "Chưa mở", "lesson.done": "Đã xong", "lesson.doing": "Đang học dở", "lesson.new": "Chưa học",
  lessons: "bài đã xong", notWritten: "bài đang chờ soạn", skills: "Con đã luyện gì", reading: "Đọc", spelling: "Đánh vần", writing: "Viết", comprehension: "Hiểu bài",
  reading_d: "âm, từ, câu", spelling_d: "từ âm ra chữ", writing_d: "chữ, từ, câu", comprehension_d: "bài đọc nói gì",
  exercises: "bài tập đã xong", counts: "Đây là số bài tập đã xong ít nhất một lần, không phải điểm. Bài viết tay thì ứng dụng không chấm.", mastery: "Mức thành thạo: chưa đánh giá",
  goals: "Học xong chặng này, con làm được", skillList: "Kỹ năng", exit: "Chặng này hoàn thành khi con", exitNote: "Làm tốt đến mức nào là đạt thì chưa chốt, nên ứng dụng không tự kết luận.", planned: "Các bài chưa soạn",
  newLetters: "Mới", start: "Học", resume: "Học tiếp", again: "Học lại", order: "Các bài theo thứ tự",
  today: "Ôn nhanh hôm nay", todayLead: "Vài câu cũ, trộn lẫn. Gặp lại đúng lúc giúp con nhớ lâu.", todayStart: "Bắt đầu ôn", todayCount: "câu", todayAgain: "Ôn thêm lượt nữa", todayDone: "Hôm nay con đã ôn xong.", todayDoneBody: "Con làm tốt lắm! Những câu khác sẽ quay lại hôm sau.", todayNone: "Con học xong một bài thì câu cũ sẽ hiện ở đây để ôn.", toHome: "Về danh sách bài",
  shelf: "Từ con đã đọc được", shelfLead: "Con đọc trước, rồi chạm vào từ để nghe kiểm tra.", shelfAll: "Xem tất cả các từ",
  age: "Con mấy tuổi?", ageLead: "Không bắt buộc, chỉ lưu trên máy này. Tuổi giúp ứng dụng biết khi nào nên mời con nghỉ và ôn mấy câu mỗi ngày. Nội dung bài không đổi.",
};
export const homeStrings: Record<Locale, Record<HKey, string>> = { en, vi };
