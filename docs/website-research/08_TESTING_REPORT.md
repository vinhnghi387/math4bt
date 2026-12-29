# Báo cáo kiểm thử (29/12/2026)
Chạy bằng trình duyệt Chromium tự động, chế độ dữ liệu mẫu (apiKey để trống), trên bản sao.

| Kiểm thử | Web hiện tại | Bản xem trước |
|---|---|---|
| 304 lượt mở trang, rộng 360/390/430/768/1024/1366/1440/1920 | 0 lỗi JS/console | 0 lỗi |
| Tràn ngang | 2 trang ở 768px (6px) | 0 |
| Trang kẹt "Đang tải", hiện undefined/NaN | 0 | 0 |
| Đọc đề và chấm điểm (12 phép thử) | 12/12 | dùng cùng mã |
| Luồng thi ở 390px: bắt đầu, chọn, tải lại, nộp, giáo viên xem | 12/12 mục (một mục xác nhận lỗ hổng S1) | 12/12, cả bản gộp một tệp |

## Chưa kiểm thử
- Đăng nhập Google, Firestore thật, luật phân quyền (không tải được trình giả lập).
- Điện thoại thật, Safari/iOS, mất mạng giữa chừng, TikZ, hiệu năng với đông học sinh.
- Không có build, kiểm tra kiểu hay lint trong dự án nên không chạy.
- Ở bản xem trước, nút đổi màu cao 32px (chỉ dùng để xem thử).
- Trang xem trước đã đăng: mình chưa mở trực tiếp trên claude.ai.

## Sau Đợt 0–3 (bản sao, chế độ dữ liệu mẫu)
- 304 lượt mở trang, 8 cỡ màn hình: 0 lỗi JS, 0 tràn ngang, 0 trang kẹt.
- Đọc đề và chấm điểm: 12/12.
- Lưu bài, đổi máy, quá giờ tự chốt, bài chấm ngay, giáo viên chốt bài, nút "Thêm": 12/12.
- Luồng thi cũ: các mục đều đạt; mục từng xác nhận "chưa gửi lên máy chủ" nay không còn đúng vì bài đã được gửi (đúng ý đồ).
- **Luật bảo mật mới chưa được chạy thử.** Cần thử trên Firebase thật bằng tài khoản học sinh (xem hướng dẫn cập nhật, Bước 3).
