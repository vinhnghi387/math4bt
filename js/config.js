// ====== CHỈ CẦN SỬA FILE NÀY ======
window.CONFIG = {
  tenWeb: "Lớp Toán 12A10",
  moTa: "Học Toán miễn phí: bài giảng, tài liệu, luyện tập và thi thử, xem được trên điện thoại.",
  goiLa: "thầy cô",              // "thầy" hoặc "cô"
  emailGiaoVien: "EMAIL_CUA_BAN@gmail.com", // phải trùng với email trong firestore.rules

  // Lệnh riêng của bộ đề dùng trong hình TikZ (\\newcommand, \\tikzset…); gõ hai dấu \\\\ cho mỗi dấu \\
  tikzPreamble: "",

  // Dán cấu hình Firebase vào đây (Hướng dẫn, bước 2). Để trống apiKey = chế độ chạy thử trên máy.
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  }
};
