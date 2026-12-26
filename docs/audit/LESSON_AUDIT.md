# Audit 95 bài học đã quy hoạch

> Số bài và danh sách bài thêm trong tệp này đã được thay bằng [CODE_MAP.md](CODE_MAP.md): 96 bài, tạm tính.

Trạng thái: **ĐỀ XUẤT, CHỜ CEO DUYỆT** (26/12/2026). Chưa bài nào bị đổi. Cần chuyên gia phonics xem lại.

Tạo từ `tools/audit/lesson_verdicts.py`. Số đo của 23 bài đã soạn: `measurements.json`, tạo từ `tools/audit/measure.py`.

- **Giữ**: đúng chỗ, đúng nội dung.
- **Sửa**: đúng chỗ, phải đổi nội dung hoặc cách đo.
- **Dời**: nội dung cần, nhưng sai thời điểm.
- **Bỏ bài riêng**: nội dung được rải hoặc gộp vào bài khác.

| Chặng | Giữ | Sửa | Dời | Bỏ bài riêng | Tổng |
|---|---|---|---|---|---|
| S00 | 1 | 7 | 6 | 0 | 14 |
| S01 | 0 | 8 | 0 | 0 | 8 |
| S02 | 4 | 6 | 1 | 0 | 11 |
| S03 | 5 | 5 | 1 | 1 | 12 |
| S04 | 5 | 6 | 0 | 1 | 12 |
| S05 | 7 | 2 | 4 | 1 | 14 |
| S06 | 6 | 4 | 2 | 0 | 12 |
| S07 | 7 | 1 | 4 | 0 | 12 |
| **Tổng** | **35** | **39** | **18** | **3** | **95** |

## S00

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L00-11 | The alphabet: read A to G | Sửa | Giữ là bài đầu tiên. Thêm trò nghe âm 2-3 phút mỗi buổi, thêm bước trẻ tự nói tên chữ có người lớn xác nhận |
| L00-12 | The alphabet: read H to N | Sửa | Như L00-11 |
| L00-13 | The alphabet: read O to U | Sửa | Như L00-11 |
| L00-14 | The alphabet: read V to Z | Sửa | Như L00-11. Kiểm tra cả 26 chữ rải ra nhiều ngày, không dồn cuối bài |
| L00-01 | Print: pictures, words, and where to start | Giữ | Cần trước khi ghép âm: hướng đọc trái sang phải |
| L00-02 | Letters, words and sentences | Dời | Câu và dấu câu chưa cần khi trẻ chưa đọc từ nào. Học cạnh L01-02, lúc có câu đầu tiên |
| L00-03 | Capital and small letters: A to M | Dời | Đã trùng phần lớn với bốn bài bảng chữ cái. Rút gọn, học song song Stage 01 |
| L00-04 | Capital and small letters: N to Z, and alphabet order | Dời | Như L00-03. Giữ phần thứ tự bảng chữ cái |
| L00-05 | Lower-case formation: round letters | Dời | Viết chữ theo nhóm nét đi cùng lúc với chữ đang học ở Stage 01 |
| L00-06 | Lower-case formation: line, hump and slant letters | Dời | Quá nhiều chữ cho một bài (16 chữ). Chia ba nhóm nét, học song song Stage 01 |
| L00-07 | Capital-letter formation | Dời | Chữ hoa cần khi viết câu và tên riêng: học từ L01-03. Vẫn chờ chọn kiểu chữ |
| L00-08 | Sound play 1: rhyme and syllables (oral) | Sửa | Đưa lên học xen với bảng chữ cái. Hình phải được dạy tên trước, vì trẻ Việt chưa biết từ tiếng Anh |
| L00-09 | Sound play 2: first sounds (oral) | Sửa | Như L00-08. Đây là bước ngay trước ghép âm |
| L00-10 | Stage 00 consolidation and checkpoint | Sửa | 8 câu không đủ kiểm 26 chữ và 4 kỹ năng. Đổi thành bài đo độc lập, trẻ nói, người lớn xác nhận |

## S01

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L01-01 | First sounds: s, a, t, p | Sửa | Bốn âm mới cùng lúc: chia 4-5 buổi, mỗi buổi tối đa hai âm |
| L01-02 | More sounds: i, n, m, d | Sửa | Như L01-01. Thêm nghe phân biệt i/e, m/n cuối từ. Làm bài mẫu của chương trình mới |
| L01-03 | More sounds: g, o, c, k | Sửa | Như L01-01. c và k chỉ là trọng tâm câu hỏi ở 3 bài (kể cả bài dạy), chỉ đánh vần trên màn hình ở 1 bài: cần tăng |
| L01-04 | More sounds: e, u, r, h | Sửa | Như L01-01. Bốn nguyên âm ngắn e, u, i, a dễ lẫn: thêm bài nghe phân biệt |
| L01-05 | More sounds: b, f, l, j | Sửa | Như L01-01. Thêm nghe b/p, d/t cuối từ |
| L01-06 | More sounds: v, w, y, z, x | Sửa | Năm âm mới, nhiều nhất chặng. z chưa được đánh vần trên màn hình lần nào (chỉ viết tay một lần), w chỉ một bài |
| L01-07 | s can say /z/; reading sentences and a story | Sửa | Giữ nội dung. Thêm -s số nhiều (cats, dogs) vì đã học hai âm của s |
| L01-08 | Stage 01 consolidation and exit assessment | Sửa | Tách ôn tập và bài đo. Bài đo dùng từ chưa gặp, đủ mọi âm, có nghe viết |

## S02

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L02-01 | Two letters, one sound: sh and ch | Sửa | Thêm nghe phân biệt s/sh và ch/tr |
| L02-02 | Double letters at the end: ck, ff, ll, ss, zz | Sửa | Giữ nội dung. zz và z chưa được đánh vần trên màn hình |
| L02-03 | th (two sounds) | Sửa | Tách hai buổi: hai âm th đều không có trong tiếng Việt phổ thông |
| L02-04 | qu, ng, nk | Sửa | Tách qu khỏi ng, nk: ba mẫu khác hẳn nhau |
| L02-05 | Final blends | Giữ | Cụm cuối trước cụm đầu. Cần thêm thời lượng cho trẻ Việt |
| L02-06 | Initial blends: l-blends | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L02-07 | Initial blends: r-blends | Sửa | tr, dr nghe gần ch, j: cần lời dạy của chuyên gia |
| L02-08 | Initial blends: s-blends | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L02-09 | Three-consonant blends | Dời | Ít từ, khó: chuyển sang sau Stage 03 |
| L02-10 | Digraphs and blends in longer words and sentences | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L02-11 | Stage 02 consolidation and exit assessment | Sửa | Bài đo độc lập, như L01-08 |

## S03

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L03-01 | Split digraph a_e | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L03-02 | Split digraphs i_e and o_e | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L03-03 | Split digraphs u_e and e_e | Sửa | e_e rất ít từ: chỉ cần nhận ra khi đọc, không bắt đánh vần |
| L03-04 | ai and ay | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L03-05 | ee and ea | Giữ | Ghi chú ea có âm thứ hai (bread) để học sau |
| L03-06 | igh, ie, y as /aɪ/ | Sửa | Ba cách viết cùng lúc, và y lặp lại ở L03-09: bỏ y khỏi bài này |
| L03-07 | oa, ow, oe | Sửa | ow có hai âm (snow, cow): cần nối với L04-05 |
| L03-08 | oo (two sounds), ew, ue | Sửa | Bốn cách viết, ba âm trong một bài: tách đôi |
| L03-09 | Open syllables and y as a vowel | Dời | Đưa lên đầu chặng: he, me, no, go đã học thuộc, nay thành quy tắc. Thêm y cuối từ dài (happy), hiện chưa có ở đâu |
| L03-10 | Choosing between spellings | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L03-11 | Tricky words for Stage 03 | Bỏ bài riêng | Từ thường gặp rải 1-3 từ mỗi bài, không dồn một bài |
| L03-12 | Stage 03 consolidation and exit assessment | Sửa | Bài đo độc lập |

## S04

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L04-01 | ar and or | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L04-02 | er, ir, ur | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L04-03 | air, are, ear | Sửa | ear có ba cách đọc (hear, bear, learn): chỉ dạy mẫu phổ biến trước |
| L04-04 | oi and oy | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L04-05 | ou and ow | Sửa | So ow ở cow với ow ở snow |
| L04-06 | au and aw | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L04-07 | Syllables: closed and open | Sửa | Ba bài gọi tên loại âm tiết nặng lý thuyết. Gộp vào việc đọc từ hai âm tiết |
| L04-08 | Syllables: silent-e, vowel team | Bỏ bài riêng | Gộp vào L04-07 |
| L04-09 | Syllables: r-controlled and consonant-le | Sửa | Chỉ giữ consonant-le (little, apple) |
| L04-10 | Reading two-syllable words | Sửa | Thêm âm lướt /ə/ (about, banana): hiện không có trong cả 95 bài |
| L04-11 | Spelling two-syllable words | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L04-12 | Stage 04 consolidation and exit assessment | Sửa | Bài đo độc lập |

## S05

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L05-01 | Doubling rule | Giữ | Học sau khi đã biết -ing, -ed |
| L05-02 | Plurals -s and -es | Dời | -s lên L01-07, -es lên Stage 02. Không có số nhiều thì truyện các chặng trước rất gượng |
| L05-03 | Endings -ed and -ing | Dời | Lên Stage 03: -ing, -ed có trong hầu hết truyện |
| L05-04 | Soft c and soft g | Dời | c mềm lên Stage 03, ngay sau a_e, i_e (face, ice) |
| L05-05 | tch and dge | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-06 | kn, wr, gn | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-07 | ph and wh | Sửa | Tách wh lên Stage 02 (what, when, which rất hay gặp). ph ở lại |
| L05-08 | Homophones | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-09 | Contractions | Dời | Lên Stage 03: it's, don't, can't rất hay gặp |
| L05-10 | Prefixes | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-11 | Suffixes 1 | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-12 | Suffixes 2 | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L05-13 | Irregular high-frequency words | Bỏ bài riêng | Từ thường gặp rải đều từ Stage 01 |
| L05-14 | Stage 05 consolidation and exit assessment | Sửa | Bài đo độc lập |

## S06

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L06-01 | Reading with phrasing | Dời | Đọc theo cụm bắt đầu từ Stage 02 |
| L06-02 | Reading with expression | Dời | Đọc có ngữ điệu bắt đầu từ Stage 03 |
| L06-03 | Words in context 1 | Giữ | Chỉ là chiến lược. Vốn từ phải dạy từ Stage 00 |
| L06-04 | Words in context 2 | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L06-05 | Words in context 3 | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L06-06 | Narrative: characters, setting, events | Sửa | Kể lại, nhân vật, bối cảnh: làm bằng nghe từ Stage 00. Bài này nâng lên bài đọc dài |
| L06-07 | Narrative: sequence and cause | Sửa | Như L06-06 |
| L06-08 | Information text: features | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L06-09 | Information text: main idea | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L06-10 | Inference | Sửa | Suy luận đơn giản bằng nghe từ Stage 01 |
| L06-11 | Summarising | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L06-12 | Stage 06 consolidation and exit assessment | Sửa | Bài đo độc lập, bài đọc chưa gặp |

## S07

| Bài | Tên | Kết luận | Lý do |
|---|---|---|---|
| L07-01 | Writing a complete sentence | Dời | Viết câu đủ ý từ Stage 01-02 |
| L07-02 | Expanding sentences | Dời | Mở rộng câu từ Stage 03 |
| L07-03 | Joining sentences | Dời | and, but, because từ Stage 03-04 |
| L07-04 | The paragraph | Giữ | Học song song Stage 06 |
| L07-05 | Planning | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-06 | Writing a narrative | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-07 | Writing information | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-08 | Writing an opinion | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-09 | Revising | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-10 | Editing | Giữ | Đúng chỗ, chưa thấy vấn đề ở mức bản đồ |
| L07-11 | Handwriting/typing fluency | Dời | Viết tay thành thạo phải luyện từ Stage 00, không để gần cuối |
| L07-12 | Independent writing capstone | Sửa | Đề bài mới, trẻ tự làm từ đầu đến cuối |

## Cần thêm 8 bài

| Chặng | Nội dung | Vì sao |
|---|---|---|
| S00 | Nghe và phân biệt: giống hay khác, âm đầu, âm cuối | Chưa có bài nào hỏi hai âm giống hay khác |
| S01 | Âm cuối nghe cho rõ: cap, cab, cat, can | Âm cuối là chỗ người Việt hay bỏ |
| S01 | Bốn nguyên âm ngắn dễ lẫn: pan, pen, pin, pun | Nay chỉ là đáp án nhiễu, chưa được dạy |
| S02 | wh, và các từ để hỏi | Từ L05-07 |
| S02 | th thứ hai | Tách từ L02-03 |
| S02 | ng và nk | Tách từ L02-04 |
| S03 | oo hai âm, tách khỏi ew và ue | Tách từ L03-08 |
| S04 | Âm lướt trong từ dài | Chưa có ở đâu |

## Giới hạn của audit này

- 72 bài chưa soạn chỉ được xét ở mức tên bài, trọng tâm và thứ tự. Chưa thể nói gì về chất lượng nội dung của chúng.
- 23 bài đã soạn được đo trên dữ liệu thật, nhưng chưa được thử với trẻ và chưa được chuyên gia xem.
- Nhận xét về chỗ khó của người Việt dựa trên nghiên cứu phần lớn ở người lớn.
