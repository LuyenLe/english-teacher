# Giới hạn đã biết (bản nháp)

> Bản ghi đầu tháng 12/2026, giữ lại làm lịch sử. Hiện trạng: `PROJECT_HANDOFF.md` và `../checkpoints/AUTONOMOUS_CHECKPOINT.md`.

Nhãn bắt buộc: **Operational pilot – no Factory Acceptance claim.**

1. Chưa có Auditor khác hãng; `verifier_pass_sha` cho TU-08: pending. Không có tuyên bố Factory Acceptance.
2. Product Acceptance và DoD #1 BLOCKED chờ G-01; không có nội dung giáo dục đã duyệt; mọi ảnh chụp/demo từ repo này là "FIXTURE – không phải nội dung học".
3. axe-core là kiểm tự động, KHÔNG phải tuyên bố WCAG; không kiểm focus order, alt thật, screen reader.
4. Telemetry: cây runtime quét tĩnh, không phát hiện; cây dev (vite, vitest, playwright, jsdom, tsx...) chỉ quét tên gói/install script, hành vi lúc chạy UNKNOWN.
5. Chỉ kiểm trên Chrome hệ thống headless, Linux; không Safari/Firefox, thiết bị thật, mạng chậm. LCP chỉ là số đo cục bộ.
6. FR-04 short written response not implemented; FR-06 audio, ảnh thật không có; không scoring/mastery/gợi ý ôn (Q-03).
7. Dữ liệu tiến độ ở IndexedDB của một trình duyệt, không đồng bộ; xóa dữ liệu trình duyệt là mất; một profile, không xóa/reset trong app.
8. Không đo độ phủ dòng mã; không clean-room run độc lập; E2E có khởi động webServer không ổn định sau chạy liền (OBS-2).
9. Ngoại lệ license cây dev (MPL-2.0, BlueOak-1.0.0) dựa trên ghi chú G1 trong QA; biên bản gốc không có trong repo. Bản nền tảng khác linux-x64: UNKNOWN.
10. Gói bàn giao này là NHÁP, chưa qua Verifier, không sửa spec/ADR/schema/ứng dụng.
- TU-11: hiệu năng chỉ là MÔ PHỎNG (CPU 4x + hồ sơ Slow-4G, Chrome headless, máy chủ cục bộ); không phải đo trên Android thật. WCAG 2.1 AA: chỉ có kết quả axe (luật A/AA) và kiểm tay đã ghi ở docs/qa/TU-11-wcag-manual-checklist.md; các mục chưa kiểm (screen reader thật, thiết bị thật, nội dung thật) vẫn OPEN; không tuyên bố tuân thủ.
