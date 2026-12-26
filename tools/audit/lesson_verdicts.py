"""Verdict for each of the 95 planned lessons (proposal, waiting for the CEO). Writes docs/audit/LESSON_AUDIT.md."""
import json, os
from collections import Counter

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K, S, D, G = "Giữ", "Sửa", "Dời", "Bỏ bài riêng"
V = {
"L00-11": (S, "Giữ là bài đầu tiên. Thêm trò nghe âm 2-3 phút mỗi buổi, thêm bước trẻ tự nói tên chữ có người lớn xác nhận"),
"L00-12": (S, "Như L00-11"), "L00-13": (S, "Như L00-11"),
"L00-14": (S, "Như L00-11. Kiểm tra cả 26 chữ rải ra nhiều ngày, không dồn cuối bài"),
"L00-01": (K, "Cần trước khi ghép âm: hướng đọc trái sang phải"),
"L00-02": (D, "Câu và dấu câu chưa cần khi trẻ chưa đọc từ nào. Học cạnh L01-02, lúc có câu đầu tiên"),
"L00-03": (D, "Đã trùng phần lớn với bốn bài bảng chữ cái. Rút gọn, học song song Stage 01"),
"L00-04": (D, "Như L00-03. Giữ phần thứ tự bảng chữ cái"),
"L00-05": (D, "Viết chữ theo nhóm nét đi cùng lúc với chữ đang học ở Stage 01"),
"L00-06": (D, "Quá nhiều chữ cho một bài (16 chữ). Chia ba nhóm nét, học song song Stage 01"),
"L00-07": (D, "Chữ hoa cần khi viết câu và tên riêng: học từ L01-03. Vẫn chờ chọn kiểu chữ"),
"L00-08": (S, "Đưa lên học xen với bảng chữ cái. Hình phải được dạy tên trước, vì trẻ Việt chưa biết từ tiếng Anh"),
"L00-09": (S, "Như L00-08. Đây là bước ngay trước ghép âm"),
"L00-10": (S, "8 câu không đủ kiểm 26 chữ và 4 kỹ năng. Đổi thành bài đo độc lập, trẻ nói, người lớn xác nhận"),
"L01-01": (S, "Bốn âm mới cùng lúc: chia 4-5 buổi, mỗi buổi tối đa hai âm"),
"L01-02": (S, "Như L01-01. Thêm nghe phân biệt i/e, m/n cuối từ. Làm bài mẫu của chương trình mới"),
"L01-03": (S, "Như L01-01. c và k chỉ là trọng tâm câu hỏi ở 3 bài (kể cả bài dạy), chỉ đánh vần trên màn hình ở 1 bài: cần tăng"),
"L01-04": (S, "Như L01-01. Bốn nguyên âm ngắn e, u, i, a dễ lẫn: thêm bài nghe phân biệt"),
"L01-05": (S, "Như L01-01. Thêm nghe b/p, d/t cuối từ"),
"L01-06": (S, "Năm âm mới, nhiều nhất chặng. z chưa được đánh vần trên màn hình lần nào (chỉ viết tay một lần), w chỉ một bài"),
"L01-07": (S, "Giữ nội dung. Thêm -s số nhiều (cats, dogs) vì đã học hai âm của s"),
"L01-08": (S, "Tách ôn tập và bài đo. Bài đo dùng từ chưa gặp, đủ mọi âm, có nghe viết"),
"L02-01": (S, "Thêm nghe phân biệt s/sh và ch/tr"),
"L02-02": (S, "Giữ nội dung. zz và z chưa được đánh vần trên màn hình"),
"L02-03": (S, "Tách hai buổi: hai âm th đều không có trong tiếng Việt phổ thông"),
"L02-04": (S, "Tách qu khỏi ng, nk: ba mẫu khác hẳn nhau"),
"L02-05": (K, "Cụm cuối trước cụm đầu. Cần thêm thời lượng cho trẻ Việt"),
"L02-06": (K, ""), "L02-07": (S, "tr, dr nghe gần ch, j: cần lời dạy của chuyên gia"), "L02-08": (K, ""),
"L02-09": (D, "Ít từ, khó: chuyển sang sau Stage 03"),
"L02-10": (K, ""), "L02-11": (S, "Bài đo độc lập, như L01-08"),
"L03-01": (K, ""), "L03-02": (K, ""),
"L03-03": (S, "e_e rất ít từ: chỉ cần nhận ra khi đọc, không bắt đánh vần"),
"L03-04": (K, ""), "L03-05": (K, "Ghi chú ea có âm thứ hai (bread) để học sau"),
"L03-06": (S, "Ba cách viết cùng lúc, và y lặp lại ở L03-09: bỏ y khỏi bài này"),
"L03-07": (S, "ow có hai âm (snow, cow): cần nối với L04-05"),
"L03-08": (S, "Bốn cách viết, ba âm trong một bài: tách đôi"),
"L03-09": (D, "Đưa lên đầu chặng: he, me, no, go đã học thuộc, nay thành quy tắc. Thêm y cuối từ dài (happy), hiện chưa có ở đâu"),
"L03-10": (K, ""),
"L03-11": (G, "Từ thường gặp rải 1-3 từ mỗi bài, không dồn một bài"),
"L03-12": (S, "Bài đo độc lập"),
"L04-01": (K, ""), "L04-02": (K, ""),
"L04-03": (S, "ear có ba cách đọc (hear, bear, learn): chỉ dạy mẫu phổ biến trước"),
"L04-04": (K, ""), "L04-05": (S, "So ow ở cow với ow ở snow"), "L04-06": (K, ""),
"L04-07": (S, "Ba bài gọi tên loại âm tiết nặng lý thuyết. Gộp vào việc đọc từ hai âm tiết"),
"L04-08": (G, "Gộp vào L04-07"), "L04-09": (S, "Chỉ giữ consonant-le (little, apple)"),
"L04-10": (S, "Thêm âm lướt /ə/ (about, banana): hiện không có trong cả 95 bài"),
"L04-11": (K, ""), "L04-12": (S, "Bài đo độc lập"),
"L05-01": (K, "Học sau khi đã biết -ing, -ed"),
"L05-02": (D, "-s lên L01-07, -es lên Stage 02. Không có số nhiều thì truyện các chặng trước rất gượng"),
"L05-03": (D, "Lên Stage 03: -ing, -ed có trong hầu hết truyện"),
"L05-04": (D, "c mềm lên Stage 03, ngay sau a_e, i_e (face, ice)"),
"L05-05": (K, ""), "L05-06": (K, ""),
"L05-07": (S, "Tách wh lên Stage 02 (what, when, which rất hay gặp). ph ở lại"),
"L05-08": (K, ""), "L05-09": (D, "Lên Stage 03: it's, don't, can't rất hay gặp"),
"L05-10": (K, ""), "L05-11": (K, ""), "L05-12": (K, ""),
"L05-13": (G, "Từ thường gặp rải đều từ Stage 01"), "L05-14": (S, "Bài đo độc lập"),
"L06-01": (D, "Đọc theo cụm bắt đầu từ Stage 02"), "L06-02": (D, "Đọc có ngữ điệu bắt đầu từ Stage 03"),
"L06-03": (K, "Chỉ là chiến lược. Vốn từ phải dạy từ Stage 00"), "L06-04": (K, ""), "L06-05": (K, ""),
"L06-06": (S, "Kể lại, nhân vật, bối cảnh: làm bằng nghe từ Stage 00. Bài này nâng lên bài đọc dài"),
"L06-07": (S, "Như L06-06"), "L06-08": (K, ""), "L06-09": (K, ""),
"L06-10": (S, "Suy luận đơn giản bằng nghe từ Stage 01"), "L06-11": (K, ""), "L06-12": (S, "Bài đo độc lập, bài đọc chưa gặp"),
"L07-01": (D, "Viết câu đủ ý từ Stage 01-02"), "L07-02": (D, "Mở rộng câu từ Stage 03"), "L07-03": (D, "and, but, because từ Stage 03-04"),
"L07-04": (K, "Học song song Stage 06"), "L07-05": (K, ""), "L07-06": (K, ""), "L07-07": (K, ""), "L07-08": (K, ""), "L07-09": (K, ""), "L07-10": (K, ""),
"L07-11": (D, "Viết tay thành thạo phải luyện từ Stage 00, không để gần cuối"), "L07-12": (S, "Đề bài mới, trẻ tự làm từ đầu đến cuối"),
}
ADD = [("S00", "Nghe và phân biệt: giống hay khác, âm đầu, âm cuối", "Chưa có bài nào hỏi hai âm giống hay khác"),
 ("S01", "Âm cuối nghe cho rõ: cap, cab, cat, can", "Âm cuối là chỗ người Việt hay bỏ"),
 ("S01", "Bốn nguyên âm ngắn dễ lẫn: pan, pen, pin, pun", "Nay chỉ là đáp án nhiễu, chưa được dạy"),
 ("S02", "wh, và các từ để hỏi", "Từ L05-07"), ("S02", "th thứ hai", "Tách từ L02-03"), ("S02", "ng và nk", "Tách từ L02-04"),
 ("S03", "oo hai âm, tách khỏi ew và ue", "Tách từ L03-08"), ("S04", "Âm lướt trong từ dài", "Chưa có ở đâu")]

if __name__ == "__main__":
    m = json.load(open(os.path.join(ROOT, "content-drafts/curriculum-map/curriculum_map.json"), encoding="utf-8"))
    rows = [(s["stage_id"], l) for s in m["stages"] for l in s.get("lessons") or s.get("planned_lessons")]
    ids = [l.get("lesson_id") or l.get("id") for _, l in rows]
    assert len(ids) == 95 and set(ids) == set(V), (len(ids), set(ids) ^ set(V))
    c = Counter(v[0] for v in V.values()); by = {}
    for (st, l), i in zip(rows, ids): by.setdefault(st, []).append((i, l["title"], *V[i]))
    t = ["# Audit 95 bài học đã quy hoạch", "", "Trạng thái: **ĐỀ XUẤT, CHỜ CEO DUYỆT** (26/12/2026). Chưa bài nào bị đổi. Cần chuyên gia phonics xem lại.", "", "Tạo từ `tools/audit/lesson_verdicts.py`. Số đo của 23 bài đã soạn: `measurements.json`, tạo từ `tools/audit/measure.py`.", "",
         "- **Giữ**: đúng chỗ, đúng nội dung.", "- **Sửa**: đúng chỗ, phải đổi nội dung hoặc cách đo.", "- **Dời**: nội dung cần, nhưng sai thời điểm.", "- **Bỏ bài riêng**: nội dung được rải hoặc gộp vào bài khác.", "", "| Chặng | " + " | ".join((K, S, D, G)) + " | Tổng |", "|---|---|---|---|---|---|"]
    for st, r in by.items():
        n = Counter(x[2] for x in r); t.append(f"| {st} | " + " | ".join(str(n[k]) for k in (K, S, D, G)) + f" | {len(r)} |")
    t.append("| **Tổng** | " + " | ".join(f"**{c[k]}**" for k in (K, S, D, G)) + " | **95** |")
    for st, r in by.items():
        t += ["", f"## {st}", "", "| Bài | Tên | Kết luận | Lý do |", "|---|---|---|---|"] + [f"| {i} | {n} | {v} | {w or 'Đúng chỗ, chưa thấy vấn đề ở mức bản đồ'} |" for i, n, v, w in r]
    t += ["", f"## Cần thêm {len(ADD)} bài", "", "| Chặng | Nội dung | Vì sao |", "|---|---|---|"] + [f"| {a} | {b} | {w} |" for a, b, w in ADD]
    t += ["", "## Giới hạn của audit này", "", "- 72 bài chưa soạn chỉ được xét ở mức tên bài, trọng tâm và thứ tự. Chưa thể nói gì về chất lượng nội dung của chúng.", "- 23 bài đã soạn được đo trên dữ liệu thật, nhưng chưa được thử với trẻ và chưa được chuyên gia xem.", "- Nhận xét về chỗ khó của người Việt dựa trên nghiên cứu phần lớn ở người lớn."]
    os.makedirs(os.path.join(ROOT, "docs/audit"), exist_ok=True)
    open(os.path.join(ROOT, "docs/audit/LESSON_AUDIT.md"), "w", encoding="utf-8").write("\n".join(t) + "\n")
    print(c, {s: Counter(x[2] for x in r) for s, r in by.items()}, len(ADD))
