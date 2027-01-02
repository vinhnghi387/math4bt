(function () {
  const C = window.CONFIG, S = window.Store, T = window.TeX, h = T.esc, R = T.render;
  const $ = s => document.querySelector(s), main = $("#main");
  let user = null, prof = null, ready = false, tick = null, seq = 0;
  document.title = C.tenWeb; $("#brand").textContent = C.tenWeb;
  $("#brand").insertAdjacentHTML("afterbegin", '<img src="img/icon.png" alt="" width="38" height="38" style="vertical-align:middle;border-radius:50%;background:#fff;margin-right:8px">');
  document.head.insertAdjacentHTML("beforeend", '<link rel="icon" href="img/icon.png"><link rel="apple-touch-icon" href="img/icon.png">');
  const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 3500); };
  const err = e => { console.error(e); return e && e.code === "permission-denied" ? "Không có quyền, hoặc đã hết giờ. Kiểm tra firestore.rules nếu bạn là giáo viên." : e && e.code === "unavailable" ? "Mất kết nối mạng, em thử lại nhé." : (e && e.message) || "Có lỗi, thử lại nhé."; };
  const dt = ms => ms ? new Date(ms).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const loc = ms => { if (!ms) return ""; const d = new Date(ms - new Date(ms).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  const num = x => String(x).replace(".", ",");
  const on = (sel, ev, f) => main.querySelectorAll(sel).forEach(e => e.addEventListener(ev, async x => { try { await f(e, x); } catch (z) { toast(err(z)); } }));
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const stu = () => prof && prof.status === "approved";
  const go = p => { if (location.hash === p) route(); else location.hash = p; };
  const byOrder = (a, b) => String(b.grade).localeCompare(String(a.grade)) || (a.order || 0) - (b.order || 0);

  // Khối lớp học sinh đang học (10, 11, 12), nhớ trên từng máy
  let khoiMem = "", khoiLop = ""; // khoiLop: khối của lớp giáo viên xếp, được ưu tiên
  const khoi = () => { if (khoiLop) return khoiLop; try { return localStorage.getItem("khoi_" + (user && user.uid)) || khoiMem; } catch (e) { return khoiMem; } };
  const setKhoi = k => { khoiMem = k; try { localStorage.setItem("khoi_" + user.uid, k); } catch (e) {} };
  // Loại: "de" (đề thi) hoặc "bt" (bài tập). Đề cũ chưa chọn loại: có gắn bài học là bài tập.
  const kindOf = e => e.kind || (e.lessonId ? "bt" : "de");
  const KIND = { de: "Đề thi", bt: "Bài tập" };
  const btView = { g: "", open: new Set(), seen: new Set() }, bhView = { g: "", open: null }; let preset = null, bhPreset = null; // khối đang xem, chương đang mở, chương chọn sẵn khi thêm bài
  const examGrade = (e, lessons) => e.grade || (lessons.find(l => l.id === e.lessonId) || {}).grade || "";
  const inGrade = async list => { const L = await S.list("lessons", [["published", true]]); return list.filter(e => { const g = examGrade(e, L); return !g || String(g) === khoi(); }); };
  function chooseGrade() {
    main.innerHTML = `<div class="card pickg"><h1>Em đang học lớp mấy?</h1><p class="mut">Web sẽ hiện nội dung Toán của lớp em chọn. Em đổi lại được ở góc trên.</p><div class="g3">${[["10", "🌱", "Bắt đầu cấp ba"], ["11", "🚀", "Tăng tốc"], ["12", "🎓", "Về đích"]].map(([k, i, t]) => `<button data-k="${k}"><span>${i}</span><b>Toán ${k}</b><small>${t}</small></button>`).join("")}</div></div>`;
    on("[data-k]", "click", b => { setKhoi(b.dataset.k); route(); });
  }

  const ICON = { cal: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5", flag: "M5 21V4M5 4h12l-2 4 2 4H5", help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a6 6 0 0 1 14 0v1M17 4a4 4 0 0 1 0 7M22 21v-1a6 6 0 0 0-4-5.6", chart: "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3", bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11", home: "M3 11 12 4l9 7M5 10v10h14V10", path: "M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0-.1M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7", book: "M4 5a3 3 0 0 1 3-2h13v15H7a3 3 0 0 0-3 3zM4 21V5", cards: "M8 7h12v13H8zM4 16V4h11", task: "M9 4h6v3H9zM6 5H4v16h16V5h-2M8 12h8M8 16h5", exam: "M6 3h9l4 4v14H6zM9 13l2 2 4-4", dice: "M4 4h16v16H4zM8.5 8.5h.01M12 12h.01M15.5 15.5h.01", redo: "M4 12a8 8 0 1 0 3-6M4 4v5h5", cup: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5M12 14v4M8 20h8", calc: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" };
  const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  const SIDE = [["#/", "Tổng quan", "home"], "Học tập", ["#/lotrinh", "Lộ trình của em", "flag"], ["#/chang", "Chặng luyện", "path"], ["#/nuoicu", "Nuôi cú", "cup"], ["#/vuotsong", "Cú vượt sông", "dice"], ["#/dautruong", "Đấu trường toán", "flag"], ["#/mau", "Bài mẫu", "book"], ["#/the", "Thẻ công thức", "cards"], "Bài của em", ["#/bt", "Bài tập", "task"], ["#/thi", "Phòng thi", "exam"], ["#/luyenthi", "Luyện thi", "dice"], "Tiến bộ", ["#/nhiemvu", "Nhiệm vụ", "flag"], ["#/onlai", "Sổ tay lỗi sai", "redo"], ["#/xephang", "Xếp hạng", "cup"], ["#/maytinh", "Máy tính", "calc"]];
  const GVSIDE = [["#/gv/tongquan", "Tổng quan", "grid"], "Quản lí lớp", ["#/gv/bando", "Bản đồ năng lực", "flag"], ["#/gv/hocsinh", "Học sinh", "users"], ["#/gv/thongke", "Thống kê", "chart"], ["#/xephang", "Xếp hạng", "cup"], "Nội dung", ["#/gv/baihoc", "Bài học", "book"], ["#/gv/chang", "Chặng", "path"], ["#/dautruong", "Đấu trường", "flag"], ["#/gv/the", "Thẻ công thức", "cards"], ["#/gv/mau", "Bài mẫu", "bulb"], "Giao bài", ["#/gv/bt", "Bài tập", "task"], ["#/gv/de", "Phòng thi", "exam"], "Khác", ["#/gv/trangchu", "Trang chủ", "home"], ["#/maytinh", "Máy tính", "calc"]];
  function shell() {
    const L = !user ? [["#/", "Trang chủ"], ["#/chang", "Chặng luyện"], ["#/the", "Thẻ công thức"], ["#/mau", "Bài mẫu"]] : user.teacher ? [["#/gv/tongquan", "Tổng quan"], ["#/gv/hocsinh", "Học sinh"], ["#/gv/thongke", "Thống kê"], ["#/gv/baihoc", "Bài học"], ["#/gv/de", "Phòng thi"], ["#/gv/bt", "Bài tập"], ["#/gv/chang", "Chặng"], ["#/gv/the", "Thẻ"], ["#/gv/mau", "Bài mẫu"], ["#/xephang", "Xếp hạng"], ["#/gv/trangchu", "Trang chủ"]] : stu() ? [["#/", "Khóa học"], ["#/chang", "Chặng luyện"], ["#/the", "Thẻ công thức"], ["#/mau", "Bài mẫu"], ["#/luyenthi", "Luyện thi"], ["#/thi", "Phòng thi"], ["#/bt", "Bài tập"], ["#/onlai", "Sổ tay lỗi sai"], ["#/xephang", "Xếp hạng"]] : [];
    L.push(["#/maytinh", "Máy tính"]);
    const cur = location.hash || "#/";
    const on1 = u => cur === u || (u !== "#/" && cur.startsWith(u)) ? "on" : "";
    const student = !!(user && !user.teacher && stu()), side = student ? SIDE : user && user.teacher ? GVSIDE : null;
    document.body.classList.toggle("student", !!side);
    // Học sinh và giáo viên: thanh bên có biểu tượng, chia nhóm
    $("#nav").innerHTML = side ? side.map(x => typeof x === "string" ? `<span class="grp">${x}</span>` : `<a href="${x[0]}" class="${on1(x[0])}" ${x[0] === "#/maytinh" ? "data-calc" : ""}>${icon(x[2])}<span>${x[1]}</span></a>`).join("") : L.map(([u, t]) => `<a href="${u}" class="${on1(u)}">${h(t)}</a>`).join("");
    $("#nav").classList.remove("open");
    if (side) {
      const main4 = ["#/", "#/chang", "#/bt", "#/thi", "#/gv/tongquan", "#/gv/hocsinh", "#/gv/bt", "#/gv/de"], nv0 = $("#nav");
      nv0.querySelectorAll("a").forEach(a => a.classList.toggle("main", main4.includes(a.getAttribute("href"))));
      nv0.insertAdjacentHTML("beforeend", `<button type="button" class="more" aria-expanded="false"><b>☰</b><span>Thêm</span></button>`);
      const more = nv0.querySelector(".more");
      more.onclick = () => { const o = nv0.classList.toggle("open"); more.setAttribute("aria-expanded", o); more.querySelector("span").textContent = o ? "Đóng" : "Thêm"; };
    }
    if (side) { const nv = $("#nav"), at = nv.querySelector("a.on"); if (at && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = at.offsetLeft - (nv.clientWidth - at.offsetWidth) / 2; }
    $("#acct").innerHTML = user ? `<span>${h(prof ? prof.name : user.name)}</span><button id="lo">Thoát</button>` : "";
    if (user && stu() && khoi() && !khoiLop) { $("#acct").insertAdjacentHTML("afterbegin", `<button id="kh">Toán ${h(khoi())} ▾</button>`); $("#kh").onclick = () => chooseGrade(); }
    if (user) $("#lo").onclick = () => { S.logout(); location.hash = "#/"; };
    const inapp = /Zalo|FBAN|FBAV|Instagram|TikTok|musical_ly/i.test(navigator.userAgent);
    $("#notice").innerHTML = S.demo ? "<div>Đang chạy thử: dữ liệu mẫu, chỉ lưu trên máy này.</div>" : inapp && !user ? "<div>Em đang mở web trong Zalo/Facebook nên Google không cho đăng nhập. Bấm dấu ⋯ rồi chọn “Mở bằng trình duyệt”.</div>" : "";
  }
  const loginBtns = () => S.demo ? `<button data-login="hs">Vào thử vai học sinh</button><button data-login="gv">Vào thử vai giáo viên</button>` : `<button data-login="1">Đăng nhập bằng Google</button>`;
  const bindLogin = () => on("[data-login]", "click", async b => { await S.login(b.dataset.login); });

  const chapterOf = l => window.CHUONG.find(String(l.grade), "", l.chapter);
  // Khối 10 → 11 → 12, trong khối theo thứ tự chương của sách, trong chương theo số thứ tự của bài
  const byBook = (a, b) => {
    const at = l => { const i = window.CHUONG.of(String(l.grade)).findIndex(c => c.id === chapterOf(l)); return i < 0 ? 99 : i; };
    return (+a.grade || 0) - (+b.grade || 0) || at(a) - at(b) || String(a.chapter).localeCompare(String(b.chapter), "vi") || (a.order || 0) - (b.order || 0) || String(a.title).localeCompare(String(b.title), "vi", { numeric: true });
  };
  function lessonCard(l, href) {
    const gv = href.startsWith("#/gv/"), v = ytId(l.video), has = [(v || l.coVideoDang) && "▶ Video", (l.theory || l.theoryFig) && "📖 Lí thuyết", l.pdf && "📄 PDF"].filter(Boolean);
    miss = [!v && !(l.coVideoDang) && "video", !(l.theory || l.theoryFig) && "lí thuyết"].filter(Boolean);
    return `<a class="card lesson" href="${href}${l.id}" data-t="${h(String(l.title).toLowerCase())}"><span class="thumb">${v ? `<img src="https://i.ytimg.com/vi/${v}/mqdefault.jpg" alt="" loading="lazy" onerror="this.outerHTML='<i>∑</i>'">` : "<i>∑</i>"}</span><span class="info"><b>${h(l.title)}</b><span>${has.map(x => `<span class="tag">${x}</span>`).join(" ")}</span>${gv ? `<small class="mut">${l.published ? "Đang hiện cho học sinh" : "Bản nháp"}${miss.length ? " · còn thiếu " + miss.join(", ") : ""}</small>` : ""}</span></a>`;
  }
  function lessonList(ls, href) {
    if (!ls.length) return `<p class="mut">Chưa có bài nào.</p>`;
    const g = {};
    ls.sort(byBook).forEach(l => { const c = window.CHUONG.of(String(l.grade)).find(x => x.id === chapterOf(l)), k = `Toán ${l.grade}: ${c ? c.label : l.chapter}`; (g[k] = g[k] || []).push(l); });
    return Object.entries(g).map(([k, a]) => `<h2>${h(k)}</h2><div class="lessons">${a.map(l => lessonCard(l, href)).join("")}</div>`).join("");
  }
  // Bài đã có dạng: chỉ một dòng nhỏ thay cho thẻ lớn (thẻ lớn dễ bị nhầm là khung video)
  function lessonGon(l, href, ten) {
    const gv = href.startsWith("#/gv/"), thieu = !(l.theory || l.theoryFig);
    return `<a class="lesson gon" href="${href}${l.id}" data-t="${h(String(l.title).toLowerCase())}">${ten ? `<b>${h(l.title)}</b> · ` : ""}${gv ? `✏️ Sửa bài, thêm lí thuyết<small class="mut">${l.published ? "đang hiện cho học sinh" : "bản nháp"}${thieu ? " · chưa có lí thuyết" : ""}</small>` : "📖 Vào học bài này →"}</a>`;
  }
  // Một chương: đủ tên bài theo sách, dưới mỗi tên là bài đã soạn (nếu có)
  function slots(c, list, href, empty, below, under, gon) {
    const rows = c.bai.map(b => { const has = list.filter(l => window.CHUONG.slot(l, c) === b.n), name = `Bài ${b.n}. ${b.title}`;
      return `<div class="slot${has.length ? "" : " none"}" data-t="${h(name.toLowerCase())}"><div class="row sp"><span class="sname">${h(name)}</span>${has.length ? "" : empty(b, name)}</div>${has.length ? (gon && has.every(gon) ? `<div class="gons">${has.map(l => lessonGon(l, href, has.length > 1 || l.title !== b.title)).join("")}</div>` : `<div class="lessons">${has.map(l => lessonCard(l, href)).join("")}</div>`) : ""}${below && has.length ? below(has) : ""}${under && !has.length ? under(b) : ""}</div>`; }).join("");
    const other = list.filter(l => !window.CHUONG.slot(l, c));
    return rows + (other.length ? `<div class="slot"><div class="row sp"><span class="sname">Bài khác trong chương</span></div><div class="lessons">${other.map(l => lessonCard(l, href)).join("")}</div></div>` : "");
  }
  // Các dạng toán nằm ngay dưới tên bài trong sách
  function dangDuoi(has, D, gv) {
    return has.map(l => { const a = D.filter(d => d.lessonId === l.id).sort((x, y) => (x.order || 0) - (y.order || 0));
      if (!a.length && !gv) return "";
      const row = (d, i) => { const n = (d.questions || []).length, v = !!vidSrc(d.video), ten = `<b>Dạng ${i + 1}.</b> <span>${h(tenDang(d))}</span>`;
        if (!gv) return `<a href="#/bai/${h(l.id)}/2">${ten}<small class="mut">${[v && "▶ Video", n && n + " câu tự luyện"].filter(Boolean).join(" · ") || "Đang soạn"}</small></a>`;
        const o = (f, co, coChu, chua) => `<button type="button" class="o${co ? " co" : ""}" data-mo="${h(d.id)}" data-o="${f}">${co ? coChu : chua}</button>`;
        return `<div class="dang1"><a href="#/gv/chang/${h(d.id)}" data-mo="${h(d.id)}" data-o="title">${ten}${d.published ? "" : `<small class="mut">đang ẩn</small>`}</a>${v ? khungVideo(vidSrc(d.video), tenDang(d)) : ""}<div class="hai">${o("video", v, "▶ Đổi video", "+ Đăng video")}${o("tex", n, `📝 Bài tự luyện: ${n} câu ✓`, "+ Đăng bài tự luyện")}</div></div>`; };
      return `<div class="dangs">${has.length > 1 ? `<small class="mut">${h(l.title)}</small>` : ""}${a.map(row).join("")}${gv ? `<button type="button" data-them="${h(l.id)}">+ Thêm dạng</button>` : ""}</div>`; }).join("");
  }
  function outline(ls, g, D) {
    const chs = window.CHUONG.of(g); if (!chs.length) return lessonList(ls, "#/bai/");
    const loose = ls.filter(l => !chapterOf(l));
    return chs.map(c => { const mine = ls.filter(l => chapterOf(l) === c.id).sort(byBook); if (!mine.length && !c.bai.length) return "";
      return `<details class="ch${mine.length ? "" : " empty0"}" ${mine.length ? "open" : ""}><summary><b>${h(c.label)}</b><span class="tag ${mine.length ? "ok" : ""}">${mine.length ? mine.length + " bài đã có" : "Sắp có"}</span></summary>${slots(c, mine, "#/bai/", () => `<span class="tag">Chưa có</span>`, has => dangDuoi(has, D || [], false), null, l => (D || []).some(d => d.lessonId === l.id))}</details>`; }).join("")
      + (loose.length ? `<h2>Bài khác</h2><div class="lessons">${loose.map(l => lessonCard(l, "#/bai/")).join("")}</div>` : "");
  }
  async function home() {
    if (!user) {
      return X.landing();
    }
    if (user.teacher) return go("#/gv/tongquan");
    const L = (await S.list("lessons", [["published", true]])).filter(l => String(l.grade) === khoi());
    const D = await S.list("drills", [["published", true]]).catch(() => []);
    await X.overview(outline(L, khoi(), D));
  }
  async function register() {
    const made = (await classes().catch(() => [])).map(c => c.name);
    const G = C.goiLa.toLowerCase(), lops = made.length ? [...made, OTHER] : C.lopHoc || ["12A10", OTHER];
    main.innerHTML = `<div class="card" style="max-width:420px;margin:0 auto"><p style="text-align:center;margin:0"><img src="img/logo.png" alt="Logo ${h(C.tenWeb)}" width="130" height="130" style="border-radius:22px;border:2px solid #dde;padding:6px;box-sizing:border-box;background:#fff"></p><h1 style="text-align:center">Đăng kí vào lớp</h1><p class="mut" style="text-align:center">Tài khoản <b style="overflow-wrap:anywhere">${h(user.email)}</b> chưa có trong lớp nào. Điền thông tin để ${h(G)} duyệt.</p><form><label class="f">Họ và tên (ghi đầy đủ, có dấu)<input name="n" required maxlength="90" autocomplete="name" value="${h(user.name)}"></label><label class="f">Số điện thoại (của em hoặc phụ huynh)<input name="p" type="tel" required pattern="0[0-9]{9}" maxlength="10" placeholder="0901234567" title="10 chữ số, bắt đầu bằng 0"></label><label class="f">Lớp em học<select name="l" required><option value="">— Chọn lớp —</option>${lops.map(x => `<option>${h(x)}</option>`).join("")}</select></label><button class="pri" style="width:100%">Gửi yêu cầu</button></form><p style="margin-bottom:0"><button type="button" id="sw" style="width:100%">Dùng tài khoản Google khác</button></p></div>`;
    on("form", "submit", async (f, e) => { e.preventDefault(); await S.set("users", user.uid, { name: f.n.value.trim(), sdt: f.p.value.trim(), lop: f.l.value, email: user.email, status: "pending", createdAt: S.SV }); prof = await S.get("users", user.uid); route(); });
    on("#sw", "click", () => S.login("hs"));
  }
  async function waiting() {
    const L = prof.status === "pending" ? await S.list("lessons", [["published", true], ["public", true]]) : [];
    main.innerHTML = prof.status === "blocked" ? `<h1>Tài khoản đang bị khóa</h1><p>Em liên hệ ${h(C.goiLa)} để được mở lại.</p>` : `<h1>Đang chờ duyệt</h1><p>${h(prof.name)} (${h(prof.lop)}) đã gửi yêu cầu. Khi ${h(C.goiLa)} duyệt xong, em bấm nút dưới đây để vào học.</p><button class="pri" id="re">Kiểm tra lại</button><h2>Trong lúc chờ, em xem trước các bài mở</h2>${lessonList(L, "#/bai/")}`;
    on("#re", "click", async () => { prof = await S.get("users", user.uid); if (!stu()) toast("Chưa được duyệt."); route(); });
  }

  const ytId = u => (/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u || "") || [])[1];
  const driveP = u => { const m = /drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/.exec(u || ""); return m ? `https://drive.google.com/file/d/${m[1]}/preview` : ""; };
  const vidSrc = u => ytId(u) ? "https://www.youtube-nocookie.com/embed/" + ytId(u) : driveP(u);
  const khungVideo = (src, ten) => `<div class="vdang"><div class="vid"><iframe loading="lazy" src="${h(src)}" title="${h(ten)}" allowfullscreen></iframe></div></div>`;
  const tenDang = d => String(d.title).replace(/^Dạng\s*\d*\s*[.:]\s*/i, "");
  const safeUrl = u => /^https:\/\//i.test(u || "") ? u : "";
  async function lesson(id, step) {
    const l = await S.get("lessons", id); if (!l) return main.innerHTML = "<p>Không tìm thấy bài.</p>";
    const ex = stu() ? (await S.list("exams", [["published", true]])).filter(e => e.lessonId === id) : user && user.teacher ? (await S.list("exams")).filter(e => e.lessonId === id) : [];
    const N = ["Lí thuyết", "Xem video", "Bài tập tự luyện"];
    const v = ytId(l.video), pdf = safeUrl(l.pdf), dp = driveP(l.pdf);
    const dv = (await dsDang(id)).map((d, i) => ({ i, ten: tenDang(d), src: vidSrc(d.video) })).filter(x => x.src);
    const videoDang = () => dv.map(x => `<div class="card"><h3>Dạng ${x.i + 1}. ${h(x.ten)}</h3><div class="vid"><iframe loading="lazy" src="${h(x.src)}" title="${h(x.ten)}" allowfullscreen></iframe></div></div>`).join("");
    const body = [
      () => `<div class="card lt-page">${window.LiThuyet.html(l.theoryFig || l.theory) || "Chưa có lí thuyết."}</div>${pdf ? `<p><a class="btn" href="${h(pdf)}" target="_blank" rel="noopener">Mở tài liệu PDF</a></p>${dp ? `<iframe class="pdf" src="${dp}" title="Tài liệu"></iframe>` : ""}` : ""}`,
      () => { const video = v ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${v}" title="${h(l.title)}" allowfullscreen></iframe></div>` : dv.length ? "" : `<p class="mut">Bài này chưa có video.</p>`;
        // có cả video và tài liệu Drive thì đặt cạnh nhau để vừa xem vừa dò
        return v && dp ? `<div class="side"><div>${video}</div><iframe class="pdf" src="${dp}" title="Tài liệu của bài"></iframe></div>` + videoDang() : video + (pdf ? `<p><a class="btn" href="${h(pdf)}" target="_blank" rel="noopener">Mở tài liệu PDF</a></p>` : "") + videoDang(); },
      () => `<div id="dg"><p>Đang tải…</p></div>${!user ? `<p>Em đăng nhập để làm bài và được chấm điểm.</p>${loginBtns()}` : ex.length ? `<h2 class="sec">Bài tập nộp cho ${h(C.goiLa)}</h2>${examCards(ex)}` : ""}${user && user.teacher ? `<p class="row"><a class="btn pri" href="#/gv/baihoc/${h(id)}">+ Thêm dạng toán</a><a class="btn" href="#/gv/de/moibt" data-giao>+ Thêm bài tập nộp</a></p>` : ""}<p class="mut">Làm xong bài thì qua <a href="${user && user.teacher ? "#/gv/chang" : "#/chang"}">chặng luyện</a> để nuôi cú.</p>`
    ];
    // Các bài cùng chương, và những bài em đã đánh dấu học xong
    let near = [], got = {};
    try {
      near = (await S.list("lessons", user ? [["published", true]] : [["published", true], ["public", true]])).filter(x => String(x.grade) === String(l.grade) && chapterOf(x) === chapterOf(l)).sort(byBook);
      if (stu()) got = Object.assign({}, await X.lessonsDone());
    } catch (e) {}
    const chapterList = () => near.length < 2 ? "" : `<details class="card chlist"${innerWidth > 640 ? " open" : ""}><summary><b>Bài trong chương</b>${stu() ? ` <span class="mut">${near.filter(x => got[x.id]).length}/${near.length} đã xong</span>` : ""}</summary>${near.map(x => `<a href="#/bai/${x.id}" class="${x.id === id ? "on" : ""}"><span>${h(x.title)}</span>${got[x.id] ? `<span class="tag ok">Xong</span>` : ""}</a>`).join("")}</details>`;
    const draw = async i => {
      main.innerHTML = `<p><a href="#/">Tất cả bài học</a></p><h1>${h(l.title)}</h1><div class="steps">${N.map((n, j) => `<button data-s="${j}" class="${i === j ? "on" : ""}">${j + 1}. ${n}</button>`).join("")}</div>${body[i]()}${i < 2 ? `<p class="next"><button class="pri" data-s="${i + 1}">Tiếp theo: ${N[i + 1]} →</button></p>` : ""}${i === 2 && stu() ? `<p class="next"><button id="les" class="${got[id] ? "" : "pri"}">${got[id] ? "✓ Đã học xong (bấm để bỏ)" : "✓ Đánh dấu đã học xong bài này"}</button></p>` : ""}${chapterList()}`;
      on("[data-s]", "click", b => draw(+b.dataset.s)); bindLogin();
      on("#les", "click", async b => { b.disabled = true; const now = !got[id]; try { await X.markLesson(id, now); got[id] = now; if (now) toast("Đã ghi: em học xong bài này."); } catch (e) { toast("Chưa lưu được, em kiểm tra mạng nhé."); } await draw(2); });
      on("[data-den]", "click", b => { const t = main.querySelector("#" + b.dataset.den); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });
      on("[data-giao]", "click", () => { preset = giaoCho(l, id); });
      if (i === 2) await dangCuaBai(main.querySelector("#dg"), id);
    };
    // chưa chỉ định bước thì mở bước đầu tiên có nội dung
    await draw(step != null && N[+step] ? +step : (l.theory || l.theoryFig || pdf) || !(v || dv.length) ? 0 : 1);
  }
  // Các dạng toán của bài: mỗi dạng một ô tròn, có video riêng (nếu có) và bài tập thực hành
  async function dsDang(id) {
    const where = user && user.teacher ? [["lessonId", id]] : stu() ? [["lessonId", id], ["published", true]] : [["lessonId", id], ["published", true], ["public", true]];
    try { return (await S.list("drills", where)).sort((a, b) => (a.order || 0) - (b.order || 0)); } catch (e) { return []; }
  }
  async function dangCuaBai(box, id) {
    const D = await dsDang(id), P = (stu() && await S.get("progress", user.uid)) || {}, done = P.done || {}, wrong = P.wrong || {};
    if (!box || !box.isConnected) return;
    box.innerHTML = D.length ? `<ol class="dang-ds">${D.map((d, i) => { const n = (d.questions || []).length, v = vidSrc(d.video), p = wrong[d.id] && n ? Math.round((n - wrong[d.id].length) / n * 100) : null;
      return `<li class="card${done[d.id] ? " done" : ""}"><div class="row sp"><i aria-hidden="true">${done[d.id] ? "★" : i + 1}</i><div class="ten"><b>Dạng ${i + 1}. ${h(tenDang(d))}</b><small class="mut">${n ? n + " câu tự luyện" : "Chưa có bài tự luyện"}${p === null ? "" : " · đúng " + p + "%"}${v ? "" : " · chưa có video"}${d.published ? "" : " · đang ẩn"}</small></div><div class="row">${n ? `<a class="btn pri" href="#/chang/${h(d.id)}">Luyện</a>` : ""}</div></div>${v ? khungVideo(v, tenDang(d)) : ""}</li>`; }).join("")}</ol>` : `<p class="card mut">Bài này chưa có dạng toán nào.</p>`;
  }
  const giaoCho = (l, id) => ({ kind: "bt", lessonId: id, grade: String(l.grade), chapter: chapterOf(l) || "", title: "Bài tập: " + l.title });
  function examCards(a) {
    if (!a.length) return `<p class="mut">Chưa có bài nào.</p>`;
    const now = Date.now();
    return a.sort((x, y) => (y.openAt || 0) - (x.openAt || 0)).map(e => `<div class="card row sp"><div><h3>${h(e.title)}</h3><span class="mut">${e.count} câu, ${e.minutes ? e.minutes + " phút" : "không giới hạn giờ"}${e.openAt > now ? ", mở lúc " + dt(e.openAt) : ""}${e.closeAt ? ", đóng lúc " + dt(e.closeAt) : ""}</span></div><a class="btn pri" href="#/lam/${e.id}">${e.openAt > now ? "Phòng chờ" : "Vào bài"}</a></div>`).join("");
  }
  const exams = k => X.works(k);

  function qHtml(q, i, a, k, res) {
    const L = "ABCD", d = k ? "disabled" : ""; let o;
    if (q.type === "tn") o = q.opts.map((t, j) => `<label class="opt ${k ? (j === k.a ? "right" : a === j ? "wrong" : "") : ""}"><input type="radio" name="q${i}" data-q="${i}" value="${j}" ${a === j ? "checked" : ""} ${d}><b>${L[j]}</b><span>${R(t)}</span></label>`).join("");
    else if (q.type === "ds") o = q.opts.map((t, j) => `<div class="tf"><div>${"abcd"[j]}) ${R(t)}${k ? ` <span class="tag ${a && a[j] === k.a[j] ? "ok" : "no"}">${k.a[j] ? "Đúng" : "Sai"}</span>` : ""}</div>${[true, false].map(v => `<label><input type="radio" name="q${i}_${j}" data-q="${i}" data-j="${j}" value="${v}" ${a && a[j] === v ? "checked" : ""} ${d}>${v ? "Đúng" : "Sai"}</label>`).join("")}</div>`).join("");
    else o = `<label class="f" style="margin-top:10px">Đáp số<input data-q="${i}" inputmode="text" autocomplete="off" maxlength="12" style="max-width:180px;display:block" value="${h(a || "")}" ${d}></label>${k ? `<p>Đáp án: <b>${h(num(k.a))}</b></p>` : ""}`;
    return `<div class="card q" id="q${i}"><div class="row sp"><h3>Câu ${i + 1}</h3>${k && q.dang ? `<span class="tag dang">${h(q.dang)}</span>` : ""}${res ? `<span class="tag ${res.ok ? "ok" : "no"}">${res.ok ? "Đúng" : "Chưa đúng hết"}</span>` : ""}</div><div>${R(q.text)}</div>${o}${k && k.sol ? `<div class="sol"><b>Lời giải.</b> ${R(k.sol)}</div>` : ""}</div>`;
  }
  const PART = { tn: "Phần I. Trắc nghiệm nhiều phương án lựa chọn", ds: "Phần II. Trắc nghiệm đúng sai", tln: "Phần III. Trả lời ngắn" };
  const paper = (qs, ans, keys, g) => qs.map((q, i) => (i === 0 || qs[i - 1].type !== q.type ? `<h2>${PART[q.type]}</h2>` : "") + qHtml(q, i, ans[i], keys && keys[i], g && g.per[i])).join("");
  const bindAns = (ans, save) => {
    on("[data-q]", "input", e => { const q = e.dataset.q; if (e.type === "radio") { if (e.dataset.j != null) { const c = Array.from({ length: 4 }, (_, j) => ans[q] && ans[q][j] != null ? ans[q][j] : null); c[+e.dataset.j] = e.value === "true"; ans[q] = c; } else ans[q] = +e.value; } else ans[q] = e.value.trim(); save(); });
  };

  // Gửi dần bài đang làm lên máy chủ (15 giây một lần và khi em rời trang)
  let saver = null;
  function makeSaver(sid) {
    let timer = 0, latest = null, ver = 0, stopped = false;
    const mark = text => { const el = document.querySelector("#sv"); if (el) el.textContent = text; };
    const push = async () => {
      clearTimeout(timer); timer = 0; if (stopped || !latest) return;
      const v = ver, answers = JSON.parse(JSON.stringify(latest));
      try { await S.set("submissions", sid, { answers, savedAt: S.SV }); if (v === ver) { ls.del("dirty_" + sid); latest = null; } mark("✓ Đã gửi lên máy chủ lúc " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })); }
      catch (x) { mark("⚠ Mới lưu trên máy này, chưa gửi được"); if (!timer && !stopped) timer = setTimeout(push, 30000); }
    };
    return { change(a) { latest = a; ver++; ls.set("dirty_" + sid, 1); if (!timer) timer = setTimeout(push, 15000); }, flush: () => { if (latest) push(); }, stop() { stopped = true; clearTimeout(timer); ls.del("dirty_" + sid); } };
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden && saver) saver.flush(); });
  addEventListener("hashchange", () => { if (saver) saver.flush(); });
  // Đã quá hạn nộp chưa (có 2 phút phòng mạng chậm, giống luật trên máy chủ)
  const overdue = (e, started, now) => e.minutes ? now > started + (e.minutes + 2) * 6e4 : !!e.closeAt && now > e.closeAt + 12e4;

  async function take(id) {
    const token = seq, e = await S.get("exams", id); if (!e) return main.innerHTML = "<p>Không tìm thấy bài.</p>";
    if (user.teacher) { const c = await S.get("content", id), k = await S.get("keys", id); return main.innerHTML = `<h1>${h(e.title)}</h1><p class="mut">Xem trước, kèm đáp án.</p>${paper(c.questions, k.keys.map(x => x.a), k.keys)}`; }
    const sid = id + "_" + user.uid; let sub = await S.get("submissions", sid);
    if (!sub) {
      const wait = e.openAt - Date.now(), closed = e.closeAt && Date.now() > e.closeAt;
      main.innerHTML = `<h1>${h(e.title)}</h1><div class="card start"><div class="facts"><div><b>${e.count}</b>câu hỏi</div><div><b>${e.minutes || "∞"}</b>${e.minutes ? "phút" : "không giới hạn giờ"}</div><div><b>1</b>lần nộp</div></div><ul>${e.minutes ? "<li>Đồng hồ chạy từ lúc bấm Bắt đầu, thoát ra vẫn tính giờ.</li>" : ""}<li>Bài làm được lưu trên máy và gửi dần lên máy chủ.</li><li>Kiểm tra kĩ trước khi nộp.</li></ul><button class="pri" id="st" ${wait > 0 || closed ? "disabled" : ""}>${closed ? "Đã đóng" : "Bắt đầu"}</button> <span class="clock" id="cd"></span></div>`;
      if (wait > 0) tick = setInterval(() => { const r = e.openAt - Date.now(); if (r <= 0) { clearInterval(tick); $("#cd").textContent = ""; $("#st").disabled = false; } else $("#cd").textContent = clock(r); }, 500);
      on("#st", "click", async b => { b.disabled = true; try { await S.set("submissions", sid, { uid: user.uid, examId: id, name: prof.name, lop: prof.lop, status: "doing", startedAt: S.SV, answers: {} }); const s = await S.get("submissions", sid); ls.set("off_" + sid, s.startedAt - Date.now()); } catch (x) { b.disabled = false; throw x; } route(); });
      return;
    }
    if (sub.status === "done") return result(e, sub);
    const c = await S.get("content", id); if (token !== seq) return;
    // Bài luyện "chấm ngay": tải đáp án để chấm từng câu; không tải được thì làm như bài thường
    let kk = null; if (e.instant) { try { kk = await S.get("keys", id); } catch (x) {} if (token !== seq) return; }
    const local = ls.get("ans_" + sid), off = ls.get("off_" + sid) || 0, end = e.minutes ? sub.startedAt + e.minutes * 6e4 : 0;
    // Máy này còn câu chưa gửi thì ưu tiên máy này, không thì lấy bản trên máy chủ (đổi máy vẫn làm tiếp được)
    const useLocal = local && (ls.get("dirty_" + sid) || !sub.savedAt), ans = useLocal ? local : Object.assign({}, local, sub.answers);
    const late = () => overdue(e, sub.startedAt, Date.now() + off);
    const clear = () => { if (saver) saver.stop(); ["ans_", "chk_", "dirty_"].forEach(p => ls.del(p + sid)); };
    // Quá giờ mà máy chủ đã có bài: chốt đúng bản đã lưu trong giờ làm
    if (sub.savedAt && late()) { let ok = false; try { await S.set("submissions", sid, { status: "done", submittedAt: S.SV }); ok = true; } catch (x) {} if (token !== seq) return; if (ok) { clear(); toast("Đã hết giờ, bài đã lưu của em được nộp."); return route(); } }
    saver = makeSaver(sid);
    // Nộp bài; nếu quá giờ nên bị từ chối thì nộp bản máy chủ đã có
    const submit = async a => {
      try { await S.set("submissions", sid, { status: "done", answers: a, submittedAt: S.SV }); }
      catch (x) { if (!late() || !sub.savedAt) throw x; await S.set("submissions", sid, { status: "done", submittedAt: S.SV }); }
      clear();
    };
    const chk0 = (ls.get("chk_" + sid) || []).concat(sub.savedAt ? Object.keys(sub.answers || {}).map(Number) : []);
    if (kk) return pane(e, c.questions, kk.keys, ans, new Set(chk0), {
      keep: (a, chk) => { ls.set("ans_" + sid, a); ls.set("chk_" + sid, [...chk]); if (chk.size) saver.change(Object.fromEntries([...chk].map(i => [i, a[i]]))); }, end, off,
      finish: submit
    });
    main.innerHTML = `<div class="bar"><span id="dn"></span><span class="clock" id="cd"></span><small class="mut" id="sv"></small><span class="row">${document.documentElement.requestFullscreen ? `<button type="button" id="full">⛶ Phòng thi</button>` : ""}<button class="pri" id="sb">Nộp bài</button></span><div class="qnav">${c.questions.map((q, i) => `${i === 0 || c.questions[i - 1].type !== q.type ? `<small>${{ tn: "I", ds: "II", tln: "III" }[q.type]}</small>` : ""}<button type="button" data-go="${i}" aria-label="Đến câu ${i + 1}">${i + 1}</button>`).join("")}</div></div><h1>${h(e.title)}</h1>${paper(c.questions, ans)}<div id="cf"></div>`;
    const isDone = i => { const a = ans[i]; return Array.isArray(a) ? a.length === 4 && a.every(x => x != null) : a != null && a !== ""; };
    const cnt = () => c.questions.filter((_, i) => isDone(i)).length, show = () => { $("#dn").textContent = `Đã làm ${cnt()}/${c.questions.length}`; main.querySelectorAll("[data-go]").forEach(b => b.classList.toggle("done", isDone(+b.dataset.go))); };
    on("[data-go]", "click", b => main.querySelector("#q" + b.dataset.go).scrollIntoView({ behavior: "smooth", block: "center" }));
    const flags = new Set(ls.get("flag_" + sid) || []), paint = () => main.querySelectorAll("[data-go]").forEach(b => b.classList.toggle("flag", flags.has(+b.dataset.go)));
    main.querySelectorAll(".q").forEach(q => { const i = +q.id.slice(1); q.querySelector("h3").insertAdjacentHTML("afterend", `<button type="button" class="mark" data-mark="${i}" aria-pressed="${flags.has(i)}">⚑ Xem lại</button>`); });
    on("[data-mark]", "click", b => { const i = +b.dataset.mark; flags.has(i) ? flags.delete(i) : flags.add(i); b.setAttribute("aria-pressed", flags.has(i)); ls.set("flag_" + sid, [...flags]); paint(); });
    on("#full", "click", () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => toast("Máy này không mở toàn màn hình được.")); });
    paint(); show(); bindAns(ans, () => { ls.set("ans_" + sid, ans); saver.change(ans); show(); });
    let sending = false;
    const send = async () => { if (sending) return; sending = true; $("#sb").disabled = true; try { await submit(ans); clearInterval(tick); toast("Đã nộp bài."); route(); } catch (x) { sending = false; const b = $("#sb"); if (b) b.disabled = false; throw x; } };
    on("#sb", "click", () => { const m = c.questions.length - cnt(); if (!m) return send(); $("#cf").innerHTML = `<div class="card"><p><b>Còn ${m} câu chưa làm xong.</b> Em vẫn muốn nộp?</p><button class="pri" id="y">Nộp luôn</button> <button id="n">Làm tiếp</button></div>`; $("#cf").scrollIntoView({ block: "center" }); on("#y", "click", send); on("#n", "click", () => { $("#cf").innerHTML = ""; }); });
    if (end) {
      let tried = false; const t = () => { const r = end - (Date.now() + off), k = $("#cd"); if (!k) return clearInterval(tick); k.textContent = clock(Math.max(0, r)); k.classList.toggle("low", r < 3e5); if (r <= 0 && !tried) { tried = true; send().catch(x => toast("Chưa nộp được: " + err(x) + " Báo " + C.goiLa + " nhé.")); } };
      tick = setInterval(t, 500); t();
    }
  }
  const clock = ms => { const s = Math.ceil(ms / 1000), H = Math.floor(s / 3600), p = x => String(x).padStart(2, "0"); return (H ? H + ":" : "") + p(Math.floor(s / 60) % 60) + ":" + p(s % 60); };
  // Màn luyện tập: chọn là chấm, bảng theo dõi bên phải. Có finish thì ghi lại lần làm đầu.
  function pane(e, qs, keys, ans, checked, opt = {}) {
    const n = qs.length, NAME = { tn: "Phần I · Trắc nghiệm", ds: "Phần II · Đúng / sai", tln: "Phần III · Trả lời ngắn" };
    let saved = false, saving = false;
    clearInterval(tick);
    main.innerHTML = `<div class="prhead"><h1>${h(e.title)}</h1><p>Chọn đáp án là chấm ngay, chấm rồi không sửa được. ${opt.finish ? `Lần làm này được ghi lại cho ${h(C.goiLa)}.` : "Lần luyện này không đổi điểm đã ghi."}</p></div>
<div class="pr"><div id="qs">${paper(qs, ans)}</div><aside class="card pside"><div class="row sp"><span class="trial">Điểm thử <b id="sc">0</b> / 10</span><span class="clock" id="cd"></span></div>
<p class="counts"><span class="g"><b id="ok">0</b> đúng</span><span class="r"><b id="no">0</b> sai</span><span><b id="left">${n}</b> chưa làm</span></p>
<button type="button" id="more" class="only-sm">Danh sách câu ▾</button>
<div class="pbody"><button type="button" id="allsol">👁 Ẩn lời giải</button>${e.lessonId ? ` <a class="btn" target="_blank" rel="noopener" href="#/bai/${h(e.lessonId)}">📖 Lý thuyết</a>` : ""}
${Object.keys(NAME).map(t => { const g = qs.map((q, i) => [q, i]).filter(x => x[0].type === t); return g.length ? `<h4>${NAME[t]}</h4><div class="pgrid">${g.map(x => `<button type="button" data-go="${x[1]}" aria-label="Đến câu ${x[1] + 1}">${x[1] + 1}</button>`).join("")}</div>` : ""; }).join("")}
<p id="end"></p></div></aside></div>`;
    const root = main.querySelector(".pr"), card = i => root.querySelector("#q" + i);
    const full = i => { const a = ans[i]; return qs[i].type === "ds" ? Array.isArray(a) && a.length === 4 && a.every(x => x != null) : a != null && a !== ""; };
    const stats = () => {
      const picked = {}; checked.forEach(i => picked[i] = ans[i]); const g = T.grade(qs, keys, picked), ok = [...checked].filter(i => g.per[i].ok).length;
      $("#sc").textContent = num(g.score); $("#ok").textContent = ok; $("#no").textContent = checked.size - ok; $("#left").textContent = n - checked.size;
      root.querySelectorAll("[data-go]").forEach(b => { const i = +b.dataset.go; b.className = checked.has(i) ? (g.per[i].ok ? "ok" : "no") : ""; });
    };
    const lock = i => {
      const g = T.grade([qs[i]], [keys[i]], { 0: ans[i] });
      card(i).outerHTML = qHtml(qs[i], i, ans[i], keys[i], g.per[0]);
      if (keys[i].sol) card(i).insertAdjacentHTML("beforeend", `<div class="row ckrow"><button type="button" data-sol="${i}">Ẩn lời giải</button></div>`);
    };
    const end = () => {
      const box = $("#end"); if (!box) return;
      if (!opt.finish || saved) box.innerHTML = `${saved ? `<span class="tag ok">Đã ghi kết quả</span> ` : ""}<button type="button" id="redo">↻ Làm lại từ đầu</button>`;
      else box.innerHTML = `<button type="button" class="pri" id="done">Nộp bài</button>`;
      const r = $("#redo"); if (r) r.onclick = () => { pane(Object.assign({}, e, { minutes: 0 }), qs, keys, {}, new Set()); scrollTo(0, 0); };
      const d = $("#done"); if (d) d.onclick = () => { if (checked.size < n && !d.dataset.sure) { d.dataset.sure = 1; d.textContent = `Còn ${n - checked.size} câu. Bấm lần nữa để nộp`; return; } finish(); };
    };
    const finish = async () => {
      if (saving || saved) return; saving = true;
      const picked = {}; checked.forEach(i => picked[i] = ans[i]);
      try { await opt.finish(picked); saved = true; clearInterval(tick); toast("Đã ghi kết quả."); } catch (x) { toast("Chưa nộp được: " + err(x) + " Em bấm Nộp bài lại nhé."); }
      saving = false; end();
    };
    const check = i => {
      if (checked.has(i) || saved) return;
      if (!full(i)) return toast("Em trả lời đủ câu này rồi hãy chấm.");
      checked.add(i); if (opt.keep) opt.keep(ans, checked); lock(i); stats();
      if (opt.finish && checked.size === n) finish();
    };
    qs.forEach((q, i) => { if (q.type === "tln" && !checked.has(i)) card(i).insertAdjacentHTML("beforeend", `<div class="row ckrow"><button type="button" class="pri" data-one="${i}">Chấm</button></div>`); });
    root.addEventListener("input", ev => {
      const el = ev.target, q = el.dataset.q; if (q == null || checked.has(+q)) return;
      if (el.dataset.j != null) { const c = Array.from({ length: 4 }, (_, j) => ans[q] && ans[q][j] != null ? ans[q][j] : null); c[+el.dataset.j] = el.value === "true"; ans[q] = c; }
      else ans[q] = el.type === "radio" ? +el.value : el.value.trim();
      if (opt.keep) opt.keep(ans, checked);
      if (qs[+q].type !== "tln" && full(+q)) check(+q);
    });
    root.addEventListener("keydown", ev => { const q = ev.target.dataset.q; if (ev.key === "Enter" && q != null && qs[+q].type === "tln") { ev.preventDefault(); check(+q); } });
    root.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.one != null) check(+b.dataset.one);
      else if (b.dataset.go != null) card(+b.dataset.go).scrollIntoView({ behavior: "smooth", block: "center" });
      else if (b.dataset.sol != null) { const x = card(+b.dataset.sol).querySelector(".sol"); x.hidden = !x.hidden; b.textContent = x.hidden ? "Xem lời giải" : "Ẩn lời giải"; }
      else if (b.id === "allsol") { const off = root.classList.toggle("nosol"); b.textContent = off ? "👁 Xem lời giải" : "👁 Ẩn lời giải"; root.querySelectorAll(".sol").forEach(x => x.hidden = false); root.querySelectorAll("[data-sol]").forEach(x => x.textContent = "Ẩn lời giải"); }
      else if (b.id === "more") root.classList.toggle("open");
    });
    checked.forEach(lock); stats(); end();
    if (opt.end) {
      let tried = false; const t = () => { const r = opt.end - (Date.now() + (opt.off || 0)), k = $("#cd"); if (!k) return clearInterval(tick); k.textContent = clock(Math.max(0, r)); k.classList.toggle("low", r < 3e5); if (r <= 0 && !tried) { tried = true; finish(); } };
      tick = setInterval(t, 500); t();
    }
  }
  async function result(e, sub) {
    const note = await X.noteOf(sub.id), said = note && note.text ? `<div class="card said"><b>💬 Lời nhận xét của ${h(C.goiLa)}</b><p>${h(note.text)}</p></div>` : "";
    if (!e.revealed) return main.innerHTML = `<h1>${h(e.title)}</h1>${said}<div class="card"><h3>Đã nộp lúc ${dt(sub.submittedAt)}</h3><p>Điểm và lời giải sẽ hiện ở đây khi ${h(C.goiLa)} công bố.</p></div>`;
    const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]), g = T.grade(c.questions, k.keys, sub.answers);
    main.innerHTML = `<h1>${h(e.title)}</h1>${said}<div class="card result"><div class="dial" style="--p:${g.score * 10}"><b>${num(g.score)}</b><small>trên 10</small></div><div><h3>${g.score >= 8 ? "Xuất sắc! Em nắm bài rất chắc." : g.score >= 6.5 ? "Khá tốt! Xem lại vài câu là ổn." : g.score >= 5 ? "Đạt rồi. Đọc kĩ lời giải để lên điểm nhé." : "Đừng nản. Đọc lời giải rồi luyện lại nhé."}</h3><p class="mut">Đúng trọn vẹn ${g.right}/${c.questions.length} câu</p><div class="row"><button id="again" class="pri">Luyện lại (không tính điểm)</button><a class="btn" href="#/onlai">Sổ câu sai</a></div></div></div>${X.dangBox(c.questions, g.per)}${paper(c.questions, sub.answers || {}, k.keys, g)}`;
    on("#again", "click", () => { if (e.instant) { pane(e, c.questions, k.keys, {}, new Set()); return scrollTo(0, 0); } const a = {}; main.innerHTML = `<h1>Luyện lại: ${h(e.title)}</h1>${paper(c.questions, a)}<button class="pri" id="ck">Chấm bài</button>`; scrollTo(0, 0); bindAns(a, () => {}); on("#ck", "click", () => { const r = T.grade(c.questions, k.keys, a); main.innerHTML = `<h1>Luyện lại: ${h(e.title)}</h1><div class="card"><span class="score">${num(r.score)}</span> / 10</div>${paper(c.questions, a, k.keys, r)}`; scrollTo(0, 0); }); });
  }
  async function review(box, only) {
    const [subs, all] = await Promise.all([S.list("submissions", [["uid", user.uid]]), S.list("exams", [["published", true]])]);
    const ids = only && only.map(e => e.id), L = {}, wrong = []; 
    if (!ids) all.splice(0, all.length, ...await inGrade(all));
    const list = all.filter(e => e.revealed && (!ids || ids.includes(e.id)) && subs.some(s => s.examId === e.id && s.status === "done"));
    const data = await Promise.all(list.map(e => Promise.all([S.get("content", e.id), S.get("keys", e.id)]))); const marks = [];
    list.forEach((e, n) => { const s = subs.find(x => x.examId === e.id), [c, k] = data[n], g = T.grade(c.questions, k.keys, s.answers); L[e.id] = [e.title, g.right, c.questions.length]; g.per.forEach((p, i) => { marks.push([c.questions[i], p.ok]); if (!p.ok) wrong.push([e, c.questions[i], k.keys[i]]); }); });
    if (!list.length) return box.innerHTML = `<p class="mut">Chưa có bài nào được chấm. Em làm phần Luyện tập trước nhé.</p>`;
    box.innerHTML = `<h2>Mức độ nắm bài</h2>${Object.values(L).map(([t, r, n]) => `<div class="card"><div class="row sp"><b>${h(t)}</b><span>${r}/${n} câu đúng</span></div><div class="meter"><i style="width:${n ? r / n * 100 : 0}%"></i></div></div>`).join("")}${only ? X.lessonDang(marks) : ""}<h2>Sổ câu sai (${wrong.length})</h2><div id="ws"></div>`;
    const w = box.querySelector("#ws"); if (!wrong.length) return w.innerHTML = `<p>Không có câu sai nào.</p>`;
    const ans = {};
    w.innerHTML = wrong.map(([e, q], i) => `<div data-w="${i}">${qHtml(q, i, undefined)}<p style="margin:-4px 0 18px"><button data-ck="${i}">Kiểm tra câu này</button> <span class="mut">${h(e.title)}</span></p></div>`).join("");
    bindAns(ans, () => {});
    on("[data-ck]", "click", b => { const i = +b.dataset.ck, [, q, k] = wrong[i], g = T.grade([q], [k], { 0: ans[i] }); w.querySelector(`[data-w="${i}"]`).innerHTML = qHtml(q, i, ans[i], k, g.per[0]); });
  }

  // ===== GIÁO VIÊN =====
  // Danh sách lớp do giáo viên tạo: site/classes = { list: [{ name, grade }] }
  const classes = async () => { const d = await S.get("site", "classes"); return (d && d.list) || []; };
  const OTHER = "Lớp khác";
  // Trang chi tiết một học sinh: thông tin, bài đã làm, từng chặng
  async function gvStudent(uid) {
    const [u, C2, L, E, subs, P, D] = await Promise.all([S.get("users", uid), classes(), S.list("lessons"), S.list("exams"), S.list("submissions", [["uid", uid]]), S.get("progress", uid), S.list("drills")]);
    if (!u) return go("#/gv/hocsinh");
    const grade = String((C2.find(c => c.name === u.lop) || {}).grade || "");
    const done = (P && P.done) || {}, wrong = (P && P.wrong) || {}, G = done._game || { xp: 0, streak: 0, day: "" }, best = G.best || {};
    const N = { pending: "Chờ duyệt", approved: "Đang học", blocked: "Đã khóa" };
    // bài tập và đề thi: đúng khối của em, cộng mọi bài em đã mở
    const rows = [];
    for (const e of E) {
      const s = subs.find(x => x.examId === e.id), g = String(examGrade(e, L) || "");
      if (!s && !(e.published && (!grade || !g || g === grade))) continue;
      let score = "";
      if (s && s.status === "done") { const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]); if (c && k) score = num(T.grade(c.questions, k.keys, s.answers).score); }
      rows.push({ e, s, score, k: kindOf(e) });
    }
    const list = k => {
      const a = rows.filter(r => r.k === k), n = a.filter(r => r.s && r.s.status === "done").length;
      return `<h2>${KIND[k]} <span class="mut">đã nộp ${n}/${a.length}</span></h2>${a.length ? `<div class="tw"><table><tr><th>Tên</th><th>Tình trạng</th><th>Điểm</th><th>Nộp lúc</th></tr>${a.map(r => `<tr><td>${h(r.e.title)}</td><td>${!r.s ? `<span class="tag">Chưa làm</span>` : r.s.status === "done" ? `<span class="tag ok">Đã nộp</span>` : `<span class="tag">Đang làm</span>`}</td><td><b>${r.score}</b></td><td>${r.s && r.s.submittedAt ? dt(r.s.submittedAt) : ""}</td></tr>`).join("")}</table></div>` : `<p class="mut">Chưa có ${KIND[k].toLowerCase()} nào.</p>`}`;
    };
    const gr = d => String(d.grade || "12"), joined = d => done[d.id] || best[d.id] != null || wrong[d.id];
    const stages = D.filter(d => joined(d) || (d.published && (!grade || gr(d) === grade))).sort((a, b) => gr(b).localeCompare(gr(a)) || String(a.topic || "").localeCompare(String(b.topic || ""), "vi") || String(a.section || "").localeCompare(String(b.section || ""), "vi") || (a.order || 0) - (b.order || 0));
    const stageRow = d => {
      const n = d.questions.length, right = best[d.id] != null ? best[d.id] : wrong[d.id] ? n - wrong[d.id].length : null;
      return `<tr><td>${h(d.title)}<br><small class="mut">Toán ${h(gr(d))} · ${h(d.topic || "Ôn tập chung")} · ${h(d.section || "Khởi động")}</small></td><td>${done[d.id] ? `<span class="tag ok">Đã qua</span>` : joined(d) ? `<span class="tag no">Chưa đạt</span>` : `<span class="tag">Chưa chơi</span>`}</td><td>${right === null ? "" : Math.max(0, Math.min(right, n)) + "/" + n}</td></tr>`;
    };
    main.innerHTML = `<p><a href="#/gv/hocsinh">Danh sách học sinh</a></p><h1>${h(u.name)}</h1>
<div class="card"><p>Lớp: <b>${h(u.lop || "Chưa xếp")}</b> · <span class="tag ${u.status === "approved" ? "ok" : u.status === "blocked" ? "no" : ""}">${N[u.status] || ""}</span></p><p>Điện thoại: ${h(u.sdt || "chưa ghi")}<br>Email: <span style="overflow-wrap:anywhere">${h(u.email || "")}</span></p><p><b>${X.xpOf(P, D)}</b> XP · chơi lần cuối: ${G.day ? h(G.day.split("-").reverse().join("/")) : "chưa chơi"} · tham gia <b>${stages.filter(joined).length}</b> chặng, qua <b>${stages.filter(d => done[d.id]).length}</b></p></div>
<form class="card" id="sua"><h3>Cập nhật thông tin</h3><label class="f">Họ và tên<input name="ten" required maxlength="99" value="${h(u.name)}"></label><div class="g2"><label class="f">Lớp<select name="lop">${C2.some(c => c.name === u.lop) ? "" : `<option value="${h(u.lop || "")}" selected>${h(u.lop || "Chưa xếp")}</option>`}${C2.map(c => `<option ${c.name === u.lop ? "selected" : ""}>${h(c.name)}</option>`).join("")}</select></label><label class="f">Điện thoại<input name="sdt" inputmode="tel" maxlength="19" value="${h(u.sdt || "")}"></label></div><button class="pri">Lưu thay đổi</button></form>
<div class="card zone"><div><b>Xóa học sinh khỏi web</b><br><small class="mut">Xóa vĩnh viễn hồ sơ và toàn bộ bài làm của em.</small></div><button type="button" class="danger ghost" id="xoahs">Xóa học sinh</button></div>
${X.planBox(uid, u, stages, rows, P)}
${list("bt")}${list("de")}
<h2>Chặng luyện <span class="mut">tham gia ${stages.filter(joined).length}/${stages.length}</span></h2>${stages.length ? `<div class="tw"><table><tr><th>Chặng</th><th>Tình trạng</th><th>Số câu đúng cao nhất</th></tr>${stages.map(stageRow).join("")}</table></div>` : `<p class="mut">Chưa có chặng nào.</p>`}`;
    X.bindPlan(uid, () => gvStudent(uid));
    on("#xoahs", "click", () => askDelete({ ...u, id: uid }, () => go("#/gv/hocsinh")));
    on("#sua", "submit", async (f, ev) => { ev.preventDefault(); const name = f.ten.value.trim(); if (!name) return toast("Nhập họ và tên."); await S.set("users", uid, { name, lop: f.lop.value, sdt: f.sdt.value.trim() }); if (await S.get("rank", uid)) await S.set("rank", uid, { name, lop: f.lop.value }); toast("Đã cập nhật."); gvStudent(uid); });
  }
  // Bỏ khỏi lớp: giữ tài khoản và toàn bộ bài làm
  async function leaveClass(u) {
    await S.set("users", u.id, { lop: OTHER });
    if (await S.get("rank", u.id)) await S.set("rank", u.id, { lop: OTHER });
  }
  // Xóa hẳn: bài nộp, tiến độ, xếp hạng rồi mới đến hồ sơ (lỗi giữa chừng thì em vẫn còn trong danh sách để xóa lại)
  async function askDelete(u, after) {
    const subs = await S.list("submissions", [["uid", u.id]]);
    const box = document.createElement("div"); box.className = "modal";
    box.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="xt"><h2 id="xt">Xóa học sinh này?</h2><p><b>${h(u.name)}</b><br><small class="mut">${h(u.email || "")}</small></p><p>Sẽ xóa vĩnh viễn hồ sơ, <b>${subs.length} bài đã nộp hoặc đang làm</b>, tiến độ chặng luyện và điểm xếp hạng. Không khôi phục được.</p><p class="mut">Nếu em chỉ nghỉ tạm, hãy dùng “Khóa” hoặc “Bỏ khỏi lớp”.</p><div class="row"><button type="button" id="xk">Hủy</button><button type="button" class="danger" id="xc">Xóa vĩnh viễn</button></div></div>`;
    main.append(box);
    const shut = () => box.remove();
    box.querySelector("#xk").onclick = shut; box.querySelector("#xk").focus();
    box.onclick = e => { if (e.target === box) shut(); };
    box.onkeydown = e => { if (e.key === "Escape") shut(); };
    box.querySelector("#xc").onclick = async e => {
      e.target.disabled = true;
      try {
        for (const s of subs) { try { await S.del("notes", s.id); } catch (x) {} await S.del("submissions", s.id); }
        try { for (const g of await S.list("signups", [["uid", u.id]])) await S.del("signups", g.id); } catch (x) {}
        await S.del("progress", u.id); await S.del("rank", u.id); await S.del("users", u.id);
      } catch (x) { e.target.disabled = false; return toast("Chưa xóa được: " + err(x)); }
      shut(); toast("Đã xóa " + u.name + "."); after();
    };
  }
  let lopXem = null; // lớp đang chọn ở trang Học sinh
  async function gvStudents() {
    const [all, C2, subs, prog, D] = await Promise.all([S.list("users"), classes(), S.list("submissions"), S.list("progress"), S.list("drills")]);
    const ids = new Set(D.map(d => d.id));
    const brief = u => { const done = ((prog.find(p => p.id === u.id) || {}).done) || {}; return `Đã nộp ${subs.filter(s => s.uid === u.id && s.status === "done").length} bài · qua ${Object.keys(done).filter(k => ids.has(k)).length} chặng`; };
    const a = all.sort((x, y) => (x.status === "pending" ? 0 : 1) - (y.status === "pending" ? 0 : 1) || x.name.localeCompare(y.name, "vi")), p = a.filter(x => x.status === "pending"), N = { pending: "Chờ duyệt", approved: "Đang học", blocked: "Đã khóa" };
    const names = C2.map(c => c.name), loose = a.filter(u => !names.includes(u.lop));
    const pickClass = u => `<select data-as="${u.id}" aria-label="Xếp lớp cho ${h(u.name)}">${names.includes(u.lop) ? "" : `<option value="" selected>${u.lop && u.lop !== OTHER ? "Em ghi: " + h(u.lop) : "Chưa xếp"}</option>`}${names.map(n => `<option ${n === u.lop ? "selected" : ""}>${h(n)}</option>`).join("")}${names.includes(u.lop) ? `<option value="${OTHER}">Bỏ khỏi lớp</option>` : ""}</select>`;
    const table = list => list.length ? `<div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Điện thoại</th><th>Trạng thái</th><th></th></tr>${list.map(u => `<tr><td><div class="who"><span class="ava c${(u.name.length + u.name.charCodeAt(0)) % 5}" aria-hidden="true">${h(u.name.trim().split(/\s+/).pop().charAt(0).toUpperCase())}</span><div><a href="#/gv/hs/${u.id}"><b>${h(u.name)}</b></a><br><small class="mut">${brief(u)}</small><br><small class="mut mail">${h(u.email)}</small></div></div></td><td>${pickClass(u)}</td><td>${h(u.sdt || "")}</td><td><span class="tag ${u.status === "approved" ? "ok" : u.status === "blocked" ? "no" : ""}">${N[u.status]}</span></td><td class="acts"><button data-u="${u.id}" data-v="${u.status === "approved" ? "blocked" : "approved"}">${u.status === "approved" ? "Khóa" : u.status === "blocked" ? "Mở lại" : "Duyệt"}</button> <a class="btn" href="#/gv/hs/${u.id}">Xem, sửa</a>${names.includes(u.lop) ? ` <button data-out="${u.id}">Bỏ khỏi lớp</button>` : ""} <button class="danger ghost" data-xoa="${u.id}">Xóa</button></td></tr>`).join("")}</table></div>` : `<p class="mut">Chưa có em nào trong lớp này.</p>`;
    const views = [...C2.map((c, i) => ({ v: "l" + c.name, t: c.name, i, c, list: a.filter(u => u.lop === c.name) })), ...(loose.length ? [{ v: "loose", t: "Chưa xếp lớp", list: loose }] : []), ...(p.length ? [{ v: "cho", t: "Đang chờ duyệt", list: p }] : []), { v: "all", t: "Tất cả học sinh", list: a }];
    const cur = views.find(x => x.v === lopXem) || views.find(x => x.v === "cho") || views[0]; lopXem = cur.v;
    main.innerHTML = `<div class="row sp"><h1>Học sinh (${a.length})</h1>${p.length ? `<button class="pri" id="all">Duyệt cả ${p.length} em đang chờ</button>` : ""}</div>
<div class="tiles"><div class="card stat"><b>${a.filter(u => u.status === "approved").length}</b>đang học</div><div class="card stat ${p.length ? "hot" : ""}"><b>${p.length}</b>chờ duyệt</div><div class="card stat"><b>${C2.length}</b>lớp</div><div class="card stat"><b>${loose.length}</b>chưa xếp lớp</div></div>
<div class="g2"><label class="f">Tìm học sinh<input id="tim" type="search" placeholder="Gõ tên, điện thoại hoặc email"></label><label class="f">Chọn lớp<select id="lx">${views.map(x => `<option value="${h(x.v)}" ${x === cur ? "selected" : ""}>${h(x.t)} (${x.list.length} em)</option>`).join("")}</select></label></div>
<div class="row sp"><h2>${h(cur.t)} <span class="mut">${cur.c ? "Toán " + h(cur.c.grade) + " · " : ""}${cur.list.length} em</span></h2>${cur.c ? `<button class="bad" data-rm="${cur.i}">Xóa lớp</button>` : ""}</div>
${a.length ? table(cur.list) : `<p class="mut">Chưa có em nào. Gửi địa chỉ web cho lớp để các em đăng nhập.</p>`}
<details style="margin-top:16px" ${C2.length ? "" : "open"}><summary><b>+ Tạo lớp mới</b></summary><form class="card" id="nc"><div class="g2"><label class="f">Tên lớp<input name="n" required maxlength="60" placeholder="12A10"></label><label class="f">Khối<select name="g"><option>12</option><option>11</option><option>10</option></select></label></div><button class="pri">Tạo lớp</button></form></details>`;
    on("#tim", "input", el => { const q = el.value.trim().toLowerCase(); main.querySelectorAll("table tr").forEach((r, i) => { if (i) r.hidden = !r.textContent.toLowerCase().includes(q); }); });
    on("[data-out]", "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để bỏ"; return; } b.disabled = true; await leaveClass(a.find(u => u.id === b.dataset.out)); toast("Đã bỏ khỏi lớp."); gvStudents(); });
    on("[data-xoa]", "click", b => askDelete(a.find(u => u.id === b.dataset.xoa), gvStudents));
    on("#lx", "change", el => { lopXem = el.value; gvStudents(); });
    const saveClasses = list => S.set("site", "classes", { list });
    on("#nc", "submit", async (f, e) => { e.preventDefault(); const n = f.n.value.trim(); if (!n || n === OTHER) return toast("Đặt tên lớp khác nhé."); if (names.includes(n)) return toast("Đã có lớp này."); await saveClasses([...C2, { name: n, grade: f.g.value }]); lopXem = "l" + n; gvStudents(); });
    on("[data-rm]", "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa lớp"; return; } await saveClasses(C2.filter((_, i) => i !== +b.dataset.rm)); gvStudents(); });
    on("[data-as]", "change", async el => { if (!el.value) return; await S.set("users", el.dataset.as, { lop: el.value }); toast("Đã xếp lớp."); gvStudents(); });
    on("[data-u]", "click", async b => { await S.set("users", b.dataset.u, { status: b.dataset.v }); gvStudents(); });
    on("#all", "click", async () => { await Promise.all(p.map(u => S.set("users", u.id, { status: "approved" }))); gvStudents(); });
  }
  const ck = (n, t, v) => `<label class="c"><input type="checkbox" name="${n}" ${v ? "checked" : ""}>${t}</label>`;
  const delBtn = (sel, f) => on(sel, "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa"; return; } await f(b); });
  function qr(path, title, note) {
    const u = location.href.split("#")[0] + path; let img = "";
    try { const q = window.qrcode(0, "M"); q.addData(u); q.make(); img = `<img src="${q.createDataURL(6, 12)}" alt="Mã QR" width="220">`; } catch (e) {}
    return `<div class="card"><h3>${title}</h3><p class="mut">${note} <span style="overflow-wrap:anywhere">${h(u)}</span></p>${img}</div>`;
  }
  async function gvLessons(id) {
    if (id) {
      const l = id === "moi" ? { grade: "12", order: 1, published: true, ...bhPreset } : await S.get("lessons", id);
      bhPreset = null;
      main.innerHTML = `<p><a href="#/gv/baihoc">Tất cả bài học</a></p><div class="row sp"><h1>${id === "moi" ? "Thêm bài học" : "Sửa bài học"}</h1>${id === "moi" ? "" : `<a class="btn" href="#/bai/${h(id)}">👀 Xem như học sinh</a>`}</div><form class="card"><div class="g2"><label class="f">Khối<select name="grade">${["12", "11", "10", "9", "8", "7", "6"].map(x => `<option ${x === String(l.grade) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Thứ tự<input name="order" type="number" value="${h(l.order)}"></label></div><label class="f">Chương<span id="chf"></span></label><label class="f">Bài trong sách<select name="bai"></select></label><label class="f">Tên bài<input name="title" required value="${h(l.title)}"></label><label class="f">Link YouTube<input name="video" type="url" value="${h(l.video)}" placeholder="https://youtu.be/…"></label><label class="f">Link PDF (Google Drive, để chế độ ai có link đều xem được)<input name="pdf" type="url" value="${h(l.pdf)}"></label><label class="f">Lí thuyết (gõ công thức trong $…$)<textarea name="theory" rows="12">${h(l.theory)}</textarea></label><div class="row chen"><span class="mut">Chèn nhanh:</span>${["Dạng 1: ", "Phương pháp. ", "Ví dụ. ", "Lời giải. ", "Định nghĩa. ", "Chú ý. "].map(x => `<button type="button" data-chen="${x}">${x.trim().replace(/[.:]$/, "")}</button>`).join("")}</div><p class="mut">Dán thẳng từ TeX cũng được. Dòng bắt đầu bằng “Dạng 1:”, “Định nghĩa.”, “Ví dụ.”, “Chú ý.”… sẽ tự thành khung màu.</p><div class="card lt-page" id="pv"></div>${ck("published", "Hiện cho học sinh", l.published)}${ck("public", "Bài mở: ai cũng xem được, không cần đăng nhập", l.public)}<div class="row"><button class="pri">Lưu</button>${id !== "moi" ? `<button type="button" class="bad" id="del">Xóa bài</button>` : ""}</div></form>${id !== "moi" ? qr("#/bai/" + id, "Mã QR của bài", "Lưu ảnh này rồi chèn vào phiếu học tập.") : ""}`;
      const f = main.querySelector("form");
      // Khối 10-12 chọn chương theo sách; khối khác gõ tay
      const chField = name => {
        const g = f.grade.value, chs = window.CHUONG.of(g), cur = window.CHUONG.find(g, "", name);
        $("#chf").innerHTML = chs.length ? `<select name="chapter" required><option value="">Chọn chương…</option>${chs.map(c => `<option value="${h(c.title)}" ${c.id === cur ? "selected" : ""}>${h(c.label)}</option>`).join("")}${name && !cur ? `<option value="${h(name)}" selected>Tên cũ: ${h(name)}</option>` : ""}</select>` : `<input name="chapter" required value="${h(name)}">`;
      };
      chField(l.chapter);
      const chNow = () => window.CHUONG.of(f.grade.value).find(c => c.id === window.CHUONG.find(f.grade.value, "", f.chapter.value));
      const baiField = cur => { const c = chNow(), bs = c ? c.bai : []; f.bai.innerHTML = `<option value="">${bs.length ? "Chọn bài…" : "Không theo mục lục"}</option>` + bs.map(b => `<option value="${b.n}" ${b.n === cur ? "selected" : ""}>Bài ${b.n}. ${h(b.title)}</option>`).join(""); };
      baiField(window.CHUONG.slot(l, chNow()));
      f.grade.addEventListener("change", () => { chField(""); baiField(0); });
      $("#chf").addEventListener("change", () => baiField(0));
      // chọn bài thì điền sẵn tên, nhưng không ghi đè tên thầy tự đặt
      f.bai.onchange = () => { const all = window.CHUONG.of(f.grade.value).flatMap(c => c.bai), pick = all.find(b => b.n === +f.bai.value); if (pick && (!f.title.value.trim() || all.some(b => b.title === f.title.value.trim()))) { f.title.value = pick.title; f.order.value = pick.n; } };
      const pv = () => $("#pv").innerHTML = window.LiThuyet.html(f.theory.value) || `<span class="mut">Xem trước lí thuyết</span>`; pv(); f.theory.oninput = pv;
      on("[data-chen]", "click", b => { const t = f.theory, at = t.selectionStart, before = t.value.slice(0, at), add = (before && !before.endsWith("\n") ? "\n\n" : "") + b.dataset.chen; t.setRangeText(add, at, t.selectionEnd, "end"); t.focus(); pv(); });
      if (id !== "moi") {
        const mine = (await S.list("exams")).filter(e => e.lessonId === id);
        main.querySelector("form").insertAdjacentHTML("afterend", `<div class="card" id="btbai"><h3>Bài tập của bài này</h3>${mine.length ? mine.map(e => `<div class="row sp"><span>${h(e.title)} <span class="mut">${e.count} câu${e.published ? "" : " · đang ẩn"}</span></span><a class="btn" href="#/gv/de/${e.id}">Sửa</a></div>`).join("") : `<p class="mut">Chưa có bài tập. Bấm nút dưới, dán đề TeX rồi lưu, học sinh sẽ thấy ở bước “Bài tập”.</p>`}<p><a class="btn pri" href="#/gv/de/moibt" data-giao>+ Thêm bài tập cho bài này</a></p></div>`);
        const D = await dsDang(id), co = D.map(d => d.title.trim().toLowerCase());
        const goiY = window.LiThuyet.parts(l.theory).filter(p => p.k === "dang").map(p => p.head.replace(/^Dạng(\s+(toán\s*)?\d+)?\s*[.:]\s*/i, "").trim()).filter(t => t && !co.includes(t.toLowerCase()));
        main.querySelector("form").insertAdjacentHTML("afterend", `<div class="card" id="dgbai"><h3>Dạng toán của bài này</h3>${D.length ? D.map((d, i) => `<div class="row sp"><span>Dạng ${i + 1}. ${h(d.title)} <span class="mut">${(d.questions || []).length} câu${d.video ? " · có video" : ""}${d.published ? "" : " · đang ẩn"}</span></span><a class="btn" href="#/gv/chang/${d.id}">Sửa</a></div>`).join("") : `<p class="mut">Chưa có dạng nào. Mỗi dạng gồm tên, link video và đề TeX.</p>`}<p class="row">${goiY.map(t => `<button type="button" data-dang="${h(t)}">+ ${h(t)}</button>`).join("")}<button type="button" class="pri" data-dang="">+ Thêm dạng</button></p></div>`);
        on("[data-dang]", "click", b => { X.presetDang({ lessonId: id, grade: String(l.grade), title: b.dataset.dang, topic: l.title, section: "Dạng toán", order: D.length + 1, public: !!l.public }); go("#/gv/chang/moi"); });
        on("[data-giao]", "click", () => { preset = giaoCho(l, id); });
      } else main.querySelector("form").insertAdjacentHTML("afterend", `<p class="mut">Lưu bài xong, mở lại bài là có nút thêm dạng toán và bài tập.</p>`);
      on("form", "submit", async (_, e) => { e.preventDefault(); const errs = [], fig = /tikzpicture/.test(f.theory.value) ? await window.TikZ.text(f.theory.value, errs, "Lí thuyết") : ""; if (errs.length) return toast(errs[0]); await S.set("lessons", id === "moi" ? null : id, { theoryFig: fig, grade: f.grade.value, order: +f.order.value || 0, chapter: f.chapter.value.trim(), bai: +f.bai.value || 0, title: f.title.value.trim(), video: f.video.value.trim(), pdf: f.pdf.value.trim(), theory: f.theory.value, published: f.published.checked, public: f.public.checked }); toast("Đã lưu."); if (bhView.g !== f.grade.value) bhView.open = null; bhView.g = f.grade.value; if (bhView.open) bhView.open.add(window.CHUONG.find(f.grade.value, "", f.chapter.value) || "none"); go("#/gv/baihoc"); });
      return delBtn("#del", async () => { await S.del("lessons", id); go("#/gv/baihoc"); });
    }
    const a = (await S.list("lessons")).sort(byBook), C2 = window.CHUONG;
    const grades = ["10", "11", "12", ...new Set(a.map(l => String(l.grade)).filter(g => !["10", "11", "12"].includes(g)))];
    if (!grades.includes(bhView.g)) bhView.g = ["12", "11", "10"].find(g => a.some(l => String(l.grade) === g)) || "12";
    const g = bhView.g, mine = a.filter(l => String(l.grade) === g), chs = C2.of(g);
    const DG = (await S.list("drills").catch(() => [])).filter(d => d.lessonId);
    mine.forEach(l => { l.coVideoDang = DG.some(d => d.lessonId === l.id && vidSrc(d.video)); });
    const loose = chs.length ? mine.filter(l => !chapterOf(l)) : mine;
    // Lần đầu vào khối: mở sẵn các chương đang có bài
    if (!bhView.open) bhView.open = new Set([...chs.map(c => c.id), ...mine.map(l => chapterOf(l) || "none")]);
    const box = (key, label, list, add, cls, c) => {
      const book = c && c.bai.length, done = book ? c.bai.filter(b => list.some(l => C2.slot(l, c) === b.n)).length : 0;
      const inner = book ? slots(c, list, "#/gv/baihoc/", b => `<a class="btn" href="#/gv/baihoc/moi" data-add="${h(c.title)}" data-bai="${b.n}">+ Soạn bài này</a>`, has => dangDuoi(has, DG, true), b => `<div class="dangs"><button type="button" data-thembai="${b.n}" data-chuong="${h(c.title)}">+ Thêm dạng</button></div>`, () => true) : list.length ? `<div class="lessons">${list.map(l => lessonCard(l, "#/gv/baihoc/")).join("")}</div>` : "";
      return `<details class="ch ${cls}${list.length ? "" : " empty0"}" data-ch="${key}" ${bhView.open.has(key) ? "open" : ""}><summary><b>${h(label)}</b><span class="tag ${cls ? "warn" : list.length ? "ok" : ""}">${book ? `đã soạn ${done}/${c.bai.length} bài` : list.length + " bài"}</span></summary>${inner}${add}</details>`;
    };
    main.innerHTML = `<div class="row sp"><h1>Bài học</h1><a class="btn pri" href="#/gv/baihoc/moi">+ Thêm bài học</a></div>
<div class="chtabs">${grades.map(v => `<button type="button" data-g="${v}" class="${v === g ? "on" : ""}">Toán ${v}<small>${a.filter(l => String(l.grade) === v).length} bài</small></button>`).join("")}</div>
<input id="tim" type="search" placeholder="Tìm theo tên trong khối đang xem…" aria-label="Tìm theo tên">
${loose.length ? box("none", chs.length ? "Chưa khớp chương nào (mở bài để chọn chương)" : "Bài học", loose, "", "loose") : ""}
${chs.map(c => box(c.id, c.label, mine.filter(l => chapterOf(l) === c.id), `<p><a class="btn" href="#/gv/baihoc/moi" data-add="${h(c.title)}">+ Thêm bài khác vào chương này</a></p>`, "", c)).join("")}`;
    on("#tim", "input", el => {
      const q = el.value.trim().toLowerCase(); main.querySelectorAll("a.lesson").forEach(c => c.style.display = c.dataset.t.includes(q) ? "" : "none");
      main.querySelectorAll(".slot").forEach(s => s.hidden = !!q && !(s.dataset.t || "").includes(q) && ![...s.querySelectorAll("a.lesson")].some(c => !c.style.display));
      // gõ trúng tên bài trong sách thì hiện luôn các bài đã soạn dưới tên đó
      main.querySelectorAll(".slot:not([hidden])").forEach(s => { if (q && (s.dataset.t || "").includes(q)) s.querySelectorAll("a.lesson").forEach(c => c.style.display = ""); });
      main.querySelectorAll("details.ch").forEach(d => { const n = d.querySelector(".slot") ? d.querySelectorAll(".slot:not([hidden])").length : [...d.querySelectorAll("a.lesson")].filter(c => !c.style.display).length; d.hidden = !!q && !n; d.open = q ? !!n : bhView.open.has(d.dataset.ch); });
    });
    on("[data-g]", "click", b => { bhView.g = b.dataset.g; bhView.open = null; return gvLessons(); });
    on("details.ch summary", "click", s => { const d = s.parentNode; setTimeout(() => d.open ? bhView.open.add(d.dataset.ch) : bhView.open.delete(d.dataset.ch)); });
    on("[data-them]", "click", b => { const l = a.find(x => x.id === b.dataset.them); X.presetDang({ lessonId: l.id, grade: String(l.grade), title: "", topic: l.title, section: "Dạng toán", order: DG.filter(d => d.lessonId === l.id).length + 1, public: !!l.public, ve: "#/gv/baihoc" }); go("#/gv/chang/moi"); });
    on("[data-mo]", "click", (b, e) => { e.preventDefault(); X.openDang({ o: b.dataset.o, ve: "#/gv/baihoc" }); go("#/gv/chang/" + b.dataset.mo); });
    // Bài chưa soạn: mã bài tạo sẵn, nhưng chỉ ghi bài vào dữ liệu khi thầy bấm Lưu dạng
    on("[data-thembai]", "click", b => {
      const n = +b.dataset.thembai, c = C2.of(g).find(x => x.title === b.dataset.chuong), item = c.bai.find(x => x.n === n), lid = `bai${g}-${n}-${Date.now().toString(36)}`;
      X.presetDang({ lessonId: lid, grade: g, title: "", topic: item.title, section: "Dạng toán", order: 1, public: false, ve: "#/gv/baihoc",
        baiMoi: { grade: g, chapter: c.title, bai: n, order: n, title: item.title, video: "", pdf: "", theory: "", theoryFig: "", public: false } });
      go("#/gv/chang/moi");
    });
    on("[data-add]", "click", b => { const n = +b.dataset.bai || 0, c = C2.of(bhView.g).find(x => x.title === b.dataset.add), item = c && c.bai.find(x => x.n === n); bhPreset = Object.assign({ grade: bhView.g, chapter: b.dataset.add }, item ? { bai: n, title: item.title, order: n } : {}); });
  }
  // Trang thêm/sửa/xem/kết quả dùng chung địa chỉ, nên tự tô đúng mục Đề thi hoặc Bài tập trên menu
  const markNav = k => document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/gv/" + k));
  async function gvExams(id, kind) {
    if (id) {
      const kp = id.startsWith("kp_"), nw = kp || id === "moi" || id === "moibt", [e, k, L] = await Promise.all([nw ? { kind: id === "moibt" ? "bt" : "de", minutes: 0, revealed: true, published: true } : S.get("exams", id), nw ? null : S.get("keys", id), S.list("lessons")]);
      markNav(kindOf(e));
      main.innerHTML = `<p><a href="#/gv/${kindOf(e)}">Tất cả ${KIND[kindOf(e)].toLowerCase()}</a></p><h1>${nw ? "Thêm " : "Sửa "}${KIND[kindOf(e)].toLowerCase()}</h1><form class="card"><label class="f">Tên<input name="title" required value="${h(e.title)}"></label><div class="g2"><label class="f">Loại<select name="kind">${Object.entries(KIND).map(([v, t]) => `<option value="${v}" ${v === kindOf(e) ? "selected" : ""}>${t}</option>`).join("")}</select></label><label class="f">Đợt thi (để đề hiện trong ô thi thử)<select name="dot">${[["", "Không thuộc đợt nào"], ["gk1", "Giữa kì 1"], ["ck1", "Cuối kì 1"], ["gk2", "Giữa kì 2"], ["ck2", "Cuối kì 2"]].map(([v, t]) => `<option value="${v}" ${v === (e.dot || "") ? "selected" : ""}>${t}</option>`).join("")}</select></label><label class="f">Thuộc bài học<select name="lessonId"><option value="">Không gắn bài học</option>${L.sort(byOrder).map(l => `<option value="${l.id}" ${l.id === e.lessonId ? "selected" : ""}>${h(l.grade + ". " + l.title)}</option>`).join("")}</select></label><label class="f">Khối (đề thuộc bài học sẽ theo khối của bài)<select name="grade">${["12", "11", "10"].map(x => `<option ${x === String(e.grade || "12") ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Chương<select name="chapter"></select></label><label class="f">Số phút (0 = không giới hạn)<input name="minutes" type="number" min="0" value="${h(e.minutes)}"></label><label class="f">Mở lúc<input name="openAt" type="datetime-local" value="${loc(e.openAt)}"></label><label class="f">Đóng lúc<input name="closeAt" type="datetime-local" value="${loc(e.closeAt)}"></label></div>${ck("revealed", "Nộp xong được xem điểm và lời giải (bỏ chọn khi thi, công bố sau)", e.revealed)}${ck("published", "Hiện cho học sinh", e.published)}${ck("instant", "Chấm ngay từng câu (chỉ nên dùng cho bài tập luyện, không dùng cho đề kiểm tra)", e.instant)}<p class="mut">Ghi dạng: thêm dòng <code>\\dang{Tên dạng}</code> phía trên một nhóm câu. Các câu bên dưới giữ dạng đó đến khi gặp dòng \\dang mới.</p><label class="f">Chọn tệp .tex từ máy (hoặc dán vào ô bên dưới)<input type="file" id="tep" accept=".tex,text/plain"></label><label class="f">Nội dung đề (TeX)<textarea class="tex" name="tex" required spellcheck="false">${h(k ? k.tex : "")}</textarea></label><div class="row"><button type="button" id="smp">Chèn đề mẫu</button><button type="button" id="chk">Xem trước</button><button class="pri">Lưu</button>${nw ? "" : `<button type="button" class="bad" id="del">Xóa đề</button>`}</div></form><div id="pv"></div>`;
      const f = main.querySelector("form");
      const lessonOf = () => L.find(l => l.id === f.lessonId.value);
      const gradeNow = () => String((lessonOf() || {}).grade || f.grade.value);
      const fill = chosen => { const g = gradeNow(), l = lessonOf(), cur = window.CHUONG.find(g, chosen, l && l.chapter); f.chapter.innerHTML = `<option value="">Chưa xếp chương</option>` + window.CHUONG.of(g).map(c => `<option value="${c.id}" ${c.id === cur ? "selected" : ""}>${h(c.label)}</option>`).join(""); };
      if (nw && preset && preset.kind === kindOf(e)) { if (preset.lessonId) f.lessonId.value = preset.lessonId; f.grade.value = preset.grade; fill(preset.chapter); if (preset.title) f.title.value = preset.title; if (preset.dot) f.dot.value = preset.dot; } else fill(e.chapter);
      preset = null;
      f.grade.onchange = f.lessonId.onchange = () => fill(f.chapter.value);
      const pv = async () => { const p = T.parse(f.tex.value); if (/tikzpicture/.test(f.tex.value)) $("#pv").innerHTML = "<p>Đang vẽ hình, lần đầu có thể mất vài chục giây…</p>"; p.figErr = await window.TikZ.apply(p); p.warn.push(...p.figErr); $("#pv").innerHTML = `<h2>Đọc được ${p.questions.length} câu</h2>${p.warn.map(w => `<p class="card" style="color:var(--bad)">${h(w)}</p>`).join("")}${paper(p.questions, p.keys.map(x => x.a), p.keys)}`; return p; };
      on("#tep", "change", async el => { const file = el.files[0]; if (!file) return; const t = await file.text(); if (t.includes("\uFFFD")) return toast("Tệp không phải mã UTF-8, thầy lưu lại bằng UTF-8 rồi chọn lại."); f.tex.value = t; if (!f.title.value.trim()) f.title.value = file.name.replace(/\.tex$/i, ""); await pv(); });
      on("#smp", "click", () => { f.tex.value = (f.tex.value ? f.tex.value + "\n" : "") + window.SAMPLE_TEX; pv(); }); on("#chk", "click", pv);
      on("form", "submit", async (_, ev) => {
        ev.preventDefault(); const p = await pv(); if (p.figErr.length) { $("#pv").scrollIntoView(); return toast("Còn hình chưa vẽ được, sửa rồi lưu lại."); } if (!p.questions.length) return toast("Chưa đọc được câu nào.");
        if (p.warn.some(w => /bỏ qua/.test(w)) && !f._ok) { f._ok = 1; $("#pv").scrollIntoView(); return toast("Có câu bị bỏ qua. Sửa lại, hoặc bấm Lưu lần nữa để lưu các câu đọc được."); }
        const ms = v => v ? new Date(v).getTime() : 0, x = kp ? id.slice(3) : nw ? "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) : id;
        await S.set("content", x, { questions: p.questions }); await S.set("keys", x, { keys: p.keys, tex: f.tex.value });
        await S.set("exams", x, { title: f.title.value.trim(), kind: f.kind.value, dot: f.kind.value === "de" ? f.dot.value : "", lessonId: f.lessonId.value, grade: gradeNow(), chapter: f.chapter.value, minutes: +f.minutes.value || 0, openAt: ms(f.openAt.value), closeAt: ms(f.closeAt.value), revealed: f.revealed.checked, published: f.published.checked, instant: f.instant.checked, count: p.questions.length });
        if (f.kind.value === "bt") { btView.g = gradeNow(); btView.open.add(f.chapter.value || "none"); }
        toast("Đã lưu."); go("#/gv/" + f.kind.value);
      });
      return delBtn("#del", async () => { await S.del("exams", id); await S.del("content", id); await S.del("keys", id); go("#/gv/" + kindOf(e)); });
    }
    const k = kind || "de", other = k === "de" ? "bt" : "de";
    const [E, L, U, subs, C2] = await Promise.all([S.list("exams"), S.list("lessons"), S.list("users"), S.list("submissions"), classes()]);
    const a = E.filter(e => kindOf(e) === k).sort((x, y) => (y.openAt || 0) - (x.openAt || 0)), us = U.filter(u => u.status === "approved");
    const off = ((await S.get("site", "hidden")) || {}).list || [];
    const lost = {}; subs.filter(s => !off.includes(s.examId) && !E.some(e => e.id === s.examId)).forEach(s => (lost[s.examId] = lost[s.examId] || []).push(s));
    const rescue = Object.entries(lost).map(([x, a]) => { const at = Math.max(...a.map(s => s.submittedAt || s.startedAt || 0)); return `<div class="card said"><h3>⚠️ ${a.length} bài làm của một đề đã bị xóa</h3><p class="mut">${at ? "Nộp ngày " + new Date(at).toLocaleDateString("vi-VN") + ". " : ""}Bài làm của học sinh vẫn còn. Dán lại đúng nội dung TeX cũ (đúng thứ tự câu) thì điểm hiện lại.</p><div class="row"><a class="btn" href="#/gv/de/kp_${h(x)}">Tạo lại đề này</a><button data-hide="${h(x)}">Ẩn thông báo</button><button class="bad" data-wipe="${h(x)}">Xóa hẳn ${a.length} bài làm</button></div></div>`; }).join("");
    const card = e => {
      const g = String(examGrade(e, L) || ""), need = us.filter(u => { const c = String((C2.find(c => c.name === u.lop) || {}).grade || ""); return !g || !c || g === c; });
      const done = need.filter(u => subs.some(s => s.examId === e.id && s.uid === u.id && s.status === "done")).length;
      const state = !e.published ? `<span class="tag">Đang ẩn</span>` : e.closeAt && e.closeAt < Date.now() ? `<span class="tag no">Đã đóng</span>` : e.openAt && e.openAt > Date.now() ? `<span class="tag warn">Chưa mở</span>` : `<span class="tag ok">Đang mở</span>`;
      return `<div class="card gvw" data-t="${h((e.title || "").toLowerCase())}"><div class="row sp"><div><h3>${h(e.title)}</h3><span class="mut">${g ? "Toán " + h(g) + " · " : ""}${e.count} câu · ${e.minutes ? e.minutes + " phút" : "không giới hạn giờ"}${e.revealed ? "" : " · chưa công bố đáp án"}</span></div>${state}</div>
<div class="prog"><div class="meter"><i style="width:${need.length ? done / need.length * 100 : 0}%"></i></div><b>${done}/${need.length}</b><span class="mut">đã nộp</span></div>
<div class="row"><a class="btn pri" href="#/gv/kq/${e.id}">Kết quả</a><a class="btn" href="#/gv/xem/${e.id}">Xem</a><a class="btn" href="#/gv/de/${e.id}">Sửa</a><button data-mv="${e.id}">Chuyển sang ${KIND[other]}</button></div></div>`;
    };
    // Bài tập: chia theo khối rồi theo chương
    const byChapter = () => {
      const C = window.CHUONG, info = e => { const l = L.find(x => x.id === e.lessonId), g = String(examGrade(e, L) || ""); return { e, g, c: C.find(g, e.chapter, l && l.chapter) }; };
      const I = a.map(info), grades = ["10", "11", "12"];
      if (!grades.includes(btView.g)) btView.g = [...grades].reverse().find(g => I.some(x => x.g === g)) || "12";
      const g = btView.g, chs = C.of(g);
      if (!btView.seen.has(g)) { btView.seen.add(g); chs.forEach(c => c.bai.length && btView.open.add(c.id)); }
      const loose = I.filter(x => !x.c && (x.g === g || !grades.includes(x.g)));
      const box = (key, label, list, add) => `<details class="ch${list.length ? "" : " empty0"}" data-ch="${key}" ${btView.open.has(key) ? "open" : ""}><summary><b>${h(label)}</b><span class="tag ${list.length ? "ok" : ""}">${list.length} bài</span></summary>${list.map(x => card(x.e)).join("")}${add}</details>`;
      const pick = x => `<label class="f mv">Xếp vào chương<select data-set="${x.e.id}"><option value="">Chọn chương…</option>${C.of(grades.includes(x.g) ? x.g : g).map(c => `<option value="${c.id}">${h(c.label)}</option>`).join("")}</select></label>`;
      return `<div class="chtabs">${grades.map(v => `<button type="button" data-g="${v}" class="${v === g ? "on" : ""}">Toán ${v}<small>${I.filter(x => x.g === v).length} bài</small></button>`).join("")}</div>
<input id="tim" type="search" placeholder="Tìm theo tên trong khối đang xem…" aria-label="Tìm theo tên">
${loose.length ? `<details class="ch loose" data-ch="none" ${btView.open.has("none") ? "open" : ""}><summary><b>Chưa xếp chương</b><span class="tag warn">${loose.length} bài</span></summary>${loose.map(x => card(x.e) + pick(x)).join("")}</details>` : ""}
${chs.map(c => box(c.id, c.label, I.filter(x => x.g === g && x.c === c.id), (c.bai.length ? `<div class="names"><b>Các bài trong chương</b>${c.bai.map(b => `<div class="row sp slot"><span class="sname">Bài ${b.n}. ${h(b.title)}</span><a class="btn" href="#/gv/de/moibt" data-add="${c.id}" data-title="${h(b.title)}">+ Bài tập</a></div>`).join("")}</div>` : "") + `<p><a class="btn" href="#/gv/de/moibt" data-add="${c.id}">+ Thêm bài tập khác vào chương này</a></p>`)).join("")}`;
    };
    main.innerHTML = `<div class="row sp"><h1>${k === "de" ? "Phòng thi" : KIND[k]}</h1>${k === "de" ? `<a class="btn" href="#/thi">Xem trang học sinh</a>` : ""}<a class="btn pri" href="#/gv/de/${k === "bt" ? "moibt" : "moi"}">+ Thêm ${KIND[k].toLowerCase()}</a></div>${k === "de" ? `<div class="card"><h3>Đăng đề thi thử bằng LaTeX</h3><p class="row">${[["gk1", "Giữa kì 1"], ["ck1", "Cuối kì 1"], ["gk2", "Giữa kì 2"], ["ck2", "Cuối kì 2"]].map(([v, t]) => `<button type="button" data-dot-moi="${v}">+ ${t}</button>`).join("")}</p></div>` : ""}${rescue}${k === "bt" ? byChapter() : a.length ? `<input id="tim" type="search" placeholder="Tìm theo tên…" aria-label="Tìm theo tên">${a.map(card).join("")}` : `<div class="card empty"><h3>Chưa có ${KIND[k].toLowerCase()} nào</h3><p class="mut">Bấm “Thêm ${KIND[k].toLowerCase()}”, dán nội dung TeX rồi lưu. Học sinh sẽ thấy ngay khi bài được bật “Hiện cho học sinh”.</p></div>`}`;
    on("[data-hide]", "click", async b => { await S.set("site", "hidden", { list: off.concat(b.dataset.hide) }); toast("Đã ẩn. Bài làm của học sinh vẫn còn."); gvExams(null, k); });
    on("[data-wipe]", "click", async b => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa, không lấy lại được"; return; }
      b.disabled = true; for (const x of lost[b.dataset.wipe]) { try { await S.del("notes", x.id); } catch (e) {} await S.del("submissions", x.id); }
      toast("Đã xóa bài làm."); gvExams(null, k);
    });
    on("#tim", "input", el => {
      const q = el.value.trim().toLowerCase(); document.querySelectorAll(".gvw").forEach(c => c.hidden = !c.dataset.t.includes(q));
      main.querySelectorAll("details.ch").forEach(d => { const n = d.querySelectorAll(".gvw:not([hidden])").length; d.hidden = !!q && !n; d.open = q ? !!n : btView.open.has(d.dataset.ch); });
    });
    on("[data-g]", "click", b => { btView.g = b.dataset.g; btView.open.clear(); btView.seen.clear(); return gvExams(null, k); });
    on("details.ch summary", "click", s => { const d = s.parentNode; setTimeout(() => d.open ? btView.open.add(d.dataset.ch) : btView.open.delete(d.dataset.ch)); });
    on("[data-dot-moi]", "click", b => dangDe(b.dataset.dotMoi));
    on("[data-add]", "click", b => { preset = { kind: "bt", grade: btView.g, chapter: b.dataset.add, title: b.dataset.title || "" }; });
    on("[data-set]", "change", async s => { if (!s.value) return; await S.set("exams", s.dataset.set, { chapter: s.value, grade: s.value.split("-")[0] }); btView.g = s.value.split("-")[0]; btView.open.add(s.value); toast("Đã xếp vào chương."); return gvExams(null, k); });
    on("[data-mv]", "click", async b => { await S.set("exams", b.dataset.mv, { kind: other }); toast("Đã chuyển sang " + KIND[other] + "."); gvExams(null, k); });
  }
  async function gvView(id) {
    const [e, c, k] = await Promise.all([S.get("exams", id), S.get("content", id), S.get("keys", id)]);
    if (!e || !c || !k) return go("#/gv/de");
    const back = `<p><a href="#/gv/${kindOf(e)}">Tất cả ${KIND[kindOf(e)].toLowerCase()}</a></p>`;
    markNav(kindOf(e));
    const draw = show => {
      main.innerHTML = `${back}<h1>${h(e.title)}</h1><div class="row" style="margin-bottom:14px"><button id="sh">${show ? "Ẩn đáp án (xem như học sinh)" : "Hiện đáp án và lời giải"}</button><a class="btn" href="#/gv/de/${h(id)}">Sửa đề</a></div>${show ? paper(c.questions, k.keys.map(x => x.a), k.keys) : paper(c.questions, {})}`;
      on("#sh", "click", () => draw(!show));
    };
    draw(true);
  }
  async function gvResults(id) {
    const [e, c, k, s, us] = await Promise.all([S.get("exams", id), S.get("content", id), S.get("keys", id), S.list("submissions", [["examId", id]]), S.list("users")]);
    s.forEach(x => { const u = us.find(y => y.id === x.uid); if (u) Object.assign(x, { name: u.name, lop: u.lop }); });
    const r = s.map(x => Object.assign(x, x.status === "done" ? T.grade(c.questions, k.keys, x.answers) : {})).sort((a, b) => String(a.lop).localeCompare(b.lop) || a.name.localeCompare(b.name, "vi")), d = r.filter(x => x.status === "done");
    const miss = c.questions.map((_, i) => d.filter(x => !x.per[i].ok).length);
    markNav(kindOf(e));
    setTimeout(() => on("[data-nx]", "click", async b => {
      const sid = b.dataset.nx, row = b.closest("tr"), open = row.nextElementSibling;
      if (open && open.classList.contains("nx")) return open.remove();
      const old = await X.noteOf(sid);
      row.insertAdjacentHTML("afterend", `<tr class="nx"><td colspan="6"><form class="row"><input name="t" maxlength="500" placeholder="Ví dụ: Em làm tốt phần trắc nghiệm, xem lại câu đúng sai nhé" value="${h(old ? old.text : "")}"><button class="pri">Gửi</button></form></td></tr>`);
      row.nextElementSibling.querySelector("form").onsubmit = async ev => { ev.preventDefault(); try { await S.set("notes", sid, { uid: b.dataset.uid, text: ev.target.t.value.trim(), at: Date.now() }); } catch (x) { return toast("Chưa gửi được: thầy cần dán luật mới vào Firebase."); } toast("Đã gửi nhận xét."); row.nextElementSibling.remove(); };
    }));
    main.innerHTML = `<p><a href="#/gv/${kindOf(e)}">Tất cả ${KIND[kindOf(e)].toLowerCase()}</a></p><h1>Kết quả: ${h(e.title)}</h1><div class="row" style="margin-bottom:14px"><button id="rv">${e.revealed ? "Ẩn đáp án" : "Công bố điểm và lời giải"}</button>${d.length ? `<button id="csv">Tải bảng điểm (CSV)</button>` : ""}</div>${d.length ? `<p>${d.length} em đã nộp, điểm trung bình ${num((d.reduce((t, x) => t + x.score, 0) / d.length).toFixed(2))}.</p>` : ""}${r.length ? `<div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Điểm</th><th>Câu đúng</th><th>Nộp lúc</th><th></th></tr>${r.map(x => `<tr><td>${h(x.name)}</td><td>${h(x.lop)}</td><td><b>${x.per ? num(x.score) : ""}</b></td><td>${x.per ? x.right + "/" + c.questions.length : "Đang làm" + (x.savedAt ? " · đã lưu " + Object.values(x.answers || {}).filter(v => v !== "" && v != null).length + " câu" : "")}</td><td>${dt(x.submittedAt)}</td><td>${x.status !== "done" && overdue(e, x.startedAt, Date.now()) ? `<button class="pri" data-chot="${x.id}">Chốt bài</button> ` : ""}<button data-nx="${x.id}" data-uid="${h(x.uid)}">💬 Nhận xét</button> <button data-rs="${x.id}">Cho làm lại</button></td></tr>`).join("")}</table></div>` : "<p>Chưa có em nào làm bài.</p>"}${d.length ? `<h2>Số em chưa đúng ở từng câu</h2>${miss.map((m, i) => `<div class="row" style="margin-bottom:8px"><span style="width:62px">Câu ${i + 1}</span><div class="meter" style="flex:1"><i style="width:${m / d.length * 100}%"></i></div><span>${m}/${d.length}</span></div>`).join("")}` : ""}`;
    on("#rv", "click", async () => { await S.set("exams", id, { revealed: !e.revealed }); gvResults(id); });
    on("[data-chot]", "click", async b => { try { await S.set("submissions", b.dataset.chot, { status: "done", submittedAt: S.SV }); } catch (x) { return toast("Chưa chốt được: thầy cần dán luật mới vào Firebase."); } toast("Đã chốt bài theo bản em đã lưu."); gvResults(id); });
    on("[data-rs]", "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa bài cũ"; return; } await S.del("submissions", b.dataset.rs); gvResults(id); });
    on("#csv", "click", () => { const q = v => { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, t = "\ufeff" + [["Họ tên", "Lớp", "Điểm", "Câu đúng", "Nộp lúc"], ...d.map(x => [x.name, x.lop, num(x.score), x.right, dt(x.submittedAt)])].map(l => l.map(q).join(";")).join("\r\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "bang-diem.csv"; a.click(); });
  }

  // ===== MÁY TÍNH CẦM TAY (giả lập Vinacal 680EX PLUS, mở trang ngoài) =====
  const CALC = "https://vinacalapp.pages.dev/";
  const calcLink = (cls, text) => `<a class="${cls}" data-calc href="${CALC}" target="_blank" rel="noopener">${text}</a>`;
  function calcPage() {
    main.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:3rem">🧮</div><h1>Máy tính cầm tay</h1><p>Máy tính <b>Vinacal 680EX PLUS</b> giả lập. Máy mở trong cửa sổ nhỏ để em vừa bấm máy vừa xem đề.</p><p>${calcLink("btn pri", "Mở máy tính Vinacal")}</p></div><p class="mut">Khi làm bài, em bấm nút 🧮 Máy tính ở góc phải dưới màn hình. Trên điện thoại, máy mở thành một tab mới.</p>`;
  }
  document.body.insertAdjacentHTML("beforeend", calcLink("btn pri", "🧮 Máy tính").replace("<a ", '<a style="position:fixed;right:16px;bottom:16px;z-index:20;box-shadow:0 4px 14px rgba(0,0,0,.25)" '));
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-calc]"); if (!a || window.innerWidth <= 640) return;
    const w = window.open(CALC, "vinacal", "width=420,height=780,left=" + Math.max(0, screen.availWidth - 440) + ",top=40");
    if (w) { e.preventDefault(); try { w.opener = null; } catch (x) {} w.focus(); }
  });
  async function route() {
    if (!ready) return; const my = ++seq; clearInterval(tick); shell(); scrollTo(0, 0);
    const [, a, b, c] = (location.hash || "#/").split("/");
    try {
      if (a === "maytinh") return calcPage();
      if (a === "chang" && !user) return b ? await X.drill(b) : await X.path();
      if (a === "the" && !user) return await X.cards(b);
      if (a === "mau" && !user) return await X.sample(b);
      if (user && !user.teacher && !prof) return await register();
      if (a === "bai") return await lesson(b, c);
      if (user && !user.teacher && !stu()) return await waiting();
      if (!user) return await home();
      if (stu() && !khoi() && ["", "lotrinh", "nhiemvu", "chang", "bt", "thi", "onlai", "dang", "vuotsong", "dautruong", "xephang", "luyenthi"].includes(a || "") && !b) return chooseGrade();
      if (user && !user.teacher && stu() && a === "lotrinh") return await X.roadmap();
      if (a === "nhiemvu") return await X.missions();
      if (a === "dang" && !user.teacher) return await X.dangPage(b);
      if (a === "vuotsong") return await X.river();
      if (a === "dautruong") return await X.arena();
      if (a === "nuoicu" && stu()) return await X.petPage();
      if (a === "xephang") return await X.board();
      if (a === "lam") return await take(b);
      if (a === "the") return await X.cards(b);
      if (a === "mau") return await X.sample(b);
      if (a === "luyenthi") return await X.practice(b, c);
      if (a === "chang") return b ? await X.drill(b) : await X.path();
      if (a === "gv" && user.teacher) return await ({ tongquan: X.gvHome, bando: X.gvMap, hocsinh: gvStudents, hs: gvStudent, baihoc: gvLessons, de: gvExams, bt: () => gvExams(null, "bt"), xem: gvView, kq: gvResults, chang: X.gvDrills, the: X.gvCards, mau: X.gvSample, thongke: X.gvStats, trangchu: X.gvSite }[b] || X.gvHome)(c);
      if (a === "thi") return await X.works("de", b, c);
      if (!user.teacher && a === "bt") return await exams("bt");
      if (!user.teacher && a === "onlai") return await X.notebook();
      await home();
    } catch (e) { if (my === seq) main.innerHTML = `<h1>Chưa tải được</h1><p>${h(err(e))}</p><a class="btn" href="#/">Về trang chủ</a>`; }
  }
  const dangDe = (dot, grade) => { preset = { kind: "de", dot, grade: grade || "12", chapter: "", title: "" }; go("#/gv/de/moi"); };
  const X = window.Extra({ dangDe, S, T, C, main, h, R, on, toast, go, dt, num, qHtml, paper, bindAns, lessonList, loginBtns, bindLogin, khoi, delBtn, ck, qr, pane, user: () => user, prof: () => prof, stu });
  window.addEventListener("hashchange", route);
  S.onUser(async u => { user = u; prof = null; khoiLop = ""; try { if (u && !u.teacher) prof = await S.get("users", u.uid); if (prof) { const c = (await classes()).find(c => c.name === prof.lop); if (c) khoiLop = String(c.grade); } } catch (e) { toast(err(e)); } ready = true; route(); });
})();
