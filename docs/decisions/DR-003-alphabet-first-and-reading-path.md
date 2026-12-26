# DR-003: Bảng chữ cái trước, rồi đường đi tới đọc một từ lạ

Trạng thái: **CEO ĐÃ YÊU CẦU**, 26/12/2026. Nội dung bài vẫn là **NHÁP, chưa ai duyệt**.

## CEO yêu cầu

1. Bài đầu tiên dạy đọc bảng chữ cái thật chuẩn, sau đó mới dạy quy tắc phát âm.
2. Có lộ trình ghép âm, vần, từ giống như học tiếng Việt, nhưng theo quy tắc tiếng Anh, để trẻ chưa biết gì tự đọc được một từ nhìn thấy.
3. Dạy đọc và viết theo cách trường bản ngữ dạy học sinh mới vào học.
4. Dùng hiểu biết về não bộ và tâm lý theo độ tuổi để trẻ muốn học, hiểu nhanh và nhớ kỹ.

## Đường đi của trẻ

| Bước | Trẻ làm gì | Màn hình |
|---|---|---|
| 1 | Đọc tên 26 chữ, mỗi lượt tối đa bốn chữ (L00-11 đến L00-14) | `letter_cards`, `pick_sound` |
| 2 | Phân biệt tên chữ và âm của chữ (đầu L01-01) | `name_sound` |
| 3 | Học âm mới, nối từng âm: s, a, t | `sound`, `blend` (đã có) |
| 4 | Đánh vần: ghép phần vần trước (a, t, **at**), thêm âm đầu (s, at, **sat**), rồi đổi âm đầu | `onset_rime` |
| 5 | Tự đọc từ chưa gặp, sau đó mới nghe để kiểm tra | `read_cards` |
| 6 | Nhìn từ, chọn hình; nhìn từ, chọn tiếng đọc đúng | bài tập `pick`, `pick_sound` |
| 7 | Phần kiểm tra cuối bài có một từ mới hoàn toàn | `x_unseen_word`, `validate.py` canh |

Quy tắc phát âm được dạy bằng lời ngắn: nguyên âm ở giữa đọc âm ngắn (L01-02), c hay k (L01-03), hai chữ một âm (L02-01), ck, ff, ll, ss, zz ở cuối (L02-02).

## Vần và từ của từng bài

| Bài | Chữ mới | Nhóm vần để ghép | Từ tự đọc | Từ mới ở phần kiểm tra |
|---|---|---|---|---|
| L01-01 | s a t p | -at: sat, pat; -ap: tap, sap | sat, tap, pat | chưa có (4 chữ đầu không đủ để có từ mới) |
| L01-02 | i n m d | -an: man, pan, tan; -ad: dad, mad; -in: pin, tin; -it: sit, pit | sad, nip, dim | mat |
| L01-03 | g o c k | -ot: got, dot, pot; -op: top, pop; -ig: pig, dig; -at: cat, mat | mop, tag, nod | cog |
| L01-04 | e u r h | -en: hen, pen, ten; -et: pet, get; -un: sun, run; -ug: hug, rug, mug | hot, nut, hip | net |
| L01-05 | b f l j | -ed: bed, fed; -og: log, fog, jog; -un: fun, bun; -am: jam, ham | leg, lid, job | bus |
| L01-06 | v w y z x | -ix: six, mix, fix; -ox: box, fox; -et: wet, vet; -an: van, fan | win, yam, yap | wig |
| L01-07 | s | -is: his; -as: has; -us: bus | hid, cut, fat | rib |
| L01-08 | ôn lại | -at: bat, rat; -et: jet, let; -it: bit, kit; -ot: hot, lot; -ut: cut, nut | set, rip, gum, rod | tug |
| L02-01 | sh ch | -ip: ship, chip; -op: shop, chop; -ish: fish, dish; -in: shin, chin | shot, cash, rich | such |
| L02-02 | ck ff ll ss zz | -ack: back, pack; -ock: rock, sock; -ell: bell, tell; -uck: duck, luck | kick, mess, pill | neck |

## Không đổi

- Thứ tự âm (GPC progression) giữ nguyên. Không thêm mã âm nào.
- Mã bài, mã bài tập cũ và tiến độ đã lưu giữ nguyên. Bốn bài mới có mã mới.
- Ghép từng âm vẫn dạy trước, vì đó là cách chính của Structured Literacy. Ghép vần là bước thêm để nối tới cách đánh vần quen thuộc.
- Không điểm, không chuỗi ngày, không quà, không xếp hạng, không kết luận thành thạo.

## Căn cứ, và mức chắc chắn

| Cách làm trong ứng dụng | Căn cứ | Mức chắc chắn |
|---|---|---|
| Gọi tên chữ hoa, chữ thường; ghép và tách âm đầu với vần; nối chữ với âm | Chuẩn mẫu giáo Mỹ Common Core RF.K.1d, RF.K.2c, RF.K.3a | Đây là chuẩn đang dùng ở nhiều bang |
| Dạy âm gắn với chữ, đọc và viết từ | [IES/WWC, hướng dẫn số 21](https://ies.ed.gov/ncee/wwc/PracticeGuide/21) | Bằng chứng mạnh theo WWC |
| “Ôn nhanh hôm nay”: gặp lại cách ngày, trộn bài, tự nhớ ra trước khi nghe | [Ôn cách quãng ở trẻ mẫu giáo](https://pmc.ncbi.nlm.nih.gov/articles/PMC8740735) | Vừa: nghiên cứu nhỏ, học từ vựng chứ không phải đọc |
| Viết tay ngay sau khi học chữ | [Viết tay ở trẻ chưa biết đọc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4274624) | Vừa: mẫu nhỏ |
| Mời nghỉ sau 8 đến 20 phút tuỳ tuổi | [Godwin và cộng sự](https://learninganalytics.upenn.edu/ryanbaker/Godwin-LI.pdf): trong lớp K-4, trẻ xao nhãng nhiều hơn khi hoạt động kéo dài | Yếu cho con số cụ thể: các mốc phút là **đề xuất khởi đầu** |
| Không thưởng điểm; cho thấy “Từ con đã đọc được” | [Deci, Koestner, Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/): quà hứa trước làm giảm hứng thú tự thân, lời khen về năng lực thì không | Khá: tổng hợp nhiều nghiên cứu |
| Không trò chơi phụ, không hiệu ứng gây xao nhãng | [Bốn trụ cột của ứng dụng học, Hirsh-Pasek và cộng sự](https://www.psychologicalscience.org/publications/educational-apps.html) | Khá: bài tổng quan |

Ứng dụng này **chưa được thử với trẻ**. Không có số liệu nào nói rằng trẻ học bằng ứng dụng này sẽ nhanh hơn.

## Tuổi

Người lớn có thể chọn 4-5, 5-6, 6-8 hoặc 9+. Tuổi chỉ lưu trong trình duyệt, không nằm trong tệp xuất tiến độ. Tuổi chỉ đổi hai điều: lúc mời nghỉ (8, 10, 15, 20 phút) và số câu ôn mỗi ngày (4, 5, 6, 8). Không chọn thì dùng mức 5-6. Nội dung bài không đổi theo tuổi.

## Còn chờ chuyên gia

- Thứ tự “tên chữ trước, âm sau”, số chữ mỗi bài và ghi chú phát âm cho người Việt (`alphabet.py`).
- Nhóm vần, từ mới và hai lời quy tắc (`reading_path.py`).
- Các mốc phút và số câu ôn.
