# Checkpoint làm việc tự động – English Teacher

Hiệu lực: đến 07:00 ngày 25/12/2026 (giờ Việt Nam). Cập nhật mỗi giờ. Mục mới nhất nằm trên cùng.

## Mốc 29. Phim: cây đứng yên, mặt đủ khi quay ngang, khỉ tuột cây với diều trên tay, diều có dây (31/12/2026)

Theo góp ý của CEO sau khi xem trang. CEO cũng nhận xét giọng nhân vật đã tốt hơn, giữ nguyên bộ giọng.

- **Cây:** máy quay đứng yên suốt cảnh trèo cây. Cây, nhà, núi, lâu đài không còn nảy khi xuất hiện, không nhún nhảy.
- **Mặt khi quay ngang:** mắt nằm trên mặt cầu của đầu, mắt xa hẹp dần rồi khuất, không bị cắt; mõm nhô ra tròn. Đã xem cả 60 nhân vật ở 6 góc.
- **Khỉ:** với lấy diều ngay trên cây, một tay ôm thân cây, một tay cầm diều, tuột thẳng xuống rồi mang lại cho sư tử.
- **Dây diều:** dây dài, đung đưa, sư tử cầm một đầu; khi tuột tay thì dây bay theo diều. Hai phim có diều của app tiểu học cũng có dây.
- **Sửa thêm:** đồ cầm trên tay không nhấp nháy khi đổi tay; tua thẳng tới một cảnh không còn hiện hai món đồ giống nhau.
- **Kiểm tra:** xem lại hình mọi cảnh của 136 phim, không lỗi trang; tua thẳng tới từng cảnh có đồ cầm tay của mọi phim, không lỗi. Chưa thử trên điện thoại thật.

## Mốc 28 – 27/12/2026 (giờ Việt Nam)

- **CEO góp ý lần ba, đã làm ở hai app trẻ em:**
  - **Nhạc chào đầu bài:** sáu bài nhạc thu bằng nhạc cụ mẫu, vang lên ngay khi bấm vào bài, có tiếng trẻ cùng hô "Hey!", "Hello!", "Yay! Let's go!" (`apps/learn/tools/music.py`, `apps/learn/audio/music`). Nhạc nền của trang chủ, phim và truyện cũng thu lại.
  - **Giọng nhân vật trong phim:** 12 giọng trẻ em mới thay toàn bộ gần 1.300 câu của các con vật và trẻ em. Vai người lớn giữ giọng người lớn (`apps/learn/tools/kidvoice.py`, `kidpick.py`, `voices/`).
  - **Phim:** nhân vật quay nghiêng, quay lưng, nhìn nhau và nhìn vật được nhắc tới, cầm đồ trên tay, leo trèo, nằm, ngồi. Máy quay có toàn cảnh, hai người, cận mặt, qua vai, cận đồ vật và đi theo nhân vật (`apps/learn/js/scene.js`, `motion.js`).
  - **Hình khớp lời:** xem lại từng cảnh của 96 phim và 40 phim, sửa hơn 270 dòng dàn cảnh. Phim con diều viết lại theo ý CEO: diều mắc trên cây, khỉ trèo lên lấy xuống cho sư tử.
  - **Điện thoại:** khung phim giữ đúng tỉ lệ nên vật ở trên cao không bị lơ lửng; nhân vật tự đứng giãn ra khi chật.
- **Nguồn và giấy phép:** giọng trẻ em làm bằng Qwen3-TTS (Apache 2.0) từ giọng do máy tạo theo mô tả, không lấy từ trẻ thật nào. Tiếng nhạc cụ: FluidR3 GM (MIT) qua FluidSynth. Giai điệu viết riêng cho app. Tất cả là bản nháp, cần người nghe duyệt.
- **Đã kiểm tra:** máy nghe lại từng câu, mọi câu khớp từ 0,85 trở lên. Nhạc chào phát liên tục ở cỡ điện thoại và máy tính. Tua, lùi, nghe lại, dừng trong phim. Người học tự động đi hết bài của năm app (96, 40, 30, 33, 28 bài và 4 đề), không lỗi trang. Mở menu ở cả năm app trên bản trang chạy tại chỗ.
- **Chưa kiểm tra:** người bản ngữ và trẻ em nghe thử giọng mới, micro thật, điện thoại thật, Firefox.
- **Trạng thái nội dung:** vẫn là NHÁP. Không merge, không phát hành production. **Trang dùng thử:** CEO cho phép đẩy bản này lên ngày 31/12/2026. Lần sau vẫn cần CEO cho phép.

## Mốc 27 – 27/12/2026 (giờ Việt Nam)

- **CEO góp ý lần hai, đã làm ở hai app trẻ em (Xưởng chữ cái và Đoàn Tàu Nói):**
  - Đầu bài: màn chào có nhạc, nhân vật nhảy múa, mỗi lần một kiểu (`apps/learn/js/hello.js`).
  - Giọng hướng dẫn tiếng Việt chậm hơn 15% và nghỉ 1 giây giữa hai câu.
  - Giọng hướng dẫn luân phiên theo bài: bài lẻ dùng giọng cũ, bài chẵn dùng giọng Thái Sơn (`apps/learn/tools/voice2.py`, bộ VieNeu-TTS v3 Turbo, giấy phép Apache 2.0, chạy tại chỗ).
  - Phim: nhân vật nhỏ tuổi có giọng trẻ em; phụ đề tiếng Anh và tiếng Việt; thanh tua, câu trước, nghe lại, dừng, câu sau; tên phim hai thứ tiếng và hình chủ đề của phim (`apps/learn/js/film.js`, `apps/learn/content/titles.txt`).
  - Từ đang đọc sáng lên theo đồng hồ của chính âm thanh, không chạy trước.
  - Khẩu hình: hình nhìn nghiêng và nhìn trước, có môi, răng, lưỡi, hơi và cổ họng, chuyển động theo âm (`apps/learn/js/mouth.js`). Có trong bước dạy âm, từ mới của Đoàn Tàu Nói, khi nói chưa đúng và ở Bảng khẩu hình trong mục Ôn.
  - Nhân vật xoay người theo hướng đi và quay mặt vào nhau khi nói chuyện.
- **Phương án:** hình khẩu hình vẽ theo mô tả phổ biến về cách tạo âm tiếng Anh Mỹ. Đây là NHÁP, cần chuyên gia phát âm xem trước khi dùng chính thức.
- **Âm thanh:** cả hai giọng hướng dẫn và giọng nhân vật đều là giọng máy, bản nháp. Giọng trẻ em làm bằng cách nâng cao độ và thu nhỏ giọng người lớn, không lấy giọng của trẻ thật.
- **Đã kiểm tra:** người học tự động đi hết bài của cả năm app (96, 40, 30, 33, 28 bài và 4 đề), không lỗi trang, không thiếu tiếng; tua, nghe lại, dừng trong phim ở cỡ điện thoại và máy tính; hai giọng hướng dẫn đúng thứ tự bài và nghỉ hơn 1 giây giữa hai câu; xem hình khẩu hình của từng âm.
- **Còn hạn chế:** máy nghe lại chưa nhận ra chắc chắn vài chục tiếng rất ngắn của hai giọng hướng dẫn và một số âm tiết ghép tự đặt; 33 tiếng, chủ yếu là âm tiết ghép, chưa đạt nên app bỏ qua, không phát.
- Trang đánh số phiên bản cho mỗi tệp để máy không trộn bản cũ và bản mới.
- **Trang dùng thử:** CEO cho phép đẩy bản này lên trang dùng thử ngày 2026-12-27.
- **Chưa kiểm tra:** giọng thật qua micro, điện thoại thật, giáo viên, người học thật.
- **Trạng thái nội dung:** vẫn là NHÁP. Không merge, không phát hành production.

## Mốc 26 – 27/12/2026 (giờ Việt Nam)

- **CEO góp ý sau khi dùng thử, đã làm:**
  - Lời khen: vài chục đến hơn trăm câu mỗi app, chọn theo tình huống (nghe, đọc, viết, thử lại, xong bài), không lặp hai lần liền. Nội dung ở `apps/*/content/*praise.txt`.
  - Phim: viết lại 96 phim của Xưởng chữ cái và bỏ lời dẫn trong 40 phim của Đoàn Tàu Nói. Nhân vật tự nói với nhau bằng tiếng Anh, có phụ đề tiếng Việt. Câu tiếng Anh chỉ hiện chữ khi con đã học đủ âm để đọc. Kịch bản ở `apps/learn/content/films.txt`.
  - Nhân vật: 52 nhân vật vẽ đủ thân (`apps/learn/js/cast.js`), dùng chung cho phim, truyện và thẻ từ. Mũ đội trên đầu nhân vật chứ không lơ lửng.
  - Tên dễ đọc hơn: Tim, Dot, Sam, Ben, cô Kim, bà Nan; giữ Pat và Chip.
  - Menu ra trang chủ và chuyển giữa năm app (`apps/learn/js/menu.js`, chỉ có trên trang web).
  - Truyện và phim chưa mở: ghi rõ mở ở bài nào, bấm vào có lời giải thích và lối tới mục Phụ huynh.
- **Lỗi tự tìm ra khi soát:** năm chặng đầu của Đoàn Tàu Nói không hiện bài nào vì tệp nội dung ghi tên chặng sai chỗ. Đã sửa; bản dựng giờ báo lỗi nếu có chặng trống. Bài 16 của app này bị dừng khi đoán bóng con vật; đã sửa.
- **Kiểm tra:** xem hình từng cảnh của 96 phim, 40 phim và 69 truyện; người học tự động đi hết bài của cả năm app (96, 40, 30, 33, 28 bài và 4 đề); mở menu ở cả năm app trên bản trang chạy tại chỗ.
- **Chưa kiểm tra:** như Mốc 24 (giọng thật qua micro, điện thoại thật, giáo viên, người học thật).
- CEO đồng ý đẩy bản của mốc này lên nhánh nguồn của GitHub Pages. Lần cập nhật sau vẫn cần CEO cho phép.
- **Trạng thái nội dung:** vẫn là NHÁP. Không merge, không phát hành production.

## Mốc 25 – 27/12/2026 (giờ Việt Nam)

- CEO yêu cầu đưa lên trang để dùng thử. `docs/index.html` là trang chung, năm app nằm trong `docs/app/`, tạo bằng `python3 apps/site.py`. Trang xem xét cũ chuyển sang `docs/review/`.
- Trang ghi rõ là bản học thử, nội dung vẫn là NHÁP, và không cho máy tìm kiếm ghi nhận.
- CEO đồng ý đẩy bản này lên nhánh `claude/nice-heisenberg-hdewu2` (nguồn của GitHub Pages). Trang đã hiện bản mới; đã kiểm tra đủ 947 tệp và mở cả năm app trên trang thật. Lần cập nhật sau vẫn cần CEO cho phép đẩy lên nhánh đó.

## Mốc 24 – 27/12/2026, 08:30 (giờ Việt Nam)

- **Đã xong, đều là bản riêng cho CEO:** chữ cái và đọc viết (96 bài, thêm chấm nói); Đoàn Tàu Nói cho tiểu học (40 bài); Nghe Nói Mỗi Ngày cho người lớn (30 bài); Ngữ Pháp và Luyện Đề cho trung học (33 bài, 2 đề); Luyện Thi TOEIC và IELTS (28 bài, 2 đề rút gọn).
- **Chấm nói:** có ở cả năm app. Báo đúng hay chưa, chỉ ra từ bị sót, điểm theo phần trăm số từ nghe ra. Quyết định ở `docs/decisions/DR-007-JUDGED-SPEAKING-AND-EXAM-COURSES.md`.
- **Âm thanh:** giọng máy, đã qua vòng máy nghe lại. Chưa có người nghe duyệt.
- **Kiểm tra:** người học tự động đi hết 96 bài chữ cái, hết các bài và đề của ba app mới trên cỡ điện thoại; thử cố ý trả lời sai; thử chấm nói bằng bộ nghe giả lập; vài bài chạy ở tốc độ thật với tiếng thật.
- **Chưa kiểm tra:** giọng người Việt thật với micro, Safari và điện thoại thật, giáo viên đọc lại nội dung, người học thật. 
- **Trạng thái nội dung:** vẫn là NHÁP. Không merge, không phát hành production.

## Mốc 23 – 26/12/2026, 22:15 (giờ Việt Nam)

- **Đã xong:** app học 96 bài có đủ hình, phim, truyện, tiếng nháp; bản riêng cho CEO đã tạo và mọi tệp khớp với repo.
- **Âm thanh:** khoảng 5900 đoạn giọng máy; 36 đoạn không đạt vòng máy nghe lại. 28 đoạn là từ không nghĩa (app bỏ qua), còn lại mời bố mẹ đọc hoặc chỉ hiện chữ. Một số câu ngắn được ghép từ các từ đã đạt. Vài từ ngắn (a, shh, nut, sit, un, ful) dùng lại tệp âm nháp trước. **Chưa có người nghe duyệt.**
- **Kiểm tra:** học trò tự động đi hết 96 bài; 11 bước của luồng dùng thật đạt; thử micro với bộ nghe giả lập (đúng, sai, im lặng, bị từ chối) đạt; phim và vài buổi học chạy ở tốc độ thật; mở được khi trình duyệt không cho lưu.
- **Chưa kiểm tra:** micro với giọng trẻ thật, Safari và máy thật, trẻ học thật, chuyên gia phonics.
- **Trạng thái nội dung:** vẫn là NHÁP. Không merge, không phát hành production.

## Mốc 22 – 26/12/2026, 17:20 (giờ Việt Nam)

- **CEO yêu cầu:** app hoàn thiện, học được ngay, trước 16:00 ngày 27/12. Cuối mỗi bài có phim. Dạy mẫu trước. Sống động cả hình và tiếng. Ghi ở `docs/decisions/DR-005-learning-app.md`.
- **Đã làm:** `apps/learn`: 96 bài, 69 truyện, 96 phim, khoảng 40 kiểu hoạt động, bản đồ, ôn tập, tủ sách, rạp phim, nhãn dán, góc phụ huynh.
- **Kiểm tra:** học trò tự động đi hết 96 bài ở cỡ 375×667, không có chỗ kẹt.
- **Đang làm:** tạo và tự kiểm khoảng 5800 đoạn tiếng, đóng gói theo bài.
- **Tiếp theo:** sửa các đoạn tiếng máy nghe không khớp, chạy thử tốc độ thật, phát hành bản riêng cho CEO, báo cáo.

## Mốc 21 – 26/12/2026

- **CEO yêu cầu:** bảng chữ cái trước, rồi quy tắc phát âm; lộ trình ghép âm, vần, từ; cách dạy của trường bản ngữ; hợp với não bộ và tâm lý theo tuổi. Ghi ở `docs/decisions/DR-003-alphabet-first-and-reading-path.md`.
- **Đã làm:** 4 bài bảng chữ cái đứng đầu (23 bài, 528 bài tập). Mỗi bài âm có thêm: ghép vần, đổi âm đầu, tự đọc từ mới, một từ mới ở phần kiểm tra. Trang đầu có “Ôn nhanh hôm nay”, “Từ con đã đọc được”, chọn tuổi. Trong bài có lời mời nghỉ.
- **Giữ nguyên:** thứ tự âm, mã bài cũ, tiến độ đã lưu, trạng thái NHÁP.
- **Kiểm tra:** 225 kiểm thử tự động đạt, 27 kiểm thử trình duyệt đạt, nội dung 0 lỗi. Đi hết 23 bài như một trẻ mới, không lỗi. Mỗi bài được làm đủ ở ít nhất một cỡ màn hình; một số bài làm thêm với câu trả lời sai và ở 320, 820, 1280 và màn ngang. Tìm thấy và sửa một lỗi cũ: trên điện thoại cao, nút che mất phần viết chữ.
- **Âm thanh nháp:** 940/952 tệp, có đủ mọi âm, tên chữ và vần. Các tệp mới chưa ai nghe.
- **Chưa kiểm:** thiết bị thật, Safari, Firefox, trình đọc màn hình, trẻ em, chuyên gia.

## Kết thúc chế độ tự chủ – 07:40, 25/12/2026 (giờ Việt Nam)

- **Bản cuối của mã và nội dung:** `15ed31c`. Commit ghi mục này chỉ đổi tài liệu.
- **Lịch tự chạy của English Teacher:** đã tắt. Không còn lịch nào của dự án này đang chạy.
- **Trạng thái:** 19 bài nháp học được từ đầu đến cuối trong bản xem thử nội bộ. **Chưa phải sản phẩm hoàn chỉnh:** chưa có chuyên gia duyệt, chưa có âm thanh chính thức, chưa thử trên máy thật hay với trẻ. Ứng dụng chính thức vẫn chỉ có dữ liệu mẫu.
- **Bằng chứng:** 211 test, 27 test trình duyệt, nội dung 0 lỗi 0 cảnh báo, 19 bài đi hết ở 390×664 và 390×844 (`docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`).
- **Còn thiếu:** 26 âm do người bản ngữ thu; 27 trong 780 câu đọc nháp; hình khẩu hình miệng; bài L00-07; phần còn lại của Stage 02 và Stage 03 đến 07.
- **Không làm:** không merge, không mở PR, không xuất bản, không duyệt nội dung, không đổi thứ tự dạy âm.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 20 – 07:24, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `99623a8`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** đo 387 màn bài tập ở cỡ iPhone khi thanh trình duyệt còn hiện (390×664) và sửa hai chỗ: cả 9 câu đếm nhịp có toàn bộ đáp án nằm dưới thanh nút; hai màn dạy viết (L00-03, L00-06) vẫn bị che khung viết. Giờ cả hai hiện trọn.
- **Còn lại, chấp nhận được:** ở câu đọc hiểu, đoạn văn đứng trước nên phải cuộn để thấy hết đáp án; vài bài nối có hàng cuối cần cuộn.
- **Kết quả kiểm tra:** cả 19 bài ở 390×664, sai hai lần: 582 bước; lỗi duy nhất là khung viết ở L00-03, đã sửa và đi lại L00-03 đến L00-06, L01-05: 0 lỗi. 211 test và 27 test trình duyệt đạt.
- **Việc tiếp theo:** báo cáo cuối lúc 07:40.
- **Vướng mắc:** như mốc 15.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 19 – 07:20, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `007ae42`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** thử bằng thao tác chạm (không phải chuột) ở cỡ iPhone khi thanh trình duyệt còn hiện (390×664), và sửa: khung viết bị thanh nút phía dưới che tới một nửa, nét viết bắt đầu ở phần bị che làm cuộn trang. Giờ chữ mẫu và nút "Xem lại" nằm một hàng, khung viết hiện trọn. Ở cỡ rất nhỏ 375×553 còn che tối đa 36 điểm ở mép dưới.
- **Kết quả kiểm tra:** kéo chữ vào ô, thanh trượt ghép âm và viết hai nét bằng chạm đều đúng; 211 test đạt; L00-05, L00-06, L00-10, L01-06, L01-08, L02-02 đi lại ở 390×664 hoặc 375×553: 0 lỗi. Bài đi thử nay tự báo nếu khung viết bị che.
- **Việc tiếp theo:** báo cáo cuối lúc 07:40.
- **Vướng mắc:** như mốc 15.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 18 – 07:16, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `c7c71e2`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** từ đặc biệt "be" được dạy ở L01-06 nhưng không bài nào dùng lại. Đã đưa vào phần tự làm của L01-08, và thêm luật kiểm tra để từ đặc biệt nào đã dạy cũng phải được gặp lại.
- **Kết quả kiểm tra:** nội dung 0 lỗi, 0 cảnh báo; 211 test đạt; cả 19 bài ở 390×844, sai hai lần: 582 bước, 0 lỗi. Giọng nháp: 753/780 tệp, vẫn thiếu 27.
- **Để chuyên gia cân nhắc, chưa sửa:** trong Stage 00, bảy chữ (c, f, i, l, o, v, x) chưa có câu "nghe tên chữ rồi chọn"; các chữ này mới được học qua ghép chữ hoa với chữ thường và thứ tự bảng chữ cái.
- **Việc tiếp theo:** báo cáo cuối lúc 07:40.
- **Vướng mắc:** như mốc 15.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 17 – 07:12, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `cc925e4`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** soi nội dung nháp bằng số liệu và sửa hai lỗi sư phạm:
  - Chữ l, z và zz chưa bao giờ được đánh vần hay viết trong cả chương trình; chữ y vắng ngay trong bài dạy nó. Đã đổi từ trong các bài ghép, nghe viết: L01-05 (log, lap), L01-06 (yes, zap), L01-08 (log, kid, zap), L02-02 (buzz, và shell để ôn lại sh). Chỉ thêm một từ mới vào danh sách từ, "shell", ghép từ âm đã dạy. Thứ tự dạy âm không đổi.
  - Hai câu hỏi đọc hiểu (L01-05, L01-06) có đáp án đúng dài gấp đôi các lựa chọn khác, trẻ đoán được mà không cần đọc. Đã viết lại lựa chọn sai.
  - Bộ kiểm tra nội dung có thêm hai luật để cả hai lỗi không quay lại (đã thử trên nội dung cũ: bắt đủ).
- **Kết quả kiểm tra:** nội dung 0 lỗi, 0 cảnh báo; 211 test đạt; bốn bài đã sửa đi lại ở 390×844, sai hai lần: 0 lỗi. Giọng nháp: 752/779 tệp, vẫn thiếu 27.
- **Việc tiếp theo:** báo cáo cuối lúc 07:40.
- **Vướng mắc:** như mốc 15. Các từ thay thế cần chuyên gia duyệt như phần nháp còn lại.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 16 – 07:04, 25/12/2026 (giờ Việt Nam)

- **CEO kéo dài chế độ tự chủ tới 07:40.** Lịch mỗi giờ đã tắt; báo cáo cuối đặt lúc 07:40.
- **Commit trước mốc này:** `f34772d`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** thử cách trẻ hay chạm thật và sửa hai lỗi:
  - Bấm đúp "Tiếp" nhảy qua hai bước, bấm đúp "Kiểm tra" bỏ mất phản hồi. Giờ nút vừa hiện ra không nhận chạm trong 0,45 giây đầu. Bàn phím không bị ảnh hưởng.
  - Khi phóng chữ gấp đôi, chữ "m" trên bàn phím chữ cái lấn sang ô bên cạnh.
- **Kết quả kiểm tra:** 211 test đạt (1 test mới); 27 test trình duyệt đạt; bài đi thử tự bấm đúp ở bài đầu mỗi lượt, và báo lỗi khi bỏ phần sửa ra; L00-01, L01-01, L01-02, L01-07, L02-02 đi lại: 0 lỗi. Nút quay lại của trình duyệt giữ đúng chỗ đang học.
- **Việc tiếp theo:** thử thêm các tình huống thật khác tới 07:40.
- **Vướng mắc:** như mốc 15.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 15 – 06:54, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `94673aa`; mốc này chỉ ghi tài liệu, mã và nội dung không đổi.
- **Việc vừa xong:** lượt kiểm tra cuối trên đúng bản `94673aa`, không mở việc mới vì sắp hết thời hạn.
- **Kết quả kiểm tra:** cả 19 bài ở 390×844, sai hai lần trước mỗi bài: 582 bước, 401 câu trả lời, 37 bài viết, 0 lỗi; 210 test đạt; kiểm tra kiểu đạt; nội dung 0 lỗi, 0 cảnh báo. 27 test trình duyệt đạt ở mốc 14, trên cùng mã này. Cả 19 bài vẫn ở trạng thái nháp.
- **Việc tiếp theo:** báo cáo cuối lúc 07:00, rồi tắt lịch tự chạy.
- **Vướng mắc:** 27 tệp âm chưa có (người lớn đọc thay); chưa thử trên máy thật, chưa có chuyên gia duyệt, chưa thử với trẻ.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 14 – 06:31, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `c5b9d4e`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** đi thử bốn bài với giao diện tiếng Anh (chưa làm lần nào) và sửa hai lỗi thật:
  - Bài nối có lúc bày hai cột thẳng hàng với đáp án (thấy ở L02-01, L00-02 cũng bị ở lượt sau). Giờ ứng dụng không bao giờ bày sẵn đáp án.
  - Ở bước viết, nếu máy không lưu được thì người học không có nút để đi tiếp. Giờ có nút "Bỏ qua" cạnh nút lưu lại.
- **Kết quả kiểm tra:** 210 test đạt (2 test mới, đã thử bỏ từng phần sửa thì test báo lỗi); 27 test trình duyệt đạt; đi lại L02-01, L00-02, L00-10 ở 390×844, sai hai lần: 0 lỗi. Giao diện tiếng Anh: không sót chữ tiếng Việt ngoài dải báo nháp ở L00-01, L00-08, L01-05, L02-01 và sáu trang ngoài bài học.
- **Việc tiếp theo:** báo cáo cuối lúc 07:00.
- **Vướng mắc:** như mốc 11.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 13 – 05:55, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `17bae41`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** dựng lại từ đầu trên một bản sao mới lấy từ GitHub, chỉ dùng các lệnh trong `README.md`: cài thư viện, kiểm tra, dựng ứng dụng chính thức, sinh lại 19 bài nháp, dựng bản xem thử. Tất cả chạy được; bài sinh lại giống hệt bản trong repo; bản xem thử dựng ra trùng tên tệp với bản đang dùng.
- **Kết quả kiểm tra (trên bản sao mới):** 208 test đạt; 27 test trình duyệt đạt; nội dung 0 lỗi, 0 cảnh báo; giấy phép thư viện đạt; `npm ci` báo 0 lỗ hổng đã biết. Bản chính thức chỉ có dữ liệu giả, không có câu nào của bài nháp.
  - Mọi trang ngoài bài học (trang chủ, chặng, ôn lại, tìm, người lớn, trang không tồn tại) ở 320 và 1280 điểm: không tràn ngang, không lỗi.
- **Việc tiếp theo:** báo cáo cuối lúc 07:00.
- **Vướng mắc:** như mốc 11. Việc dựng lại này do chính người làm chạy, chưa phải người kiểm tra độc lập.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 12 – 04:57, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `f3e675e`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** đi các bài trên cỡ điện thoại nhỏ nhất (320×568) lần đầu và sửa những gì hỏng:
  - Khung gợi ý che các lựa chọn, có bài không chạm tiếp được (L00-01). Giờ khung thấp hơn trên màn hình nhỏ, và bài tự cuộn lên để thấy lựa chọn phía trên gợi ý.
  - Hàng vòng tròn đếm âm tràn ngang màn hình; các nút giai đoạn quá hẹp và nhãn bị cắt.
  - Giọng đọc dừng khi chuyển sang ứng dụng khác hoặc khóa máy.
- **Kết quả kiểm tra:** 208 test đạt; 27 test trình duyệt của ứng dụng chính thức đạt; cả 19 bài ở 320×568, trả lời sai hai lần trước: 0 lỗi; đi lại vài bài ở 375×553, 390×844, 844×390, 1280×860: 0 lỗi. Đều là trình duyệt giả lập, chưa có máy thật.
- **Việc tiếp theo:** chỉ sửa lỗi thật nếu tìm thấy; báo cáo cuối lúc 07:00.
- **Vướng mắc:** như mốc 11.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 11 – 03:56, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `bd38f35`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:**
  - Thử ứng dụng khi trình duyệt không cho lưu (không có bộ nhớ, bị từ chối, đầy bộ nhớ): bài học vẫn chạy, nhưng lời báo tiến độ sẽ mất chỉ nằm ở cuối trang chủ và trang Ôn lại. Giờ có lời báo rõ ở đầu trang chủ và ngay trước nút bắt đầu bài.
  - Khi mở bài, ứng dụng xin trình duyệt giữ lâu dài phần tiến độ đã lưu. Trình duyệt có quyền từ chối; không có gì được gửi ra ngoài.
- **Kết quả kiểm tra:** 207 test đạt; 27 test trình duyệt của ứng dụng chính thức đạt.
- **Việc tiếp theo:** chỉ sửa lỗi thật nếu tìm thấy; báo cáo cuối lúc 07:00.
- **Vướng mắc:** Safari có thể tự xóa dữ liệu của trang lâu không mở (theo tài liệu của Safari là khoảng 7 ngày sử dụng trình duyệt); chưa thử được trên máy Apple thật. Cách giữ an toàn hiện có là nút xuất tiến độ; ứng dụng chưa có nhập lại (đã khóa "để sau"). 27 trong 778 câu đọc chưa có tệp đạt kiểm tra.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 10 – 02:57, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `f780926`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:**
  - Ba câu ở phần kiểm tra cuối bài (L01-01, L02-01, L02-02) trùng hoàn toàn với câu đã luyện trong cùng bài, nên chỉ đo trí nhớ. Đã đổi. Bộ kiểm tra nội dung trước đây bỏ sót vì chỉ so khi thứ tự lựa chọn giống nhau; giờ so cả khi khác thứ tự.
  - Đọc lại toàn bộ cặp câu Anh – Việt của phần bài tập: không thấy câu sai nghĩa cần sửa. Đây là tự rà, chưa thay được người duyệt.
  - Đo vị trí đáp án đúng trên màn hình của các câu chọn một: 77, 101 và 80 câu ở ô thứ nhất, hai, ba. Không đoán được bằng cách chạm mãi một ô, không cần sửa.
  - Đối chiếu mục tiêu với bài tập: mục tiêu nào của 19 bài cũng có ít nhất một bài tập.
- **Kết quả kiểm tra:** 204 test đạt; nội dung 0 lỗi, 0 cảnh báo; đi lại 3 bài đã sửa trên cỡ điện thoại, trả lời sai trước: 0 lỗi.
- **Việc tiếp theo:** chỉ sửa lỗi thật nếu tìm thấy; báo cáo cuối lúc 07:00.
- **Vướng mắc:** 27 trong 778 câu đọc chưa có tệp đạt kiểm tra, người lớn đọc thay.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 9 – 01:59, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `9a76d74`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:**
  - Phiếu duyệt từng bài (`docs/curriculum/review/lessons/`) giờ trình bày đúng những gì trẻ gặp: câu nghe được, thứ hiện trên màn hình, âm được phát, các lựa chọn, đáp án, gợi ý, giải thích. Dưới mỗi câu tiếng Anh có dòng tiếng Việt nháp, để người duyệt kiểm cả bản dịch. Trước đó phiếu không có dòng tiếng Việt nào.
  - Đọc lại 414 bài tập trên phiếu mới và sửa lỗi tìm thấy:
    - Stage 02 dặn trẻ "nói âm của từng chữ" trong khi sh, ch, ck, ll là hai chữ một âm. Đã đổi thành "nhìn các chữ và nói từng âm"; bộ kiểm tra nội dung báo lỗi nếu viết sai như vậy lần nữa.
    - "The word is fox. It has 3 sounds." sai, vì chữ x là hai âm liền nhau. Đã sửa.
    - Hai câu điền từ có phương án sai mà vẫn hợp nghĩa ("The hen sat in the pan", "The fish is in the dip"). Đã thay phương án.
  - Tám câu đọc mới có tệp giọng máy nháp.
- **Kết quả kiểm tra:** 204 test đạt; nội dung 0 lỗi, 0 cảnh báo; đi lại 4 bài đã sửa trên cỡ điện thoại, cả trả lời đúng và trả lời sai: 0 lỗi. Test trình duyệt của ứng dụng chính thức không chạy lại vì mã ứng dụng không đổi.
- **Việc tiếp theo:** chỉ sửa lỗi thật nếu tìm thấy; báo cáo cuối lúc 07:00.
- **Vướng mắc:** 27 trong 777 câu đọc chưa có tệp đạt kiểm tra, người lớn đọc thay. Còn lại như mốc 6.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 8 – 01:12, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `4586e35`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:**
  - Đi hết 19 bài như một người học mới trong cùng một trình duyệt, có nghỉ giữa bài và tải lại trang (`tools/draft-import/journey.mjs`): 0 lỗi sau khi sửa.
  - Sửa từ lượt đi đó: bài cuối chặng dẫn sang chặng sau; chặng còn bài chưa soạn không bị ghi là "Đã học xong"; trang chủ không còn hiện nhầm bài đầu tiên trong lúc đọc tiến độ.
  - Rà mã màn hình học: tì tay lên máy tính bảng không còn làm rối nét viết; ô chữ thả ra ngoài không còn dính trên màn hình; làm lại một bước từ cuối bài thì quay về cuối bài.
  - Mọi gợi ý và lời giải thích có dòng tiếng Việt cho người lớn (bản dịch nháp, chưa ai duyệt). Bộ kiểm tra nội dung báo lỗi nếu thiếu dòng nào.
  - Chỗ trống trong câu được vẽ thành dòng kẻ, không còn là dấu gạch dưới bị ngắt dòng.
- **Kết quả kiểm tra:** 204 test đạt; 27 test trình duyệt đạt; nội dung 0 lỗi, 0 cảnh báo; đi 7 bài ở 3 cỡ màn hình: 0 lỗi.
  - Chỉ dùng bàn phím đi hết L01-01: tới được mọi nút, không chỗ nào mất dấu con trỏ. Chưa thử với trình đọc màn hình thật.
  - Đọc lại lời dẫn và lời giải thích tiếng Việt; sửa cách gọi "cái vòm" cho thống nhất.
  - Máy tính bảng: bỏ cách phóng to bằng `zoom` vì có thể làm lệch nét viết trên iPad; đặt cỡ trực tiếp. Chưa thử được trên iPad thật.
- **Việc tiếp theo:** không còn việc lớn nào làm được mà không cần phê duyệt; chu kỳ sau chỉ sửa lỗi thật nếu tìm thấy, rồi báo cáo cuối lúc 07:00.
- **Vướng mắc:** như mốc 6.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 7 – 01:00, 25/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `6ac5361`; mốc này được ghi trong commit kế tiếp.
- **Gián đoạn:** phiên làm việc bị hệ thống tạm dừng từ 22:49 đến 00:53. Hai chu kỳ giờ rơi vào khoảng đó nên không có việc mới. Không mất dữ liệu.
- **Việc vừa xong:**
  - Trang "Ôn lại" theo từng bài: đã luyện gì, lần gần nhất ra sao, chạm một lần để làm lại đúng bài tập đó. Trước đây là bảng mã bài tập và giờ quốc tế.
  - Tìm bài bằng tên tiếng Việt, gõ không dấu cũng được.
  - Máy tính bảng: chữ, ô và dòng kẻ lớn hơn. Điện thoại xoay ngang: sửa lỗi ô gợi ý che mất đáp án.
  - Đọc lại từng câu của sáu bài mới; đổi một từ nhiễu có thể hiểu là đúng ở L01-08.
  - Phiếu duyệt mã âm cho phần còn lại của Stage 02 (`docs/decisions/PROPOSAL-003-stage-02-codes.md`).
- **Kết quả kiểm tra:** 199 test đạt; 27 test trình duyệt đạt; đi bài ở 5 cỡ màn hình: 0 lỗi.
- **Việc tiếp theo:** tập đi hết lộ trình như một người học mới, từ bài đầu tới bài cuối trong cùng một trình duyệt; sửa những gì tìm thấy.
- **Vướng mắc:** như mốc 6.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 6 – 22:48, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `dcb57e9`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:**
  - Sáu bài nháp mới, đúng tên và thứ tự trong bản đồ đã có, không thêm mã âm: L00-05, L00-06 (viết chữ thường), L00-08, L00-09 (chơi với âm, chỉ nghe), L00-10, L01-08 (ôn và kiểm tra cuối chặng). Tổng 19 bài, 414 bài tập, tất cả là nháp.
  - Kiểu màn hình mới cho trẻ chưa biết đọc: chọn tranh nghe được, đếm nhịp, nhóm tranh cùng vần.
  - Mọi bài mở đầu bằng phần ôn bài cũ.
  - Trang "Người lớn": cách đi cùng con qua một bài.
  - Sửa lỗi: tệp âm hỏng hoặc mất mạng từng bị bỏ qua, làm từ nghe thiếu một âm. Nay ứng dụng dừng và báo.
  - Tài liệu bàn giao đã theo hiện trạng.
- **Kết quả kiểm tra:** 195 test đạt; 27 test trình duyệt đạt; 19 bài đi hết trên điện thoại giả lập: 0 lỗi. Chi tiết: `docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`.
- **Việc tiếp theo:** đọc lại từng câu của sáu bài mới; tách dữ liệu bài theo chặng để trang mở nhanh khi có nhiều bài.
- **Vướng mắc:** các bài còn lại của Stage 02 và Stage 03 đến 07 cần duyệt thứ tự mã âm. 27 âm chưa có tệp đạt kiểm tra, người lớn đọc thay.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 5 – 22:23, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `ef0254e`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** thực hiện quyết định CEO về âm thanh (DR-002): kịch bản thu 26 âm, phiếu thu, phiếu duyệt của chuyên gia, điều khoản quyền sử dụng (nháp, chờ luật sư), công cụ kiểm tra và nhập bản thu, chốt chặn để giọng máy không thể thành âm thanh chính thức.
- **Kết quả kiểm tra:** 190 test đạt; 6 test của công cụ thu âm đạt; 27 test trình duyệt đạt; đi lại 4 bài (L00-03, L01-01, L01-04, L02-01): 0 lỗi. Nội dung và màn hình bài học không đổi.
- **Việc tiếp theo:** tốc độ tải trang trên mạng chậm; hướng dẫn ngắn cho người lớn đi kèm; rà tài liệu bàn giao.
- **Vướng mắc:** chưa có người thu, chuyên gia, luật sư; repo đang công khai nên không được chứa hợp đồng, tên người hay bản thu gốc.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 4 – 22:02, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `bc49071`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** đọc lại từng câu của 13 bài và sửa: ba câu hỏi đọc hiểu dễ hiểu sai (L01-06, L01-07, L02-01); câu phản hồi không viết hoa đầu câu; gợi ý và bài viết nhắc "chấm xanh" ở màn không có chấm. Bộ kiểm tra nội dung nay tự bắt lỗi viết hoa và lỗi chấm xanh trong bài tập. Thứ tự âm và từ giải mã không đổi.
- **Kết quả kiểm tra:** 185 test đạt; 13 bài đi hết trên máy tính và điện thoại: 0 lỗi; 27 test trình duyệt đạt (chạy trước khi thêm chấm xanh vào kiểu hiển thị).
- **Việc tiếp theo:** hiệu năng tải trang trên mạng chậm; tập huấn ngắn cho người lớn đi kèm; rà tài liệu bàn giao.
- **Vướng mắc:** 19 âm chưa có tệp đạt kiểm tra, trong đó 8 âm đơn. Chưa thử trên điện thoại thật, chưa thử với trẻ.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 3 – 21:56, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `4614732`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** bản xem thử riêng tư đã lên (chỉ chủ tài khoản mở được); rà mã và sửa: bài bỏ qua được mời làm lại ở cuối bài, phần kiểm tra không còn gợi ý, nhãn đếm bài tập nói đúng mức, kéo thả ổn định hơn, phím Enter dùng được khi gõ từ, một gợi ý chưa trúng ở L02-02.
- **Kết quả kiểm tra:** 185 test đạt; 13 bài đi hết sau khi sửa mã, 2 bài Stage 02 đi lại sau khi sửa gợi ý: 0 lỗi. Test trình duyệt của ứng dụng chính thức: 27 đạt ở mốc 2, chưa chạy lại sau lần sửa này.
- **Việc tiếp theo:** chạy lại test trình duyệt; rà nội dung 10 bài còn lại từng câu một.
- **Vướng mắc:** 19 âm chưa có tệp đạt kiểm tra, trong đó 8 âm đơn. Chưa thử trên điện thoại thật.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 2 – 21:55, 24/12/2026 (giờ Việt Nam)

- **Commit trước mốc này:** `e434038`; mốc này được ghi trong commit kế tiếp.
- **Việc vừa xong:** toàn bộ luồng học cho 13 bài nháp; giọng máy nháp 575/594 tệp; trang chủ và trang chặng mới; bản xem thử đóng gói; tài liệu audit, kiến trúc trải nghiệm, trạng thái từng mục của bản rà soát.
- **Kết quả kiểm tra:** 183 test đạt; 27 test trình duyệt đạt; đi hết 13 bài trên máy tính và điện thoại: 0 lỗi (`docs/qa/TEACHING_FLOW_TEST_EVIDENCE.md`).
- **Việc tiếp theo:** đưa bản xem thử lên đường dẫn riêng tư; tự rà soát mã và nội dung lần cuối; sửa những gì tìm thấy.
- **Vướng mắc:** 19 âm chưa có tệp đạt kiểm tra, trong đó 8 âm đơn (i, e, u, m, n, f, h, ch). Cần giọng người.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Mốc 1 – 21:20, 24/12/2026 (giờ Việt Nam)

- **Commit khi ghi:** xem `git log` của nhánh `claude/practical-faraday-op76dj` tại thời điểm này.
- **Việc vừa xong:**
  - Đưa bài nháp ra khỏi `content/` sang `content-drafts/` (kiểm tra "chỉ dữ liệu giả trong content/" xanh trở lại).
  - Sửa 13 bài nháp ngay trong bộ sinh: bỏ ký hiệu phiên âm khỏi mọi chữ trẻ thấy, không in đáp án trước khi trẻ làm, mọi hướng dẫn có lời đọc và nghĩa tiếng Việt cho người lớn, sửa các lỗi trong REVIEW_13_LESSONS.
  - Bộ kiểm tra nội dung có thêm luật để các lỗi đó không quay lại.
  - Schema 1.1 (chỉ thêm trường tùy chọn), bộ chuyển đổi không còn bỏ mất giai đoạn, gợi ý, bài viết.
  - Giao diện mới: trang chủ, trang chặng, bài học toàn màn hình.
- **Kết quả kiểm tra:** bộ kiểm tra nội dung 0 lỗi; test nhập bản nháp 13/13 đạt; bộ test giao diện đang được cập nhật theo màn hình mới.
- **Việc tiếp theo:** âm thanh nháp, cập nhật test, đi hết 13 bài trên máy tính và điện thoại, bản xem thử.
- **Vướng mắc:** chưa có người nghe duyệt âm thanh; chưa có hình khẩu hình miệng.
- **Chờ CEO quyết định:** xem mục cuối tệp.

## Quyết định chờ CEO

1. ~~Nguồn giọng đọc chính thức.~~ **Đã quyết định 24/12:** người bản ngữ Mỹ có kinh nghiệm dạy phonics thu, chuyên gia độc lập duyệt (DR-002). Còn chờ CEO: người thu, chuyên gia, luật sư, ngân sách; và repo có tiếp tục công khai khi chứa bản ghi không.
2. Lời hướng dẫn nói bằng tiếng Anh (đang làm) hay tiếng Việt.
3. Người duyệt chuyên môn cho 19 bài nháp, và duyệt mã âm cho phần còn lại của Stage 02. Phiếu trả lời đã sẵn: `docs/decisions/PROPOSAL-003-stage-02-codes.md`. Chưa duyệt thì chưa soạn tiếp.
4. Cho phép bài tự viết (FR-04) trong ứng dụng chính thức, và mức đạt của các bảng tiêu chí.
5. Kiểu chữ viết tay (đang dùng chữ in đứng, a và g một tầng). Bài L00-07 (viết chữ hoa) chờ quyết định này.
