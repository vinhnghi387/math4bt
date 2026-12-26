// Trang chủ, chặng luyện, bản đồ năng lực, điểm danh QR, trang phụ huynh
window.Extra = function (A) {
  const { S, T, C, main, h, R, on, toast, go, dt, num, qHtml, paper, bindAns, lessonList, loginBtns, bindLogin, delBtn, ck, qr } = A;
  const lines = s => String(s || "").split("\n").map(x => x.split("|").map(y => y.trim())).filter(x => x[0]);
  const link = u => /^https:\/\//i.test(u || "") ? u : "";
  const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const DEF = { badge: "Toán THPT, lớp 12A10", teacher: "Họ tên giáo viên", about: "Bài học sắp theo chương, có lí thuyết, video và bài tập.", phone: "", zalo: "", facebook: "", address: "Nơi học (sửa trong mục Trang chủ)", schedule: "Ôn chính khóa | T3 18:00-19:30 | T5 18:00-19:30\nPhụ đạo miễn phí | CN 08:00-10:00", docs: "" };
  const site = async () => Object.assign({}, DEF, await S.get("site", "main"));

  async function landing() {
    const [s, L, D] = await Promise.all([site(), S.list("lessons", [["published", true], ["public", true]]), S.list("drills", [["published", true], ["public", true]])]);
    const today = (new Date().getDay() + 6) % 7;
    const week = lines(s.schedule).map(([name, ...slots]) => `<div class="card"><h3>${h(name)}</h3><div class="week">${DAYS.map((d, i) => `<div class="${i === today ? "today" : ""}"><b>${d}</b>${slots.filter(x => x.startsWith(d + " ")).map(x => `<span>${h(x.slice(3)).replace("-", "<br>")}</span>`).join("")}</div>`).join("")}</div></div>`).join("");
    const docs = lines(s.docs).filter(d => link(d[1]));
    const tel = s.phone.replace(/[^\d+]/g, "");
    main.innerHTML = `<section class="hero split"><div><p class="pill">${h(s.badge)}</p><h1>${h(C.tenWeb)}</h1><p>${h(C.moTa)}</p>${loginBtns()}</div>
<img src="img/logo.png" alt="Logo ${h(C.tenWeb)}" style="width:220px;max-width:60%;height:auto;aspect-ratio:1;border-radius:28px;background:#fff;padding:8px;box-sizing:border-box;display:block;margin:12px auto 0;flex:none"></section>
<nav class="jump">${[["gt", "Giới thiệu"], ["thu", "Học thử"], ["lich", "Lịch học"], ["tl", "Tài liệu"], ["lh", "Liên hệ"]].map(([i, t]) => `<button data-j="${i}">${t}</button>`).join("")}</nav>
<h2 id="gt">Học trên web này em có gì</h2><p>${h(s.about)}</p><div class="g3">${[["Học theo chương", "Lí thuyết, video, tài liệu PDF và bài tập của từng bài."], ["Chặng luyện", "Đi theo con đường từng ô, đạt từ 80% thì ô sáng vàng."], ["Thi online", "Có đồng hồ, chấm tự động, xem lời giải khi được công bố."], ["Bản đồ năng lực", "Thấy bài nào đã vững, bài nào còn yếu."], ["Hỏi " + C.goiLa, "Gửi câu hỏi ngay dưới đề, nhận trả lời trên web."], ["Điểm danh, tiến độ", "Quét mã QR khi vào lớp; phụ huynh xem qua link riêng."]].map(([t, d]) => `<div class="card"><h3>${h(t)}</h3><p class="mut">${h(d)}</p></div>`).join("")}</div>
<h2 id="thu">Học thử, không cần đăng nhập</h2>${lessonList(L, "#/bai/")}${D.map(d => `<a class="card row sp plain" href="#/chang/${d.id}"><b>${h(d.title)}</b><span class="tag">Chặng luyện</span></a>`).join("")}
<h2 id="lich">Lịch học</h2>${week}
<h2 id="tl">Tài liệu miễn phí</h2>${docs.map(([t, u]) => `<a class="card row sp plain" href="${h(u)}" target="_blank" rel="noopener"><b>${h(t)}</b><span class="mut">Mở</span></a>`).join("") || `<p class="mut">Tài liệu đang được cập nhật.</p>`}
<h2 id="lh">Liên hệ</h2><div class="card"><h3>${h(s.teacher)}</h3><p>${h(s.address)}</p><div class="row">${tel ? `<a class="btn" href="tel:${tel}">Gọi ${h(s.phone)}</a>` : ""}${link(s.zalo) ? `<a class="btn" href="${h(s.zalo)}" target="_blank" rel="noopener">Nhắn Zalo</a>` : ""}${link(s.facebook) ? `<a class="btn" href="${h(s.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ""}</div></div>`;
    on("[data-j]", "click", b => document.getElementById(b.dataset.j).scrollIntoView({ behavior: "smooth" })); bindLogin();
  }

  async function gvSite() {
    const s = await site();
    const F = (n, t) => `<label class="f">${t}<input name="${n}" value="${h(s[n])}"></label>`;
    const A2 = (n, t) => `<label class="f">${t}<textarea name="${n}">${h(s[n])}</textarea></label>`;
    main.innerHTML = `<h1>Sửa trang chủ</h1><form class="card">${F("badge", "Dòng nhỏ trên tiêu đề")}${F("teacher", "Tên giáo viên")}${F("about", "Giới thiệu")}${F("address", "Nơi học")}<div class="g2">${F("phone", "Số điện thoại (để trống nếu không muốn công khai)")}${F("zalo", "Link Zalo (https://zalo.me/…)")}</div>${F("facebook", "Link Facebook")}${A2("schedule", "Lịch học, mỗi dòng: Tên lớp | T3 18:00-19:30 | CN 08:00-10:00")}${A2("docs", "Tài liệu miễn phí, mỗi dòng: Tên tài liệu | https://drive.google.com/…")}<button class="pri">Lưu</button></form>`;
    on("form", "submit", async (f, e) => { e.preventDefault(); const d = {}; Object.keys(DEF).forEach(k => d[k] = f.elements[k].value.trim()); await S.set("site", "main", d); toast("Đã lưu."); });
  }

  // ===== CHẶNG LUYỆN =====
  const drills = async () => (await S.list("drills", A.user() && A.user().teacher ? [] : A.stu() ? [["published", true]] : [["published", true], ["public", true]])).sort((a, b) => (a.order || 0) - (b.order || 0));
  const progress = async () => (A.stu() && await S.get("progress", A.user().uid)) || { done: {}, wrong: {} };
  const gr = d => d.grade || "12", tp = d => d.topic || "Ôn tập chung", sec = d => d.section || "Khởi động";
  const PASS = 0.8;
  const pct = (d, P) => (P.wrong || {})[d.id] ? (d.questions.length - P.wrong[d.id].length) / d.questions.length : null;
  let pick = {};
  async function path() {
    const [all, P] = await Promise.all([drills(), progress()]);
    const D = A.stu() ? all.filter(d => gr(d) === A.khoi()) : all;
    const next = D.find(d => !d.advanced && !P.done[d.id]);
    const grades = [...new Set(D.map(gr))].sort((a, b) => b - a);
    const draw = () => {
      const g = grades.includes(pick.g) ? pick.g : next ? gr(next) : grades[0];
      const G = D.filter(d => gr(d) === g), topics = [...new Set(G.map(tp))];
      const t = topics.includes(pick.t) ? pick.t : next && gr(next) === g ? tp(next) : topics[0];
      const L = G.filter(d => tp(d) === t), secs = [...new Set(L.map(sec))];
      const count = a => a.filter(d => P.done[d.id]).length;
      const basic = G.filter(d => !d.advanced), adv = G.filter(d => d.advanced);
      const node = (d, i) => {
        const done = P.done[d.id], now = next && d.id === next.id, p = pct(d, P);
        return `<li class="${done ? "done" : now ? "now" : ""}${d.advanced ? " adv" : ""} s${i % 4}"><a href="#/chang/${d.id}"><i>${now ? `<em>Học ô này nhé!</em>` : ""}<span>${done ? "★" : i + 1}</span></i><div><b>${h(d.title)}</b><small>${d.questions.length} câu${p === null ? "" : " · " + Math.round(p * 100) + "%"}</small></div></a></li>`;
      };
      main.innerHTML = D.length ? `<div class="road"><h1>Chặng luyện</h1><p class="mut">Toán ${h(g)} · ${count(basic)}/${basic.length} ô${adv.length ? ` · nâng cao ${count(adv)}/${adv.length}` : ""}</p>
<div class="tabs">${grades.map(x => `<button data-g="${h(x)}" class="${x === g ? "on" : ""}">Toán ${h(x)}</button>`).join("")}</div>
<div class="topics">${topics.map((x, n) => { const a = G.filter(d => tp(d) === x); return `<button data-t="${n}" class="${x === t ? "on" : ""}"><small>CHỦ ĐỀ ${n + 1}</small><b>${h(x)}</b><u><s style="width:${count(a) / a.length * 100}%"></s></u></button>`; }).join("")}</div>
${A.user() ? "" : `<div class="card">Em đang <b>học thử</b>. Đã là học sinh của ${h(C.goiLa)}? Đăng nhập ở trang chủ để làm đủ các ô.</div>`}
<p class="mut">Em vào ô nào cũng được. Ô <b style="color:#ff6b00">cam</b> là ô nên học tiếp, ô đạt từ 80% sáng <b style="color:#b98a00">vàng</b>, ô hình thoi là nâng cao.</p>
${secs.map((x, n) => { const a = L.filter(d => sec(d) === x); return `<div class="ribbon${n % 2 ? " alt" : ""}"><small>${h(x === "Khởi động" ? "KHỞI ĐỘNG" : "BÀI HỌC")} · ${count(a)}/${a.length}</small><b>${h(x)}</b></div><ol>${a.map(node).join("")}</ol>`; }).join("")}</div>` : `<h1>Chặng luyện</h1><p class="mut">Chưa có chặng nào.</p>`;
      on("[data-g]", "click", b => { pick = { g: b.dataset.g }; draw(); });
      on("[data-t]", "click", b => { pick = { g, t: topics[+b.dataset.t] }; draw(); });
    };
    draw();
  }
  async function drill(id) {
    const [D, P] = await Promise.all([drills(), progress()]); const i = D.findIndex(d => d.id === id), d = D[i];
    if (!d) return go("#/chang");
    const ans = {};
    main.innerHTML = `<p><a href="#/chang">Quay lại</a></p><h1>${h(d.title)}</h1>${paper(d.questions, ans)}<button class="pri" id="ck">Chấm chặng này</button>`;
    bindAns(ans, () => {});
    on("#ck", "click", async () => {
      const g = T.grade(d.questions, d.keys, ans), pass = g.right >= PASS * d.questions.length;
      if (A.stu()) { const wrong = Object.assign({}, P.wrong, { [id]: g.per.map((p, j) => p.ok ? -1 : j).filter(j => j >= 0) }); await S.set("progress", A.user().uid, { done: Object.assign({}, P.done, pass || P.done[id] ? { [id]: true } : {}), wrong }); }
      main.innerHTML = `<h1>${h(d.title)}</h1><div class="card"><h3>${pass ? `Qua chặng: đúng ${g.right}/${d.questions.length} câu` : `Đúng ${g.right}/${d.questions.length} câu, cần từ 80% để qua chặng`}</h3><div class="row">${pass ? `<a class="btn pri" href="#/chang">Đi tiếp</a>` : `<button class="pri" id="re">Làm lại</button>`}</div></div>${paper(d.questions, ans, d.keys, g)}`;
      on("#re", "click", () => drill(id)); scrollTo(0, 0);
    });
  }
  async function gvDrills(id) {
    if (id) {
      const nw = id === "moi", d = nw ? { order: 1, published: true } : await S.get("drills", id);
      main.innerHTML = `<p><a href="#/gv/chang">Tất cả chặng</a></p><h1>${nw ? "Thêm chặng" : "Sửa chặng"}</h1><form class="card"><label class="f">Tên chặng<input name="title" required value="${h(d.title)}"></label><label class="f">Thứ tự<input name="order" type="number" value="${h(d.order)}"></label><label class="f">Khối<select name="grade">${["12", "11", "10"].map(x => `<option ${x === gr(d) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Chủ đề (ví dụ: Nguyên hàm và tích phân)<input name="topic" required value="${h(d.topic)}"></label><label class="f">Bài (ví dụ: Khởi động, Nguyên hàm)<input name="section" required value="${h(d.section)}"></label>${ck("advanced", "Ô nâng cao (hình thoi)", d.advanced)}${ck("published", "Hiện cho học sinh", d.published)}${ck("public", "Cho học thử không cần đăng nhập", d.public)}<label class="f">Câu hỏi (TeX)<textarea class="tex" name="tex" required spellcheck="false">${h(d.tex)}</textarea></label><div class="row"><button class="pri">Lưu</button>${nw ? "" : `<button type="button" class="bad" id="del">Xóa chặng</button>`}</div></form><div id="pv"></div>`;
      on("form", "submit", async (f, e) => { e.preventDefault(); toast("Đang đọc đề…"); const p = T.parse(f.tex.value); const fe = await window.TikZ.apply(p); p.warn.push(...fe); $pv(p); if (fe.length) return toast("Còn hình chưa vẽ được."); if (!p.questions.length || p.warn.some(w => /bỏ qua/.test(w))) return toast("Còn câu chưa đọc được, sửa rồi lưu lại."); await S.set("drills", nw ? null : id, { title: f.elements.title.value.trim(), order: +f.order.value || 0, grade: f.grade.value, topic: f.topic.value.trim(), section: f.section.value.trim(), advanced: f.advanced.checked, published: f.published.checked, public: f.public.checked, tex: f.tex.value, questions: p.questions, keys: p.keys }); toast("Đã lưu."); go("#/gv/chang"); });
      const $pv = p => main.querySelector("#pv").innerHTML = p.warn.map(w => `<p class="card">${h(w)}</p>`).join("");
      return delBtn("#del", async () => { await S.del("drills", id); go("#/gv/chang"); });
    }
    const D = await drills();
    main.innerHTML = `<div class="row sp"><h1>Chặng luyện</h1><a class="btn pri" href="#/gv/chang/moi">Thêm chặng</a></div>${D.map(d => `<a class="card row sp plain" href="#/gv/chang/${d.id}"><b>${h(d.order)}. ${h(d.title)}</b><span class="mut">Toán ${h(gr(d))} · ${h(tp(d))} · ${d.questions.length} câu</span></a>`).join("") || "<p>Chưa có chặng nào.</p>"}`;
  }

  // ===== BẢN ĐỒ NĂNG LỰC =====
  async function skillMap(box) {
    const uid = A.user().uid;
    const [L, E, sub] = await Promise.all([S.list("lessons", [["published", true]]), S.list("exams", [["published", true]]), S.list("submissions", [["uid", uid]])]);
    const sc = {};
    for (const e of E.filter(e => e.revealed && e.lessonId && sub.some(s => s.examId === e.id && s.status === "done"))) {
      const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]), g = T.grade(c.questions, k.keys, sub.find(s => s.examId === e.id).answers);
      (sc[e.lessonId] = sc[e.lessonId] || []).push(g.score);
    }
    box.innerHTML = `<h2>Bản đồ năng lực</h2><div class="map">${L.filter(l => String(l.grade) === A.khoi()).sort((a, b) => (a.order || 0) - (b.order || 0)).map(l => { const v = sc[l.id], m = v && v.reduce((a, b) => a + b, 0) / v.length; const [c, t] = v == null ? ["", "Chưa làm"] : m >= 8 ? ["ok", "Đã vững"] : m >= 5 ? ["mid", "Cần luyện thêm"] : ["no", "Còn yếu"]; return `<a class="${c}" href="#/bai/${l.id}"><b>${h(l.title)}</b><span>${t}${v ? ", " + num(m.toFixed(1)) : ""}</span></a>`; }).join("")}</div>`;
  }

  // ===== ĐIỂM DANH =====
  const rand = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
  async function gvAttend(id) {
    if (!id) {
      const a = (await S.list("sessions")).sort((x, y) => y.createdAt - x.createdAt);
      main.innerHTML = `<h1>Điểm danh</h1><form class="card"><label class="f">Tên buổi học<input name="t" required value="Buổi ${new Date().toLocaleDateString("vi-VN")}"></label><button class="pri">Tạo buổi và mã QR</button></form>${a.map(s => `<a class="card row sp plain" href="#/gv/diemdanh/${s.id}"><b>${h(s.title)}</b><span class="tag ${s.open ? "ok" : ""}">${s.open ? "Đang mở" : "Đã đóng"}</span></a>`).join("")}`;
      return on("form", "submit", async (f, e) => { e.preventDefault(); const x = "s" + rand(10); await S.set("secrets", x, { code: rand(8) }); await S.set("sessions", x, { title: f.t.value.trim(), open: true, createdAt: S.SV }); go("#/gv/diemdanh/" + x); });
    }
    const [s, k, att, users] = await Promise.all([S.get("sessions", id), S.get("secrets", id), S.list("att", [["sid", id]]), S.list("users", [["status", "approved"]])]);
    const has = u => att.find(a => a.uid === u.id);
    users.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    main.innerHTML = `<p><a href="#/gv/diemdanh">Tất cả buổi</a></p><h1>${h(s.title)}</h1>${s.open ? qr("#/dd/" + id + "/" + k.code, "Học sinh quét mã này", "Chỉ chiếu trong lớp, điểm danh xong thì đóng buổi.") : ""}<div class="row"><button id="tg">${s.open ? "Đóng điểm danh" : "Mở lại"}</button><button id="rf">Cập nhật danh sách</button><span>Có mặt ${users.filter(has).length}/${users.length}</span></div><div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Có mặt</th></tr>${users.map(u => `<tr><td>${h(u.name)}</td><td>${h(u.lop)}</td><td><input type="checkbox" data-u="${u.id}" aria-label="Có mặt: ${h(u.name)}" ${has(u) ? "checked" : ""}></td></tr>`).join("")}</table></div>`;
    on("#tg", "click", async () => { await S.set("sessions", id, { open: !s.open }); gvAttend(id); });
    on("#rf", "click", () => gvAttend(id));
    on("[data-u]", "change", async c => { const u = users.find(x => x.id === c.dataset.u); if (c.checked) await S.set("att", id + "_" + u.id, { sid: id, uid: u.id, name: u.name, code: "gv", at: S.SV }); else await S.del("att", id + "_" + u.id); });
  }
  async function checkIn(sid, code) {
    const u = A.user(), key = sid + "_" + u.uid;
    if (!await S.get("att", key)) {
      if (S.demo) { const k = await S.get("secrets", sid), s = await S.get("sessions", sid); if (!k || k.code !== code || !s.open) return main.innerHTML = "<h1>Mã không đúng hoặc buổi đã đóng</h1>"; }
      try { await S.set("att", key, { sid, uid: u.uid, name: A.prof().name, code, at: S.SV }); }
      catch (e) { return main.innerHTML = "<h1>Chưa điểm danh được</h1><p>Mã không đúng hoặc buổi đã đóng.</p>"; }
    }
    main.innerHTML = `<h1>Đã điểm danh</h1><p>${h(A.prof().name)}, em đã có tên trong buổi học này.</p><a class="btn" href="#/">Vào học</a>`;
  }

  // ===== PHỤ HUYNH =====
  async function parentLink(uid) {
    const [u, ses, att, sub, ex] = await Promise.all([S.get("users", uid), S.list("sessions"), S.list("att", [["uid", uid]]), S.list("submissions", [["uid", uid]]), S.list("exams")]);
    const token = u.parentToken || rand(24), scores = [];
    for (const e of ex.filter(e => e.revealed)) { const s = sub.find(x => x.examId === e.id && x.status === "done"); if (!s) continue; const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]); scores.push({ title: e.title, score: T.grade(c.questions, k.keys, s.answers).score, at: s.submittedAt }); }
    await S.set("parents", token, { name: u.name, lop: u.lop, updatedAt: S.SV, scores, attend: ses.sort((a, b) => b.createdAt - a.createdAt).map(s => ({ title: s.title, present: att.some(a => a.sid === s.id) })) });
    await S.set("users", uid, { parentToken: token });
    const url = location.href.split("#")[0] + "#/ph/" + token;
    main.innerHTML = `<p><a href="#/gv/hocsinh">Danh sách học sinh</a></p><h1>Link phụ huynh của ${h(u.name)}</h1><div class="card"><label class="f">Gửi link này cho phụ huynh<input readonly value="${h(url)}"></label><div class="row"><button class="pri" id="cp">Sao chép</button><a class="btn" href="#/ph/${token}">Xem thử</a></div><p class="mut">Ai có link đều xem được. Số liệu là tại lúc này; mở lại trang này để cập nhật.</p></div>`;
    on("#cp", "click", async () => { await navigator.clipboard.writeText(url); toast("Đã sao chép."); });
  }
  async function parentView(token) {
    const p = await S.get("parents", token); if (!p) return main.innerHTML = "<h1>Link không đúng</h1>";
    const n = p.attend.filter(a => a.present).length;
    main.innerHTML = `<h1>${h(p.name)}, ${h(p.lop)}</h1><p class="mut">Cập nhật lúc ${dt(p.updatedAt)}</p><h2>Chuyên cần: ${n}/${p.attend.length} buổi</h2><div class="tw"><table>${p.attend.map(a => `<tr><td>${h(a.title)}</td><td><span class="tag ${a.present ? "ok" : "no"}">${a.present ? "Có mặt" : "Vắng"}</span></td></tr>`).join("")}</table></div><h2>Điểm bài làm</h2><div class="tw"><table>${p.scores.map(s => `<tr><td>${h(s.title)}</td><td><b>${num(s.score)}</b></td><td>${dt(s.at)}</td></tr>`).join("") || "<tr><td>Chưa có bài nào.</td></tr>"}</table></div>`;
  }
  return { landing, gvSite, path, drill, gvDrills, skillMap, gvAttend, checkIn, parentLink, parentView };
};
