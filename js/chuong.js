// Chương Toán THPT theo sách Kết nối tri thức. Sửa tên chương ở đây, giữ nguyên thứ tự.
(function () {
  const LIST = {
    "10": ["Mệnh đề và tập hợp", "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn", "Hệ thức lượng trong tam giác", "Vectơ", "Các số đặc trưng của mẫu số liệu không ghép nhóm", "Hàm số, đồ thị và ứng dụng", "Phương pháp tọa độ trong mặt phẳng", "Đại số tổ hợp", "Tính xác suất theo định nghĩa cổ điển"],
    "11": ["Hàm số lượng giác và phương trình lượng giác", "Dãy số. Cấp số cộng và cấp số nhân", "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm", "Quan hệ song song trong không gian", "Giới hạn. Hàm số liên tục", "Hàm số mũ và hàm số lôgarit", "Quan hệ vuông góc trong không gian", "Các quy tắc tính xác suất", "Đạo hàm"],
    "12": ["Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", "Vectơ và hệ trục tọa độ trong không gian", "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm", "Nguyên hàm và tích phân", "Phương pháp tọa độ trong không gian", "Xác suất có điều kiện"]
  };
  // Tên các bài theo từng chương, đánh số liên tục từ Bài 1 (mục lục sách Kết nối tri thức)
  const BAI = {
    "10": [["Mệnh đề", "Tập hợp và các phép toán trên tập hợp"], ["Bất phương trình bậc nhất hai ẩn", "Hệ bất phương trình bậc nhất hai ẩn"], ["Giá trị lượng giác của một góc từ 0° đến 180°", "Hệ thức lượng trong tam giác"], ["Các khái niệm mở đầu", "Tổng và hiệu của hai vectơ", "Tích của một vectơ với một số", "Vectơ trong mặt phẳng tọa độ", "Tích vô hướng của hai vectơ"], ["Số gần đúng và sai số", "Các số đặc trưng đo xu thế trung tâm", "Các số đặc trưng đo độ phân tán"], ["Hàm số", "Hàm số bậc hai", "Dấu của tam thức bậc hai", "Phương trình quy về phương trình bậc hai"], ["Phương trình đường thẳng", "Vị trí tương đối giữa hai đường thẳng. Góc và khoảng cách", "Đường tròn trong mặt phẳng tọa độ", "Ba đường conic"], ["Quy tắc đếm", "Hoán vị, chỉnh hợp và tổ hợp", "Nhị thức Newton"], ["Biến cố và định nghĩa cổ điển của xác suất", "Thực hành tính xác suất theo định nghĩa cổ điển"]],
    "11": [["Giá trị lượng giác của góc lượng giác", "Công thức lượng giác", "Hàm số lượng giác", "Phương trình lượng giác cơ bản"], ["Dãy số", "Cấp số cộng", "Cấp số nhân"], ["Mẫu số liệu ghép nhóm", "Các số đặc trưng đo xu thế trung tâm"], ["Đường thẳng và mặt phẳng trong không gian", "Hai đường thẳng song song", "Đường thẳng và mặt phẳng song song", "Hai mặt phẳng song song", "Phép chiếu song song"], ["Giới hạn của dãy số", "Giới hạn của hàm số", "Hàm số liên tục"], ["Lũy thừa với số mũ thực", "Lôgarit", "Hàm số mũ và hàm số lôgarit", "Phương trình, bất phương trình mũ và lôgarit"], ["Hai đường thẳng vuông góc", "Đường thẳng vuông góc với mặt phẳng", "Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng", "Hai mặt phẳng vuông góc", "Khoảng cách", "Thể tích"], ["Biến cố hợp, biến cố giao, biến cố độc lập", "Công thức cộng xác suất", "Công thức nhân xác suất cho hai biến cố độc lập"], ["Định nghĩa và ý nghĩa của đạo hàm", "Các quy tắc tính đạo hàm", "Đạo hàm cấp hai"]],
    "12": [["Tính đơn điệu và cực trị của hàm số", "Giá trị lớn nhất và giá trị nhỏ nhất của hàm số", "Đường tiệm cận của đồ thị hàm số", "Khảo sát sự biến thiên và vẽ đồ thị của hàm số", "Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn"], ["Vectơ trong không gian", "Hệ trục tọa độ trong không gian", "Biểu thức tọa độ của các phép toán vectơ"], ["Khoảng biến thiên và khoảng tứ phân vị", "Phương sai và độ lệch chuẩn"], ["Nguyên hàm", "Tích phân", "Ứng dụng hình học của tích phân"], ["Phương trình mặt phẳng", "Phương trình đường thẳng trong không gian", "Công thức tính góc trong không gian", "Phương trình mặt cầu"], ["Xác suất có điều kiện", "Công thức xác suất toàn phần và công thức Bayes"]]
  };
  const bai = g => { let n = 0; return (BAI[g] || []).map(a => a.map(t => ({ n: ++n, title: t }))); };
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  const norm = s => String(s || "").toLowerCase().replace(/chương\s+[ivx\d]+[.:]?/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
  // Mã chương: "12-4" là chương IV của Toán 12, "12-on" là ôn tập và kiểm tra
  const of = g => { const B = bai(g); return (LIST[g] || []).map((t, i) => ({ id: g + "-" + (i + 1), title: t, label: "Chương " + ROMAN[i] + ". " + t, bai: B[i] || [] })).concat(LIST[g] ? [{ id: g + "-on", title: "Ôn tập và kiểm tra", label: "Ôn tập và kiểm tra", bai: [] }] : []); };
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
  // Bài học này ứng với Bài số mấy trong chương: ưu tiên số thầy đã chọn, chưa chọn thì dò theo tên ("Nguyên hàm P1" → Bài Nguyên hàm)
  const key = s => norm(String(s || "").normalize("NFC").toLowerCase().replace(/toạ/g, "tọa").replace(/^\s*bài\s*\d+\s*[.:]?/, ""));
  const slot = (l, c) => {
    if (!c) return 0;
    if (c.bai.some(b => b.n === +l.bai)) return +l.bai;
    const t = key(l.title), hit = c.bai.filter(b => t.startsWith(key(b.title))).sort((a, b) => b.title.length - a.title.length)[0];
    return hit ? hit.n : 0;
  };
  window.CHUONG = { of, find, slot };
})();
