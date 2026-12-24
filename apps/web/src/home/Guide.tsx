// For the adult who sits with the learner: how this app works. It describes the app only; teaching advice belongs to the reviewed lessons.
import { useI18n } from "../i18n/I18nContext";
import type { Locale } from "../i18n/strings";

type Part = [string, string[]];
const text: Record<Locale, { title: string; lead: string; parts: Part[] }> = {
  vi: {
    title: "Dành cho người lớn đi kèm",
    lead: "Con nghe và đọc bằng tiếng Anh. Lời tiếng Việt trên màn hình là để anh chị hiểu bài đang yêu cầu gì.",
    parts: [
      ["Một bài học đi như thế nào", [
        "Ôn bài cũ, học điều mới, làm cùng, tự làm, viết, rồi kiểm tra. Từ Stage 01 có thêm bài đọc.",
        "Con có thể nghỉ bất cứ lúc nào. Lần sau mở lại, bài học tiếp ở đúng bước đang dở.",
        "Bài chỉ được tính là xong khi con bấm “Hoàn thành bài” ở màn cuối.",
      ]],
      ["Anh chị giúp ở đâu", [
        "Ô “Dành cho người lớn” trên màn hình cho biết cần làm gì hoặc cần nhìn điều gì.",
        "Ô “Chưa có âm thanh” nghĩa là ứng dụng chưa có bản thu. Bấm “Hiện lời đọc” rồi đọc to cho con nghe. Lời đó có thể chứa đáp án, nên đừng để con nhìn.",
        "Khi lời đọc ghi “Đọc ÂM”, hãy đọc âm của chữ, không đọc tên chữ.",
      ]],
      ["Khi con làm sai", [
        "Lần sai thứ nhất, ứng dụng chỉ chỗ cần xem lại. Lần sai thứ hai, ứng dụng cho xem đáp án và lời giải thích.",
        "Ở phần kiểm tra cuối bài không có gợi ý, để thấy con tự làm được gì.",
        "Bài bỏ qua hoặc nên làm lại được liệt kê ở màn cuối. Không có điểm và không xếp hạng.",
      ]],
      ["Bài viết", [
        "Con viết trên màn hình bằng ngón tay hoặc bút, hoặc viết trên giấy.",
        "Ứng dụng không chấm chữ viết. Anh chị và con cùng xem danh sách rồi đánh dấu những điều đã làm được.",
      ]],
      ["Tiến độ của con", [
        "Tiến độ chỉ lưu trong trình duyệt trên máy này và không gửi đi đâu. Đổi máy, đổi trình duyệt hoặc xoá dữ liệu trình duyệt là mất.",
        "Vào “Ôn lại” để xem các bài đã làm và tải một bản sao về máy.",
      ]],
    ],
  },
  en: {
    title: "For the adult who helps",
    lead: "The learner hears and reads English. The other lines on the screen tell you what the lesson asks for.",
    parts: [
      ["How a lesson goes", [
        "Warm-up, something new, practice together, practice alone, writing, then a check. From Stage 01 there is also a text to read.",
        "The learner can stop at any time. The lesson opens again at the same step.",
        "A lesson counts as finished only when the learner presses “Finish the lesson” on the last screen.",
      ]],
      ["Where you help", [
        "The box “For the adult” tells you what to do or what to watch for.",
        "The box “No sound yet” means that the app has no recording. Press “Show the line to read” and read it aloud. It can hold the answer, so do not let the learner look.",
        "When the line says “Say the SOUND”, say the sound of the letter, not its name.",
      ]],
      ["When an answer is wrong", [
        "After the first wrong answer the app shows where to look again. After the second it shows the answer and explains it.",
        "The check at the end gives no hints, so you can see what the learner can do alone.",
        "Skipped exercises and those worth repeating are listed on the last screen. There are no grades and no ranking.",
      ]],
      ["Writing", [
        "The learner writes on the screen with a finger or a pen, or on paper.",
        "The app does not mark handwriting. Look at the checklist together and tick what is done.",
      ]],
      ["Progress", [
        "Progress is kept only in this browser on this device and is not sent anywhere. Another device, another browser or cleared browser data means it is lost.",
        "Open “Review” to see past exercises and to download a copy.",
      ]],
    ],
  },
};

export function Guide() {
  const { locale } = useI18n();
  const g = text[locale];
  return (
    <div className="guide">
      <h1>{g.title}</h1>
      <p className="lead">{g.lead}</p>
      {g.parts.map(([h, lines]) => <section key={h}><h2>{h}</h2><ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul></section>)}
    </div>
  );
}
