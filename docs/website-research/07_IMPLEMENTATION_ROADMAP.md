# Lộ trình
Kho mã chưa có tệp roadmap. Nếu thầy có roadmap riêng, gửi để ghép vào.
Trước mọi Sprint: kiểm tra git status; xuất/sao lưu dữ liệu Firestore và chép luật đang chạy; làm trên nhánh riêng; không tự đẩy bản chính. Không đổi framework, không thêm thư viện nếu không cần, không ghi đè config.js.

## Sprint 0 — Không mất bài thi (P0)
- Mục tiêu/phạm vi: gửi câu trả lời lên máy chủ trong lúc làm (gộp, vài chục giây một lần); hiện "đã lưu lúc …"; mở lại quá giờ vẫn giữ được bản đã gửi; thầy xem được.
- Tệp: js/app.js (take, pane, gvResults), firestore.rules (cho cập nhật answers khi status = doing và còn giờ).
- Giữ: tự nộp, nộp một lần, không lộ đáp án.
- Đạt khi: đóng tab rồi mở lại trên máy khác vẫn thấy câu đã chọn; hết giờ thì thầy thấy bản cuối; thử luật bằng tài khoản học sinh thật.
- Rủi ro: tăng lượt ghi Firestore; dán nhầm luật. Hoàn tác: dán lại luật cũ, git revert.

## Sprint 1 — Siết luật (P1)
- Chặn nộp sau closeAt; dọn luật cũ sau khi xem dữ liệu; xóa tệp luật thừa; ghi rõ XP/chứng nhận chỉ để khuyến khích.
- Tệp: firestore.rules, vài dòng giao diện. Giữ: quyền hiện tại.
- Đạt khi: nộp đúng giờ được, quá giờ bị từ chối, học sinh chưa duyệt không đọc được. Rủi ro: khóa nhầm em đang làm (không triển khai trong giờ thi). Hoàn tác: luật cũ.

## Sprint 2 — Giao diện (P1)
- Đưa bản xem trước vào mã thật: css/theme.css, app.js (thanh dưới), extra.js (thứ tự khối).
- Giữ: mọi đường dẫn và chức năng. Đạt khi: kiểm thử 8 cỡ màn hình không tràn, không lỗi; thầy duyệt ảnh. Hoàn tác: bỏ dòng nạp theme.css, git revert.

## Sprint 3 — Trang chủ và bài học (P2)
- Câu đố lên đầu, sửa mô tả, tiêu đề, thẻ meta; khối "Cách làm / Dễ sai"; khung xương khi tải.
- Tệp: extra.js, app.js, index.html. Rủi ro: thấp; trường mới không bắt buộc. Hoàn tác: git revert.

## Sprint 4 — Nhãn câu, ngân hàng, mã đề (P2)
- Nhãn khối/chương/bài/dạng/mức độ; lọc; sinh đề theo ma trận; trộn câu và phương án.
- Tệp: tex.js, app.js, mô-đun mới; thêm một bộ dữ liệu mới (không đổi bộ cũ). Đạt khi: đề cũ chạy như trước. Hoàn tác: ẩn mục, giữ dữ liệu.

## Sprint 5 — Sau này (P3)
Tự luận nộp ảnh (xem gói và chi phí Firebase trước), thang điểm tùy chỉnh, xuất .xlsx có thể kéo lên sớm.

Kết quả kiểm thử và phần còn lại của mỗi Sprint sẽ ghi vào 08 và 09 sau khi làm.
