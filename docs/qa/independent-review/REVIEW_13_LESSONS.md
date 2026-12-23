# Rà soát độc lập 13 bài nháp (Stage 00-02)

Ngày: 2026-12-23. Người rà soát: Claude (tác nhân rà soát độc lập, không phải tác giả bài). Không dùng kết quả của `gpc_check.py`, `validate.py` hay báo cáo QA của tác giả. Không sửa nội dung và không đổi trạng thái bài nào: tất cả vẫn là **NHÁP**.

> **Cập nhật sau rà soát (23/12):** C4 (đáp án đọc hiểu ở vị trí đầu) và c2 (mục sắp xếp theo thứ tự ngược) đã sửa trong bộ sinh `tools/content-authoring/lib.py`: vị trí đáp án đúng nay là 12/11/7 trên 30 câu; 28 bài sắp xếp không còn trùng hay đảo ngược đáp án. Các lỗi khác **chưa sửa**. Bảng đếm bên dưới là kết quả lúc rà soát.

## Kết luận ngắn

- **Chưa bài nào nên cho trẻ học.** Mọi bài đều dính ít nhất một lỗi chung mức nghiêm trọng (mục 2), và chưa có âm thanh, hình ảnh.
- Tổng cộng: **10 lỗi nghiêm trọng** (4 lỗi chung, 6 lỗi riêng) và **24 lỗi nhỏ** (7 chung, 17 riêng).
- GPC: trong đoạn đọc, câu chính tả và lựa chọn bài tập của Stage 01-02, tôi chỉ tìm thấy một vi phạm rõ ở chữ trẻ phải đọc trong bài đọc (tiêu đề "Tom's pets", bài L01-03). Câu hỏi và hướng dẫn thì dùng nhiều mã chưa dạy (xem C1).
- Đáp án: không thấy đáp án nào sai hẳn. Có một bài nối nhiều đáp án đúng (L01-01) và một câu hỏi đọc hiểu mơ hồ (L02-01).
- Cấu trúc: mã bài tập và mã khối không trùng; tham chiếu bài tập, khối ôn lại, học liệu, rubric đều trỏ đúng; mục tiêu nào cũng có bài tập; tên và trọng tâm bài khớp bản đồ chương trình.

## 1. Bảng tổng hợp (chỉ đếm lỗi riêng của từng bài)

| Bài | Đánh giá | Nghiêm trọng (riêng) | Nhỏ (riêng) | Lỗi chung áp dụng |
|---|---|---|---|---|
| L00-01 | Cần sửa | 1 | 3 | C1 |
| L00-02 | Cần sửa | 1 | 2 | C1 |
| L00-03 | Sửa nhỏ | 0 | 1 | C1, c1, c2 |
| L00-04 | Chỉ có lỗi chung | 0 | 0 | C1, c1, c2 |
| L01-01 | Cần sửa | 1 | 1 | C1-C4, c1-c5 |
| L01-02 | Sửa nhỏ | 0 | 2 | C1-C4, c1-c5, c7 |
| L01-03 | Cần sửa | 1 | 0 | C1-C4, c1-c7 |
| L01-04 | Chỉ có lỗi chung | 0 | 0 | C1-C4, c1-c7 |
| L01-05 | Sửa nhỏ | 0 | 1 | C1-C4, c1-c7 |
| L01-06 | Sửa nhỏ | 0 | 1 | C1-C4, c1-c7 |
| L01-07 | Cần sửa | 1 | 3 | C1-C4, c1-c7 |
| L02-01 | Cần sửa | 1 | 2 | C1-C4, c1-c7 |
| L02-02 | Sửa nhỏ | 0 | 1 | C1-C4, c1-c7 |

"C" là lỗi chung nghiêm trọng, "c" là lỗi chung nhỏ.

## 2. Lỗi chung nghiêm trọng

**C1. Trẻ chưa biết đọc không làm theo được hướng dẫn.** Cả 13 bài. Mức: Nghiêm trọng.
- Sai gì: đề bài, hướng dẫn, gợi ý, câu hỏi đọc hiểu đều là chữ. Danh mục âm thanh chỉ có tên chữ, âm, từ, câu, đoạn; **không có mục nào đọc hướng dẫn**. Ví dụ `EX-L00-01-02` bắt trẻ đọc "At the left / At the right / In the middle"; `EX-L01-01-01` "From left to right" ở bài dạy 4 chữ đầu tiên. Câu hỏi "What / Where / Who / Why" (ví dụ `EX-L01-07-15`) dùng mã chưa dạy.
- Đề xuất: thêm âm thanh đọc mọi đề, lựa chọn bằng chữ và câu hỏi (kèm nút nghe lại), hoặc ghi rõ trong bài là người lớn đọc cho trẻ.

**C2. Ký hiệu phiên âm IPA hiện cho trẻ.** L01-01 đến L02-02. Mức: Nghiêm trọng.
- Sai gì: đề và phản hồi có "/s/", "/ɪ/", "/ʌ/", "/ʃ/", "/tʃ/", "/ks/" (ví dụ `EX-L01-01-10`, `EX-L01-06-12`, `EX-L02-01-26`); tiêu đề khối dạy cũng vậy ("New code: a says /æ/"). Trái với `LITERACY_TEACHING_STANDARD.md` mục 2: IPA chỉ dành cho người rà soát.
- Đề xuất: thay bằng âm thanh và từ khóa ("âm đầu của *sat*").

**C3. Bài viết chính tả in sẵn đáp án.** L01-01 đến L02-02. Mức: Nghiêm trọng.
- Sai gì: đề ghi "Write these words: at, sat, pat" hoặc "Write this sentence: Tom got a dog", trong khi hướng dẫn lại nói "Listen... then write". Trẻ chỉ chép, không kiểm tra được đánh vần.
- Bài tập: `EX-L01-01-19`, `01-02-20`, `01-03-22/23`, `01-04-22/23`, `01-05-22/23`, `01-06-23/24`, `01-07-17`, `02-01-22/23`, `02-02-18/19`.
- Đề xuất: đề chỉ ghi "Nghe và viết"; từ và câu chỉ nằm trong âm thanh và đáp án cho người lớn. Câu nào chưa có mã âm thanh (các bài viết câu) thì thêm vào.

**C4. Đáp án đọc hiểu gần như luôn ở vị trí đầu.** L01-01 đến L02-02. Mức: Nghiêm trọng nếu ứng dụng không trộn thứ tự (tôi không kiểm tra ứng dụng).
- Sai gì: 29/30 câu hỏi `read_passage_answer` có đáp án `o1` (ngoại lệ: `EX-L01-02-18` câu q3). Trẻ luôn bấm lựa chọn đầu là đạt.
- Đề xuất: đảo vị trí đáp án ngay trong dữ liệu và xác nhận ứng dụng có trộn.

## 3. Lỗi chung nhỏ

| Mã | Sai gì | Đề xuất |
|---|---|---|
| c1 | Mẫu số của ngưỡng đạt trong rubric không khớp điểm tối đa: LETTER-COPY "7 of 9" (tối đa 7), S01-LETTER "6 of 8" (tối đa 7), S01-SENT "8 of 10" (tối đa 8), S02-SENT "10 of 13" (tối đa 11). Với hai rubric LETTER-COPY và S01-SENT, trẻ phải đạt điểm tuyệt đối. (Riêng S01-OWN không thể đạt, xem L01-07.) | Đặt lại ngưỡng theo đúng điểm tối đa. |
| c2 | 28 bài sắp xếp (mọi bài `ordering` trừ ba bài của L00-01) lưu mục theo đúng thứ tự ngược của đáp án: bấm từ phải sang trái là đúng, nếu ứng dụng không trộn. | Xáo thứ tự mục trong dữ liệu. |
| c3 | "Build the word: sat" in sẵn từ cần ghép, không kèm âm thanh (các bài `ordering` ghép từ, L01-01 đến L02-02). Trẻ chỉ so chữ. | Đọc từ bằng âm thanh, không in chữ (ít nhất ở phần luyện tự lập). |
| c4 | Khối "Listen: sounds, then the word" nói sẽ đọc từng âm rồi ghép, nhưng kịch bản thu `AUD-WD-*` chỉ yêu cầu đọc cả từ một lần. | Bổ sung kịch bản đọc tách âm. |
| c5 | Bài gõ từ (`fill_in`) phân biệt hoa thường: máy tính bảng tự viết hoa "Sat" sẽ bị chấm sai. | Với từ đơn, không phân biệt hoa thường. |
| c6 | Từ L01-03 trẻ phải viết câu có chữ hoa (T, J, W, S, R...) nhưng chưa bài nào dạy viết chữ hoa (L00-07 chưa soạn). | Soạn L00-07 trước, hoặc cho mẫu chữ hoa để tô. |
| c7 | "and" (cụm phụ âm cuối *nd*) dùng từ tiêu đề L01-02 và nhiều đoạn đọc, trong khi cụm phụ âm cuối được lên kế hoạch ở L02-05. Từng chữ đều đã dạy nên không phải lỗi mã, nhưng trẻ chưa được tập ghép cụm. | Dạy riêng "and" hoặc ghi chú cho người dạy. |

## 4. Lỗi riêng từng bài

### L00-01
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L00-01-01`, `EX-L00-01-09` | Nghiêm trọng | "Which one is print?" có lựa chọn "a picture of a dog / cat" viết bằng **chữ**. Cả hai lựa chọn đều là chữ in, nên câu hỏi mâu thuẫn. | Lựa chọn 1 là hình thật, lựa chọn 2 là từ. |
| `EX-L00-01-04`, `-07`, `-12` | Nhỏ | Lựa chọn xếp đúng thứ tự trong câu (đáp án luôn là đầu hoặc cuối), lại có chữ hoa hoặc dấu chấm lộ đáp án. | Cho trẻ chạm thẳng vào từ trên dòng in, hoặc trộn lựa chọn. |
| `EX-L00-01-11` | Nhỏ | "Stop reading" cũng đúng nếu đó là dòng cuối cùng. | Ghi "Còn một dòng nữa bên dưới" trong đề. |
| `EX-L00-01-08` | Nhỏ | "On a printed page" nhưng không có trang in hay học liệu nào đi kèm. | Thêm phiếu in. |

### L00-02
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `BL-L00-02-02` | Nghiêm trọng | Dạy rằng một chữ cái là "one shape", còn từ là "letters together" (nhiều chữ). Theo đó "a", "I" không phải từ, nhưng `EX-L00-02-07` và `-14` lại tính "A" là một từ. Trẻ đang học phân biệt chữ và từ sẽ rối. | Nói thêm: "Có từ chỉ gồm một chữ, như *a* và *I*." |
| `BL-L00-02-04` | Nhỏ | "Move to the next space and say two": phải chỉ vào từ tiếp theo, không phải khoảng trắng. | "Move to the next word". |
| `EX-L00-02-09` | Nhỏ | Câu mẫu "The mat sat." vô nghĩa, trái với định nghĩa câu nói một ý trọn vẹn. | Đổi thành "The cat sat." |

### L00-03
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `x_known_gaps` | Nhỏ | Ghi 2 bài nghe không chạy được; thực tế 4 (`EX-L00-03-05`, `-06`, `-07`, `-14`). | Sửa số. |

### L00-04
Không thấy lỗi riêng.

### L01-01
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L01-01-07` | Nghiêm trọng | Nối s, a, t, p với pat, tap, at, sat theo yêu cầu "từ có âm của chữ". Có **4 cách nối đúng** (a, t, p nằm trong nhiều từ), nhưng chỉ chấp nhận 1. | Đổi yêu cầu thành "nối với từ bắt đầu bằng âm đó" và chọn bộ từ có một nghiệm (ví dụ sat, at, tap, pat). |
| `EX-L01-01-17` | Nhỏ | "Who sat?" với "Pat / at / tap": chỉ một lựa chọn là tên riêng viết hoa. | Chấp nhận là bài làm quen, hoặc chuyển sang chọn hình. |

### L01-02
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `BL-L01-02-13` | Nhỏ | "Dan did nap." là tiếng Anh gượng. | "Dan had a nap" chưa đọc được ở bài này; có thể dùng "Dan sat and sat." hoặc bỏ câu và câu hỏi q3. |
| `AUD-WD-a` | Nhỏ | Kịch bản chỉ ghi "Say the word 'a'"; người thu có thể đọc /eɪ/ (tên chữ) trong khi bài dạy /ə/. | Ghi rõ /ə/ trong kịch bản. |

### L01-03
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `BL-L01-03-13` (tiêu đề "Tom's pets") | Nghiêm trọng | Dấu lược chưa dạy (dự kiến L05-09), "s" trong *Tom's* đọc /z/ (L01-07 mới dạy), và *pets* có "e" (L01-04 mới dạy). | Đổi thành "Tom and a dog". |

### L01-04
Không thấy lỗi riêng.

### L01-05
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L01-05-14` | Nhỏ | Đáp án "Jim and Jen go to the **bus**", ngay sau đó đoạn đọc nói "Jen and Jim go to a **log**". | Đổi câu luyện để không đụng nội dung đoạn đọc. |

### L01-06
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `BL-L01-06-14` | Nhỏ | "Zed" xuất hiện đột ngột, "We can go" không rõ ai nói. | Giới thiệu Zed trước, ghi ai nói. |

### L01-07
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L01-07-18`, rubric `RUB-S01-OWN` | Nghiêm trọng | Ngưỡng đạt "9 of 12" nhưng rubric tối đa **8 điểm**: không trẻ nào đạt được. | Ví dụ "6 of 8". |
| `EX-L01-07-18` | Nhỏ | "Viết câu của riêng em" nhưng bốn từ cho sẵn chỉ ghép được một câu hợp lý, vừa gõ ở `EX-L01-07-14`. | Cho ngân hàng từ rộng hơn. |
| Mục tiêu 3 | Nhỏ | Ghi "ten-sentence story", đoạn "Rex and the mud" có 11 câu. | Sửa số. |
| `EX-L01-07-09` | Nhỏ | Phản hồi ghi *is* và *his* cùng kết thúc bằng "(i-s)", không nhắc "s" đọc /z/ đúng ở bài đang dạy điều đó. | "Hai từ cùng kết thúc bằng âm i-z (viết là is)", kèm âm thanh. |

### L02-01
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L02-01-21` câu q3 | Nghiêm trọng | "Where is the fish at the end?" Đoạn đọc kết thúc bằng Mom và Chad lên **van**, nên "in the van" (có trong lựa chọn) cũng hợp lý như "in the dish". | Đổi câu hỏi: "Where did she get the fish?" hoặc "What is the fish in?" và bỏ lựa chọn "van". |
| `EX-L02-01-03`, `-04`, `-24`, `-05` | Nhỏ | Gọi "sh", "ch" là "letter" ("Which letter...", "The letter sh"), trái với bài dạy hai chữ một âm. | "Which letters...", "The letters sh". |
| `BL-L02-01-11` | Nhỏ | "Chad did chat and chat." gượng. | "Chad had a chat with Mom." (kiểm tra lại mã nếu dùng "with": chưa dạy "th"; nên viết "Chad and Mom had a chat."). |

### L02-02
| Vị trí | Mức | Sai gì | Đề xuất |
|---|---|---|---|
| `EX-L02-02-03` | Nhỏ | "Match the letter and the word" cho ck, ff, ll, ss, zz (mỗi mã hai chữ). | "Match the letters and the word". |

## 5. Cách kiểm tra GPC

Tôi viết script riêng: tách từ thành mã chữ, đối chiếu với thứ tự dạy trong `gpc_progression.json` và danh sách từ đặc biệt, gắn cờ mã chưa dạy, cụm phụ âm, "s" đọc /z/, dấu lược; rồi đọc lại từng cờ bằng mắt. Phạm vi: đoạn đọc, tiêu đề đoạn, ví dụ, lựa chọn, mục sắp xếp, câu hỏi và đáp án gõ của L01-01 đến L02-02. Đề bài và phản hồi được coi là lời giáo viên theo quy tắc hiện có. Stage 00 không yêu cầu giải mã nên không chạy kiểm tra này.

## 6. Những gì tôi không kiểm tra được

- **Không có âm thanh** (chỉ có kịch bản): không kiểm tra được phát âm, và mọi bài nghe chưa chạy được.
- **Không có hình ảnh** (chỉ có mô tả): không kiểm tra được hình có khớp nội dung.
- **Không có chuyên gia** đọc viết, ngữ âm hay trẻ học thử. Nhận xét về sư phạm và độ tự nhiên của câu là đánh giá của AI.
- Không đánh giá tương thích với ứng dụng (người khác làm), nên C4, c2, c5 cần đối chiếu với cách ứng dụng hiển thị và chấm.
- Không đối chiếu nguồn tham khảo bên ngoài.
