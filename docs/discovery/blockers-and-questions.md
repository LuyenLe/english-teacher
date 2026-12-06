# Blocker và câu hỏi cho PO — Đợt 1 (S0)

Quy ước: tối đa 7 câu mỗi đợt, xếp theo mức chặn. Mỗi câu ghi khóa Known-Info nó hỏi; không câu nào hỏi lại điều đã có trong spec (đã đối chiếu với `requirements-registry.md`). Factory không đề xuất con số cho điều thuộc quyền PO (ngân sách, ngưỡng mastery). "Mặc định an toàn" chỉ là cách Factory tiếp tục việc không bị chặn, không phải câu trả lời thay PO.

## Danh sách Blocker

| Blocker | Gap | Chặn | Câu hỏi |
|---|---|---|---|
| B-01 | GAP-01, GAP-02 (+GAP-20) | G0, mọi TU | Q-01 |
| B-02 | GAP-04 | TU-05 (short written response), TU-02 | Q-02 |
| B-03 | GAP-05 | TU-06, TU-05 (scoring), TU-02 | Q-03 |
| B-04 | GAP-03 | TU-01 (gate chi phí), TU-08 | Q-04 |
| B-05 | GAP-11 | TU-01, TU-06 | Q-05 |
| B-06 | GAP-15 | TU-07 (E2E), TU-08, DOD-01, DOD-02 | Q-06 |

GAP-16 (nguồn đề cương Stage) là Major nhưng được hỏi ở Q-07 vì chặn nội dung fixtures của TU-02/TU-03. Các Gap Major/Minor còn lại xếp hàng cho đợt 2 (mục cuối).

## Câu hỏi

### Q-01 | Chặn: G0, mọi FR/AC | Mức: Blocker | Khóa: `spec.status`, `req.priority`, `req.ac`, `spec.baseline_location`
Câu hỏi: PO có duyệt registry này làm cơ sở, gắn nhãn Must/Should/Could cho từng mục, và cho phép Factory soạn acceptance criterion nhãn `[ĐỀ XUẤT]` để PO duyệt từng cái không? Bản spec nào là baseline chính thức (hiện chỉ có trên `origin/main`, không có trên `integration`)?
Vì sao hỏi: spec ghi "Draft for AI Factory execution"; D03 chỉ cho dùng mục Approved. Xem GAP-01, GAP-02, GAP-20.
Phương án:
  A. PO duyệt registry, tự gán nhãn ưu tiên; Factory soạn AC đề xuất để PO duyệt. Hệ quả: R3 đạt dần theo từng lô duyệt.
  B. PO tự cung cấp AC cho từng FR. Hệ quả: chậm hơn, không có đề xuất để đối chiếu.
  C. Chỉ duyệt một tập con FR trước (PO nêu tập con). Hệ quả: các TU chạm FR ngoài tập con tiếp tục bị chặn.
Khuyến nghị của Factory: không có (thuộc quyền PO).
Mặc định nếu chưa trả lời: chỉ chạy việc L0/L1 không chạm yêu cầu chưa duyệt.

### Q-02 | Chặn: FR-04, FR-05, TU-05 | Mức: Blocker | Khóa: `exercise.short_written.scoring`
Câu hỏi: Bài "short written response theo rubric" được đánh giá như thế nào trong MVP, và ai là bên đánh giá?
Vì sao hỏi: FR-05 cấm AI tự gán điểm chính thức; spec không có vai trò chấm bài; Attempt có `is_correct`/`score`. Xem GAP-04.
Phương án:
  A. Learner tự đối chiếu rubric/checklist; hệ thống lưu trạng thái riêng, không tính vào score. Hệ quả: không cần vai trò mới.
  B. Chỉ lưu bài viết và hiển thị rubric. Hệ quả: không có dữ liệu đánh giá để review.
  C. Người duyệt đánh giá ngoài hệ thống rồi import kết quả. Hệ quả: cần định nghĩa vai trò và định dạng import (liên quan CMS/admin).
  D. Hoãn loại bài này khỏi MVP. Hệ quả: FR-04 đổi phạm vi (chỉ PO đổi).
Khuyến nghị của Factory: không có; rubric và nguồn rubric là nội dung giáo dục do PO cung cấp.
Mặc định nếu chưa trả lời: TU-05 làm các loại bài khác; loại này ở trạng thái blocked.

### Q-03 | Chặn: FR-08, FR-09, TU-06 | Mức: Blocker | Khóa: `progress.mastery_rules`, `exercise.scoring`, `exercise.retry_policy`
Câu hỏi: Quy tắc mastery, cách tính `score`/`best_score`, `retry_policy` và quy tắc chọn mục ôn tập là gì, hay MVP chỉ ghi lại attempts mà chưa có mastery/review recommendation?
Vì sao hỏi: FR-08 chỉ cho review recommendation "nếu có rule được duyệt"; spec §14 yêu cầu mastery rules đã duyệt; Hành trình C cần "rule deterministic". Xem GAP-05.
Phương án:
  A. PO cung cấp quy tắc (ngưỡng, công thức, retry). Hệ quả: TU-06 đầy đủ theo quy tắc.
  B. MVP chỉ lưu attempts/score thô; `mastery_state` và review recommendation để trống có nhãn. Hệ quả: FR-09 chỉ dựa trên danh sách lỗi đã ghi, không có gợi ý.
  C. PO nêu quy tắc tạm có nhãn "chưa duyệt" để demo. Hệ quả: không dùng để code theo D03 cho đến khi duyệt.
Khuyến nghị của Factory: không có số liệu (thuộc quyền PO).
Mặc định nếu chưa trả lời: TU-06 triển khai lưu attempts và tiếp tục bài; phần mastery/review blocked.

### Q-04 | Chặn: TU-01 | Mức: Blocker | Khóa: `budget.recurring_ceiling`, `hosting.target`, `stack.constraints`
Câu hỏi: Trần chi phí định kỳ cho MVP là bao nhiêu (kể cả 0), có ràng buộc stack/hosting nào, và dịch vụ trả phí nào (nếu có) được phép?
Vì sao hỏi: spec yêu cầu đề xuất stack/hosting/chi phí trước khi code và cấm đăng ký dịch vụ trả phí khi chưa duyệt; ngân sách là UNKNOWN. Xem GAP-03.
Phương án:
  A. Chỉ chạy local, không dịch vụ ngoài (chi phí 0). Hệ quả: không có triển khai công khai.
  B. Có hosting miễn phí/giá thấp trong trần PO nêu. Hệ quả: TU-01 đề xuất phương án trong trần đó.
  C. PO chọn nhà cung cấp cụ thể. Hệ quả: TU-01 chỉ xác nhận tính khả thi.
Khuyến nghị của Factory: không có (số tiền thuộc PO).
Mặc định nếu chưa trả lời: TU-01 chỉ viết đề xuất, không tạo tài khoản dịch vụ.

### Q-05 | Chặn: TU-01, TU-06 | Mức: Blocker | Khóa: `account.model`, `admin.import_protection`
Câu hỏi: MVP dùng một learner profile cục bộ (không đồng bộ) hay có tài khoản đăng nhập? Việc import/publish của Content administrator được bảo vệ bằng cách nào?
Vì sao hỏi: §14 "mặc định một learner profile"; §10 "bảo vệ admin/import"; §9 yêu cầu đề xuất authentication. Xem GAP-11.
Phương án:
  A. Một profile cục bộ; import chạy bằng công cụ dòng lệnh cục bộ, không có giao diện admin trên web. Hệ quả: không cần auth, không đa thiết bị.
  B. Có tài khoản/đăng nhập cho Learner. Hệ quả: cần backend và quyết định privacy (GAP-12).
  C. A cho learner, có giao diện admin web có bảo vệ. Hệ quả: cần cơ chế xác thực admin.
Khuyến nghị của Factory: không có.
Mặc định nếu chưa trả lời: TU-01 nêu cả ba phương án với chi phí; không triển khai auth.

### Q-06 | Chặn: DOD-01, DOD-02, TU-07, TU-08 | Mức: Blocker | Khóa: `content.approved_sample`
Câu hỏi: Ai cung cấp "approved sample content" (bài, đáp án, audio, hình), ở định dạng nào, phạm vi nào (stage/lesson nào), và khi nào?
Vì sao hỏi: DoD 1 cần nội dung đã duyệt để chạy end-to-end; Factory không được tạo nội dung giáo dục; spec nói lesson PDF chưa production-ready. Xem GAP-15.
Phương án:
  A. PO/biên tập viên giao một gói mẫu đã duyệt theo schema của TU-02. Hệ quả: E2E dùng gói thật.
  B. Không có gói trước TU-07; E2E chạy bằng fixtures synthetic có nhãn, DoD-01 ghi "chưa đạt". Hệ quả: không thể nghiệm thu DoD-01.
Khuyến nghị của Factory: không có.
Mặc định nếu chưa trả lời: TU-02..TU-06 dùng fixtures synthetic có nhãn; không tạo nội dung thật.

### Q-07 | Chặn: TU-02, TU-03 | Mức: Major | Khóa: `curriculum.outline_source`, `stage.titles_descriptions`
Câu hỏi: "PDF curriculum outline" nằm ở đâu và có được dùng làm nguồn tiêu đề/mô tả chính thức cho Stage 00–07 không? Nếu không, ai cung cấp?
Vì sao hỏi: spec chỉ có mô tả một dòng cho mỗi Stage và nhắc PDF nhưng PDF không có trong đầu vào S0. Xem GAP-16.
Phương án:
  A. PO cấp PDF và xác nhận là nguồn. Hệ quả: Factory chỉ trích tiêu đề/mô tả nguyên văn, không diễn đạt lại.
  B. PO cấp văn bản tiêu đề/mô tả riêng. Hệ quả: tương tự A.
  C. Dùng nhãn trống có đánh dấu ("Stage 00", mô tả UNKNOWN) cho đến khi có nguồn. Hệ quả: UI hiển thị slot trống có nhãn.
Khuyến nghị của Factory: không có.
Mặc định nếu chưa trả lời: fixtures dùng nhãn trống có đánh dấu.

## Hàng đợi đợt 2 (chưa hỏi, theo thứ tự chặn)

GAP-06 (ẩn hay đánh dấu unavailable), GAP-07 (`prerequisites`), GAP-08 (metadata audio/hình, `voice`, giá trị `qa_status`), GAP-09 (thực thể thiếu), GAP-10 (vocabulary index), GAP-12 (nhóm tuổi/privacy), GAP-13 (NFR đo được), GAP-14 (versioning), GAP-17 (content QA/người duyệt), GAP-19 (critical tests), GAP-21 (ngôn ngữ UI/brand), GAP-18 và GAP-22 (Minor).
