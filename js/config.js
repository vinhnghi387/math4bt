// ====== CHỈ CẦN SỬA FILE NÀY ======
window.CONFIG = {
  tenWeb: "Lớp Toán 12A10",
  moTa: "Học Toán miễn phí: bài giảng, tài liệu, luyện tập và thi thử, xem được trên điện thoại.",
  goiLa: "Thầy",              // "thầy" hoặc "cô"
  emailGiaoVien: "vinhnghi387@gmail.com", // phải trùng với email trong firestore.rules

  // Lệnh riêng của bộ đề dùng trong hình TikZ (\\newcommand, \\tikzset…); gõ hai dấu \\\\ cho mỗi dấu \\
  tikzPreamble: "",

  // Dán cấu hình Firebase vào đây (Hướng dẫn, bước 2). Để trống apiKey = chế độ chạy thử trên máy.
  firebase: {
    apiKey: "AIzaSyDm0KwEDMqdGYh5xa4uytvCiZ2RJSEg5fg",
    authDomain: "lms4s-a4c34.firebaseapp.com",
    projectId: "lms4s-a4c34",
    appId: "1:171775703421:web:4022a381c401b3d690f414"
  }
};
