// Chương Toán THPT theo sách Kết nối tri thức. Sửa tên chương ở đây, giữ nguyên thứ tự.
(function () {
  const LIST = {
    "10": ["Mệnh đề và tập hợp", "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn", "Hệ thức lượng trong tam giác", "Vectơ", "Các số đặc trưng của mẫu số liệu không ghép nhóm", "Hàm số, đồ thị và ứng dụng", "Phương pháp tọa độ trong mặt phẳng", "Đại số tổ hợp", "Tính xác suất theo định nghĩa cổ điển"],
    "11": ["Hàm số lượng giác và phương trình lượng giác", "Dãy số. Cấp số cộng và cấp số nhân", "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm", "Quan hệ song song trong không gian", "Giới hạn. Hàm số liên tục", "Hàm số mũ và hàm số lôgarit", "Quan hệ vuông góc trong không gian", "Các quy tắc tính xác suất", "Đạo hàm"],
    "12": ["Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", "Vectơ và hệ trục tọa độ trong không gian", "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm", "Nguyên hàm và tích phân", "Phương pháp tọa độ trong không gian", "Xác suất có điều kiện"]
  };
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  const norm = s => String(s || "").toLowerCase().replace(/chương\s+[ivx\d]+[.:]?/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
  // Mã chương: "12-4" là chương IV của Toán 12, "12-on" là ôn tập và kiểm tra
  const of = g => (LIST[g] || []).map((t, i) => ({ id: g + "-" + (i + 1), title: t, label: "Chương " + ROMAN[i] + ". " + t })).concat(LIST[g] ? [{ id: g + "-on", title: "Ôn tập và kiểm tra", label: "Ôn tập và kiểm tra" }] : []);
  // Từ khóa để nhận ra chương khi tên được gõ tay, ví dụ "HÀM SỐ - HÀM SỐ BẬC HAI"
  const KEY = {
    "10": [/mệnh đề|tập hợp/, /bất phương trình/, /hệ thức lượng/, /v[eé]c ?tơ|vectơ/, /số liệu|thống kê/, /hàm số|bậc hai|parabol/, /tọa độ|đường thẳng|đường tròn|conic/, /tổ hợp|hoán vị|chỉnh hợp|nhị thức/, /xác suất/],
    "11": [/lượng giác/, /dãy số|cấp số/, /xu thế|số liệu|thống kê/, /song song/, /giới hạn|liên tục/, /lôgarit|logarit|hàm số mũ/, /vuông góc/, /xác suất/, /đạo hàm/],
    "12": [/đạo hàm|khảo sát|đơn điệu|cực trị|tiệm cận/, /v[eé]c ?tơ|vectơ|hệ trục/, /phân tán|phương sai|số liệu|thống kê/, /nguyên hàm|tích phân/, /phương pháp tọa độ|mặt phẳng|mặt cầu|đường thẳng/, /xác suất/]
  };
  const guess = (g, name) => {
    const s = String(name || "").normalize("NFC").toLowerCase().replace(/toạ/g, "tọa");
    const hit = (KEY[g] || []).map((r, i) => r.test(s) ? i : -1).filter(i => i >= 0);
    return hit.length === 1 ? g + "-" + (hit[0] + 1) : "";   // khớp nhiều chương thì để thầy tự chọn
  };
  // Chương của một bài: ưu tiên chương đã chọn, chưa chọn thì dò theo tên chương của bài học
  const find = (grade, chapter, lessonChapter) => {
    const all = of(grade);
    if (all.some(c => c.id === chapter)) return chapter;
    const hit = norm(lessonChapter) && all.find(c => norm(c.title) === norm(lessonChapter));
    return hit ? hit.id : guess(grade, lessonChapter);
  };
  window.CHUONG = { of, find };
})();
