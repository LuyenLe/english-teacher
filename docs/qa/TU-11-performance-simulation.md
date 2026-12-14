# TU-11: hiệu năng, MÔ PHỎNG

Mục tiêu CEO (quyết định 6): màn hình đầu tiên tương tác được trong tối đa 3 giây trên Android tầm trung, mạng 4G, tải lạnh.

KẾT QUẢ CHỈ LÀ MÔ PHỎNG. Không có thiết bị Android thật; không tuyên bố đạt mục tiêu trên thiết bị thật.

- Công cụ: Playwright + Chrome hệ thống (headless), CDP.
- Hồ sơ (giả định của Builder, không phải số liệu của CEO): CPU chậm 4x; mạng 1.6 Mbps xuống, 750 Kbps lên, RTT 150 ms (hồ sơ "Slow 4G" kiểu Lighthouse, thận trọng so với 4G thường); viewport 360x740, DPR 2.
- Tải lạnh: mỗi lần chạy một browser context mới, tắt cache, IndexedDB trống. Bản build production phục vụ bằng `vite preview` trên 127.0.0.1.
- Định nghĩa "tương tác": từ lúc bắt đầu điều hướng đến khi một handler React phản hồi nhìn thấy được (đổi công tắc ngôn ngữ làm `<html lang>` đổi), sau khi h1 của màn đầu đã render.
- Kết quả 7 lần chạy: xem `docs/evidence/TU-11-perf-simulated.json` (giá trị tạo ra khi chạy test; bản commit là một lần chạy của Builder). Ngưỡng kiểm trong test: max <= 3000 ms.
- Hạn chế: máy chủ cục bộ (không có CDN, không có DNS/TLS thật); tải lạnh giả lập trong cùng máy; 4x CPU chỉ gần đúng một máy tầm trung; nội dung là fixture nhỏ, nội dung thật có thể làm bundle/dữ liệu lớn hơn; chưa đo trên thiết bị thật (OPEN).
