# Kiểm toán Math4BT (CURRENT_SYSTEM_AUDIT)
Bản mã: commit 2cf352c (29/12/2026). Không sửa mã nguồn gốc trong giai đoạn này.

## Kiến trúc
- HTML/CSS/JavaScript thuần, không build, không framework. GitHub Pages + Firebase (đăng nhập Google, Firestore).
- KaTeX 0.16.11, qrcode-generator, TikZJax (thư mục tikz/, vẽ ở máy giáo viên rồi lưu SVG).
- Định tuyến theo dấu # trong js/app.js. Kho dữ liệu trong js/store.js (Firebase, hoặc chạy thử trên máy khi apiKey trống).
| Tệp | Kích thước | Vai trò |
|---|---|---|
| js/app.js | ~69 KB | khung, đăng nhập, bài học, làm bài, kết quả, quản lí |
| js/extra.js | ~93 KB | trang chủ, chặng, xếp hạng, thẻ, bài mẫu, luyện thi, thống kê, nhật kí, phụ đạo |
| js/tex.js, tikz.js, store.js, seed.js, config.js | nhỏ | đọc đề TeX, hình, dữ liệu, cấu hình |
| css/style.css | ~39 KB | toàn bộ giao diện, 130 mã màu khác nhau |

Dữ liệu Firestore: users, lessons, exams, content, keys, submissions, notes, signups, site, drills, progress, rank. Luật còn sót của chức năng đã bỏ: sessions, secrets, att, parents, qa.

Phân quyền: giáo viên nhận theo email đã xác thực; học sinh phải được duyệt.

Kho mã không có tệp roadmap, tài liệu (docs) hay kiểm thử tự động.

## Đã hoàn thành
Bài học 4 bước; bài tập và đề thi nhập bằng TeX; phòng thi (đếm giờ, đánh dấu xem lại, lưu trên máy, cảnh báo câu trống, tự nộp); luyện chấm ngay; chặng luyện; XP, chuỗi ngày, huy hiệu, nhiệm vụ tuần, xếp hạng; thẻ công thức ôn giãn cách; bài giải mẫu; thi thử và chứng nhận; sổ câu sai; bản đồ năng lực; lộ trình riêng; nhật kí lớp; phụ đạo; nhận xét; thống kê; xuất CSV; lớp học và duyệt học sinh.

## Chưa có
Câu tự luận và nộp ảnh; ngân hàng câu hỏi có nhãn chủ đề/mức độ; sinh đề theo ma trận; trộn câu, nhiều mã đề; cấu hình thang điểm; thông báo đẩy; xuất Excel (.xlsx); tìm kiếm bài học.

## Vấn đề phát hiện
Các mục S1–S6 kết luận bằng cách **đọc mã và luật**; chưa chạy trên trình giả lập Firestore (môi trường này không tải được). Luật đang chạy trên Firebase của thầy có thể khác tệp trong kho.

| Mã | Mức | Vấn đề | Căn cứ |
|---|---|---|---|
| S1 | P0 | Đáp án chỉ lưu trên máy đến lúc nộp. Nếu đề có giờ, em đóng web rồi mở lại sau hạn (+2 phút) thì luật từ chối bài nộp, giáo viên không nhận được câu trả lời nào. Đổi máy hoặc xóa dữ liệu trình duyệt cũng mất. | take() trong app.js; luật submissions. Kiểm thử xác nhận kho dữ liệu trống câu trả lời khi đang làm |
| S2 | P1 | Luật nộp bài không kiểm tra giờ đóng (closeAt); đề không giới hạn phút có thể nộp sau giờ đóng nếu đã bấm Bắt đầu trước đó | luật submissions update |
| S3 | P1 | progress do học sinh tự ghi: XP, chứng nhận, nhiệm vụ có thể bị sửa. Bảng xếp hạng được tính lại khi thầy mở, nhưng XP lấy từ chính progress | luật progress, syncAll() |
| S4 | P1 | Đáp án chặng luyện nằm trong drills (chặng công khai ai cũng đọc được). Bài "chấm ngay" gửi đáp án khi bắt đầu. Chứng nhận "Luyện thi" lấy câu từ chặng nên không dùng để đánh giá chính thức | luật drills, keys |
| S5 | P2 | Luật cũ còn lại, trong đó parents cho đọc tự do nếu có đúng mã. Cần xem dữ liệu cũ trên Firebase rồi mới bỏ | firestore (3).rules |
| S6 | P2 | Tệp "firestore (3).rules" thừa trong kho công khai | gốc kho |
| U1 | P1 | Điện thoại: thanh dưới có 13 mục (học sinh), 14 mục (giáo viên), phải vuốt ngang, chữ bị cắt | ảnh chụp 390px |
| U2 | P2 | Trang chặng dùng bộ màu đỏ/kem khác hẳn các trang xanh còn lại | ảnh chụp |
| U3 | P2 | Màn 768px: trang chặng tràn ngang 6px | đo tự động |
| U4 | P2 | Câu mô tả còn chữ "miễn phí"; tiêu đề tab "Lớp Toán"; thẻ mô tả trong index.html đã cũ (còn nhắc hỏi đáp, bản chạy thử) | config.js, index.html |
| Q1 | P2 | Giáo viên mở xếp hạng là đọc nhiều bộ dữ liệu và ghi lại cho từng em; lượt đọc/ghi Firestore tăng theo số em và số đề | syncAll() |
| Q2 | P2 | Hai tệp JS lớn, dựng giao diện bằng chuỗi HTML, khó bảo trì; chưa có kiểm thử trong kho | cấu trúc |

## Hiển thị toán, di động
Đề mẫu và một công thức dài: không lỗi KaTeX, không tràn trang ở 390px. Chưa thử đề thật của thầy có hình TikZ phức tạp.
