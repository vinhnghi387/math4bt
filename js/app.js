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
  const examGrade = (e, lessons) => e.grade || (lessons.find(l => l.id === e.lessonId) || {}).grade || "";
  const inGrade = async list => { const L = await S.list("lessons", [["published", true]]); return list.filter(e => { const g = examGrade(e, L); return !g || String(g) === khoi(); }); };
  function chooseGrade() {
    main.innerHTML = `<div class="card" style="max-width:420px;margin:0 auto;text-align:center"><h1>Em đang học lớp mấy?</h1><p class="mut">Web sẽ hiện nội dung Toán của lớp em chọn. Em đổi lại được ở góc trên.</p>${["10", "11", "12"].map(k => `<p><button class="pri" data-k="${k}" style="width:100%">Toán ${k}</button></p>`).join("")}</div>`;
    on("[data-k]", "click", b => { setKhoi(b.dataset.k); route(); });
  }

  function shell() {
    const L = !user ? [["#/", "Trang chủ"], ["#/chang", "Chặng luyện"]] : user.teacher ? [["#/gv/hocsinh", "Học sinh"], ["#/gv/baihoc", "Bài học"], ["#/gv/de", "Đề và bài tập"], ["#/gv/hoidap", "Hỏi đáp"], ["#/gv/chang", "Chặng"], ["#/gv/diemdanh", "Điểm danh"], ["#/xephang", "Xếp hạng"], ["#/gv/trangchu", "Trang chủ"]] : stu() ? [["#/", "Khóa học"], ["#/chang", "Chặng luyện"], ["#/thi", "Thi online"], ["#/onlai", "Ôn lại"], ["#/xephang", "Xếp hạng"], ["#/hoi", "Hỏi " + C.goiLa]] : [];
    L.push(["#/maytinh", "Máy tính"]);
    const cur = location.hash || "#/";
    $("#nav").innerHTML = L.map(([u, t]) => `<a href="${u}" class="${cur === u || (u !== "#/" && cur.startsWith(u)) ? "on" : ""}">${h(t)}</a>`).join("");
    $("#acct").innerHTML = user ? `<span>${h(prof ? prof.name : user.name)}</span><button id="lo">Thoát</button>` : "";
    if (user && stu() && khoi() && !khoiLop) { $("#acct").insertAdjacentHTML("afterbegin", `<button id="kh">Toán ${h(khoi())} ▾</button>`); $("#kh").onclick = () => chooseGrade(); }
    if (user) $("#lo").onclick = () => { S.logout(); location.hash = "#/"; };
    const inapp = /Zalo|FBAN|FBAV|Instagram|TikTok|musical_ly/i.test(navigator.userAgent);
    $("#notice").innerHTML = S.demo ? "<div>Đang chạy thử: dữ liệu mẫu, chỉ lưu trên máy này.</div>" : inapp && !user ? "<div>Em đang mở web trong Zalo/Facebook nên Google không cho đăng nhập. Bấm dấu ⋯ rồi chọn “Mở bằng trình duyệt”.</div>" : "";
  }
  const loginBtns = () => S.demo ? `<button data-login="hs">Vào thử vai học sinh</button><button data-login="gv">Vào thử vai giáo viên</button>` : `<button data-login="1">Đăng nhập bằng Google</button>`;
  const bindLogin = () => on("[data-login]", "click", async b => { await S.login(b.dataset.login); });

  function lessonList(ls, href) {
    if (!ls.length) return `<p class="mut">Chưa có bài nào.</p>`;
    const g = {}; ls.sort(byOrder).forEach(l => { const k = `Toán ${l.grade}: ${l.chapter}`; (g[k] = g[k] || []).push(l); });
    return Object.entries(g).map(([k, a]) => `<h2>${h(k)}</h2>` + a.map(l => `<a class="card row sp" style="text-decoration:none;color:inherit" href="${href}${l.id}"><b>${h(l.title)}</b><span class="mut">${[l.video && "Video", l.pdf && "PDF"].filter(Boolean).join(", ")}</span></a>`).join("")).join("");
  }
  async function home() {
    if (!user) {
      return X.landing();
    }
    if (user.teacher) return go("#/gv/hocsinh");
    const L = (await S.list("lessons", [["published", true]])).filter(l => String(l.grade) === khoi());
    main.innerHTML = `<h1>Khóa học Toán ${h(khoi())}</h1>${lessonList(L, "#/bai/")}`;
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
  const safeUrl = u => /^https:\/\//i.test(u || "") ? u : "";
  async function lesson(id, step) {
    const l = await S.get("lessons", id); if (!l) return main.innerHTML = "<p>Không tìm thấy bài.</p>";
    const ex = stu() ? (await S.list("exams", [["published", true]])).filter(e => e.lessonId === id) : user && user.teacher ? (await S.list("exams")).filter(e => e.lessonId === id) : [];
    const N = ["Học", "Xem video", "Luyện tập", "Ôn lại"];
    const v = ytId(l.video), pdf = safeUrl(l.pdf), dp = driveP(l.pdf);
    const body = [
      () => `<div class="card">${R(l.theoryFig || l.theory) || "Chưa có lí thuyết."}</div>${pdf ? `<p><a class="btn" href="${h(pdf)}" target="_blank" rel="noopener">Mở tài liệu PDF</a></p>${dp ? `<iframe class="pdf" src="${dp}" title="Tài liệu"></iframe>` : ""}` : ""}`,
      () => v ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${v}" title="${h(l.title)}" allowfullscreen></iframe></div>` : `<p class="mut">Bài này chưa có video.</p>`,
      () => !user ? `<p>Em đăng nhập để làm bài và được chấm điểm.</p>${loginBtns()}` : examCards(ex),
      () => !user ? `<p>Em đăng nhập để lưu câu sai.</p>${loginBtns()}` : `<div id="rv"><p>Đang tải…</p></div>`
    ];
    const draw = async i => {
      main.innerHTML = `<p><a href="#/">Tất cả bài học</a></p><h1>${h(l.title)}</h1><div class="steps">${N.map((n, j) => `<button data-s="${j}" class="${i === j ? "on" : ""}">${j + 1}. ${n}</button>`).join("")}</div>${body[i]()}`;
      on("[data-s]", "click", b => draw(+b.dataset.s)); bindLogin();
      if (i === 3 && stu()) await review(main.querySelector("#rv"), ex);
      if (i === 3 && user && !stu()) main.querySelector("#rv").innerHTML = `<p class="mut">Câu sai của học sinh trong lớp sẽ hiện ở đây.</p>`;
    };
    await draw(step || 0);
  }
  function examCards(a) {
    if (!a.length) return `<p class="mut">Chưa có bài nào.</p>`;
    const now = Date.now();
    return a.sort((x, y) => (y.openAt || 0) - (x.openAt || 0)).map(e => `<div class="card row sp"><div><h3>${h(e.title)}</h3><span class="mut">${e.count} câu, ${e.minutes ? e.minutes + " phút" : "không giới hạn giờ"}${e.openAt > now ? ", mở lúc " + dt(e.openAt) : ""}${e.closeAt ? ", đóng lúc " + dt(e.closeAt) : ""}</span></div><a class="btn pri" href="#/lam/${e.id}">${e.openAt > now ? "Phòng chờ" : "Vào bài"}</a></div>`).join("");
  }
  async function exams() { const a = (await S.list("exams", [["published", true]])).filter(e => !e.lessonId); main.innerHTML = `<h1>Thi online Toán ${h(khoi())}</h1>${examCards(await inGrade(a))}`; }

  function qHtml(q, i, a, k, res) {
    const L = "ABCD", d = k ? "disabled" : ""; let o;
    if (q.type === "tn") o = q.opts.map((t, j) => `<label class="opt ${k ? (j === k.a ? "right" : a === j ? "wrong" : "") : ""}"><input type="radio" name="q${i}" data-q="${i}" value="${j}" ${a === j ? "checked" : ""} ${d}><b>${L[j]}</b><span>${R(t)}</span></label>`).join("");
    else if (q.type === "ds") o = q.opts.map((t, j) => `<div class="tf"><div>${"abcd"[j]}) ${R(t)}${k ? ` <span class="tag ${a && a[j] === k.a[j] ? "ok" : "no"}">${k.a[j] ? "Đúng" : "Sai"}</span>` : ""}</div>${[true, false].map(v => `<label><input type="radio" name="q${i}_${j}" data-q="${i}" data-j="${j}" value="${v}" ${a && a[j] === v ? "checked" : ""} ${d}>${v ? "Đúng" : "Sai"}</label>`).join("")}</div>`).join("");
    else o = `<label class="f" style="margin-top:10px">Đáp số<input data-q="${i}" inputmode="text" autocomplete="off" maxlength="12" style="max-width:180px;display:block" value="${h(a || "")}" ${d}></label>${k ? `<p>Đáp án: <b>${h(num(k.a))}</b></p>` : ""}`;
    return `<div class="card q" id="q${i}"><div class="row sp"><h3>Câu ${i + 1}</h3>${res ? `<span class="tag ${res.ok ? "ok" : "no"}">${res.ok ? "Đúng" : "Chưa đúng hết"}</span>` : ""}</div><div>${R(q.text)}</div>${o}${k && k.sol ? `<div class="sol"><b>Lời giải.</b> ${R(k.sol)}</div>` : ""}</div>`;
  }
  const PART = { tn: "Phần I. Trắc nghiệm nhiều phương án lựa chọn", ds: "Phần II. Trắc nghiệm đúng sai", tln: "Phần III. Trả lời ngắn" };
  const paper = (qs, ans, keys, g) => qs.map((q, i) => (i === 0 || qs[i - 1].type !== q.type ? `<h2>${PART[q.type]}</h2>` : "") + qHtml(q, i, ans[i], keys && keys[i], g && g.per[i])).join("");
  const bindAns = (ans, save) => {
    on("[data-q]", "input", e => { const q = e.dataset.q; if (e.type === "radio") { if (e.dataset.j != null) { const c = Array.from({ length: 4 }, (_, j) => ans[q] && ans[q][j] != null ? ans[q][j] : null); c[+e.dataset.j] = e.value === "true"; ans[q] = c; } else ans[q] = +e.value; } else ans[q] = e.value.trim(); save(); });
  };

  async function take(id) {
    const token = seq, e = await S.get("exams", id); if (!e) return main.innerHTML = "<p>Không tìm thấy bài.</p>";
    if (user.teacher) { const c = await S.get("content", id), k = await S.get("keys", id); return main.innerHTML = `<h1>${h(e.title)}</h1><p class="mut">Xem trước, kèm đáp án.</p>${paper(c.questions, k.keys.map(x => x.a), k.keys)}`; }
    const sid = id + "_" + user.uid; let sub = await S.get("submissions", sid);
    if (!sub) {
      const wait = e.openAt - Date.now(), closed = e.closeAt && Date.now() > e.closeAt;
      main.innerHTML = `<h1>${h(e.title)}</h1><div class="card"><p>${e.count} câu. ${e.minutes ? `Thời gian ${e.minutes} phút, tính từ lúc bấm Bắt đầu và không dừng lại khi thoát ra.` : "Không giới hạn thời gian."} Bài làm tự lưu trên máy này, em chỉ nộp được một lần.</p><button class="pri" id="st" ${wait > 0 || closed ? "disabled" : ""}>${closed ? "Đã đóng" : "Bắt đầu"}</button> <span class="clock" id="cd"></span></div>`;
      if (wait > 0) tick = setInterval(() => { const r = e.openAt - Date.now(); if (r <= 0) { clearInterval(tick); $("#cd").textContent = ""; $("#st").disabled = false; } else $("#cd").textContent = clock(r); }, 500);
      on("#st", "click", async b => { b.disabled = true; try { await S.set("submissions", sid, { uid: user.uid, examId: id, name: prof.name, lop: prof.lop, status: "doing", startedAt: S.SV, answers: {} }); const s = await S.get("submissions", sid); ls.set("off_" + sid, s.startedAt - Date.now()); } catch (x) { b.disabled = false; throw x; } route(); });
      return;
    }
    if (sub.status === "done") return result(e, sub);
    const c = await S.get("content", id); if (token !== seq) return;
    const ans = ls.get("ans_" + sid) || {}, off = ls.get("off_" + sid) || 0, end = e.minutes ? sub.startedAt + e.minutes * 6e4 : 0;
    main.innerHTML = `<div class="bar"><span id="dn"></span><span class="clock" id="cd"></span><button class="pri" id="sb">Nộp bài</button></div><h1>${h(e.title)}</h1>${paper(c.questions, ans)}<div id="cf"></div>`;
    const isDone = i => { const a = ans[i]; return Array.isArray(a) ? a.length === 4 && a.every(x => x != null) : a != null && a !== ""; };
    const cnt = () => c.questions.filter((_, i) => isDone(i)).length, show = () => $("#dn").textContent = `Đã làm ${cnt()}/${c.questions.length}`;
    show(); bindAns(ans, () => { ls.set("ans_" + sid, ans); show(); });
    let sending = false;
    const send = async () => { if (sending) return; sending = true; $("#sb").disabled = true; try { await S.set("submissions", sid, { status: "done", answers: ans, submittedAt: S.SV }); clearInterval(tick); ls.del("ans_" + sid); toast("Đã nộp bài."); route(); } catch (x) { sending = false; const b = $("#sb"); if (b) b.disabled = false; throw x; } };
    on("#sb", "click", () => { const m = c.questions.length - cnt(); if (!m) return send(); $("#cf").innerHTML = `<div class="card"><p><b>Còn ${m} câu chưa làm xong.</b> Em vẫn muốn nộp?</p><button class="pri" id="y">Nộp luôn</button> <button id="n">Làm tiếp</button></div>`; $("#cf").scrollIntoView({ block: "center" }); on("#y", "click", send); on("#n", "click", () => { $("#cf").innerHTML = ""; }); });
    if (end) {
      let tried = false; const t = () => { const r = end - (Date.now() + off), k = $("#cd"); if (!k) return clearInterval(tick); k.textContent = clock(Math.max(0, r)); k.classList.toggle("low", r < 3e5); if (r <= 0 && !tried) { tried = true; send().catch(x => toast("Chưa nộp được: " + err(x) + " Báo " + C.goiLa + " nhé.")); } };
      tick = setInterval(t, 500); t();
    }
  }
  const clock = ms => { const s = Math.ceil(ms / 1000), H = Math.floor(s / 3600), p = x => String(x).padStart(2, "0"); return (H ? H + ":" : "") + p(Math.floor(s / 60) % 60) + ":" + p(s % 60); };
  async function result(e, sub) {
    if (!e.revealed) return main.innerHTML = `<h1>${h(e.title)}</h1><div class="card"><h3>Đã nộp lúc ${dt(sub.submittedAt)}</h3><p>Điểm và lời giải sẽ hiện ở đây khi ${h(C.goiLa)} công bố.</p></div>`;
    const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]), g = T.grade(c.questions, k.keys, sub.answers);
    main.innerHTML = `<h1>${h(e.title)}</h1><div class="card row sp"><div><span class="score">${num(g.score)}</span> / 10<br><span class="mut">Đúng trọn vẹn ${g.right}/${c.questions.length} câu</span></div><button id="again">Luyện lại (không tính điểm)</button></div>${paper(c.questions, sub.answers || {}, k.keys, g)}<div class="card"><h3>Hỏi ${h(C.goiLa)}</h3>${askForm(e.title)}</div>`;
    bindAsk();
    on("#again", "click", () => { const a = {}; main.innerHTML = `<h1>Luyện lại: ${h(e.title)}</h1>${paper(c.questions, a)}<button class="pri" id="ck">Chấm bài</button>`; scrollTo(0, 0); bindAns(a, () => {}); on("#ck", "click", () => { const r = T.grade(c.questions, k.keys, a); main.innerHTML = `<h1>Luyện lại: ${h(e.title)}</h1><div class="card"><span class="score">${num(r.score)}</span> / 10</div>${paper(c.questions, a, k.keys, r)}`; scrollTo(0, 0); }); });
  }
  async function review(box, only) {
    const [subs, all] = await Promise.all([S.list("submissions", [["uid", user.uid]]), S.list("exams", [["published", true]])]);
    const ids = only && only.map(e => e.id), L = {}, wrong = []; 
    if (!ids) all.splice(0, all.length, ...await inGrade(all));
    const list = all.filter(e => e.revealed && (!ids || ids.includes(e.id)) && subs.some(s => s.examId === e.id && s.status === "done"));
    const data = await Promise.all(list.map(e => Promise.all([S.get("content", e.id), S.get("keys", e.id)])));
    list.forEach((e, n) => { const s = subs.find(x => x.examId === e.id), [c, k] = data[n], g = T.grade(c.questions, k.keys, s.answers); L[e.id] = [e.title, g.right, c.questions.length]; g.per.forEach((p, i) => { if (!p.ok) wrong.push([e, c.questions[i], k.keys[i]]); }); });
    if (!list.length) return box.innerHTML = `<p class="mut">Chưa có bài nào được chấm. Em làm phần Luyện tập trước nhé.</p>`;
    box.innerHTML = `<h2>Mức độ nắm bài</h2>${Object.values(L).map(([t, r, n]) => `<div class="card"><div class="row sp"><b>${h(t)}</b><span>${r}/${n} câu đúng</span></div><div class="meter"><i style="width:${n ? r / n * 100 : 0}%"></i></div></div>`).join("")}<h2>Sổ câu sai (${wrong.length})</h2><div id="ws"></div>`;
    const w = box.querySelector("#ws"); if (!wrong.length) return w.innerHTML = `<p>Không có câu sai nào.</p>`;
    const ans = {};
    w.innerHTML = wrong.map(([e, q], i) => `<div data-w="${i}">${qHtml(q, i, undefined)}<p style="margin:-4px 0 18px"><button data-ck="${i}">Kiểm tra câu này</button> <span class="mut">${h(e.title)}</span></p></div>`).join("");
    bindAns(ans, () => {});
    on("[data-ck]", "click", b => { const i = +b.dataset.ck, [, q, k] = wrong[i], g = T.grade([q], [k], { 0: ans[i] }); w.querySelector(`[data-w="${i}"]`).innerHTML = qHtml(q, i, ans[i], k, g.per[0]); });
  }
  const askForm = a => `<form id="ask"><input type="hidden" name="a" value="${h(a || "")}"><label class="f">Câu hỏi của em<textarea name="t" required maxlength="1900" placeholder="Ví dụ: Câu 3 ý c, em chưa hiểu vì sao C = 1"></textarea></label><button class="pri">Gửi câu hỏi</button></form>`;
  const bindAsk = done => on("#ask", "submit", async (f, e) => { e.preventDefault(); await S.set("qa", null, { uid: user.uid, name: prof.name, about: f.a.value, text: f.t.value.trim(), reply: "", createdAt: S.SV }); f.reset(); toast("Đã gửi câu hỏi."); if (done) done(); });
  async function ask() {
    const a = (await S.list("qa", [["uid", user.uid]])).sort((x, y) => y.createdAt - x.createdAt);
    main.innerHTML = `<h1>Hỏi ${h(C.goiLa)}</h1><div class="card">${askForm()}</div>${a.map(q => `<div class="card"><span class="mut">${dt(q.createdAt)}${q.about ? ", " + h(q.about) : ""}</span><p>${R(q.text)}</p>${q.reply ? `<div class="sol">${R(q.reply)}</div>` : `<span class="tag">Chưa trả lời</span>`}</div>`).join("")}`; bindAsk(ask);
  }

  // ===== GIÁO VIÊN =====
  // Danh sách lớp do giáo viên tạo: site/classes = { list: [{ name, grade }] }
  const classes = async () => { const d = await S.get("site", "classes"); return (d && d.list) || []; };
  const OTHER = "Lớp khác";
  async function gvStudents() {
    const [all, C2] = await Promise.all([S.list("users"), classes()]);
    const a = all.sort((x, y) => (x.status === "pending" ? 0 : 1) - (y.status === "pending" ? 0 : 1) || x.name.localeCompare(y.name, "vi")), p = a.filter(x => x.status === "pending"), N = { pending: "Chờ duyệt", approved: "Đang học", blocked: "Đã khóa" };
    const names = C2.map(c => c.name), loose = a.filter(u => !names.includes(u.lop));
    const pickClass = u => `<select data-as="${u.id}" aria-label="Xếp lớp cho ${h(u.name)}">${names.includes(u.lop) ? "" : `<option value="" selected>${u.lop && u.lop !== OTHER ? "Em ghi: " + h(u.lop) : "Chưa xếp"}</option>`}${names.map(n => `<option ${n === u.lop ? "selected" : ""}>${h(n)}</option>`).join("")}${names.includes(u.lop) ? `<option value="${OTHER}">Bỏ khỏi lớp</option>` : ""}</select>`;
    const table = list => list.length ? `<div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Điện thoại</th><th>Email</th><th>Trạng thái</th><th></th></tr>${list.map(u => `<tr><td>${h(u.name)}</td><td>${pickClass(u)}</td><td>${h(u.sdt || "")}</td><td>${h(u.email)}</td><td><span class="tag ${u.status === "approved" ? "ok" : u.status === "blocked" ? "no" : ""}">${N[u.status]}</span></td><td><button data-u="${u.id}" data-v="${u.status === "approved" ? "blocked" : "approved"}">${u.status === "approved" ? "Khóa" : u.status === "blocked" ? "Mở lại" : "Duyệt"}</button>${u.status === "approved" ? ` <a class="btn" href="#/gv/phuhuynh/${u.id}">Link phụ huynh</a>` : ""}</td></tr>`).join("")}</table></div>` : `<p class="mut">Chưa có em nào trong lớp này.</p>`;
    main.innerHTML = `<div class="row sp"><h1>Học sinh (${a.length})</h1>${p.length ? `<button class="pri" id="all">Duyệt cả ${p.length} em đang chờ</button>` : ""}</div>
<form class="card" id="nc"><h3>Tạo lớp mới</h3><div class="g2"><label class="f">Tên lớp<input name="n" required maxlength="60" placeholder="12A10"></label><label class="f">Khối<select name="g"><option>12</option><option>11</option><option>10</option></select></label></div><button class="pri">Tạo lớp</button></form>
${C2.map((c, i) => { const L = a.filter(u => u.lop === c.name); return `<div class="row sp"><h2>${h(c.name)} <span class="mut">Toán ${h(c.grade)} · ${L.length} em</span></h2><button class="bad" data-rm="${i}">Xóa lớp</button></div>${table(L)}`; }).join("")}
${loose.length ? `<h2>Chưa xếp lớp <span class="mut">${loose.length} em</span></h2>${table(loose)}` : ""}${a.length ? "" : `<p class="mut">Chưa có em nào. Gửi địa chỉ web cho lớp để các em đăng nhập.</p>`}`;
    const saveClasses = list => S.set("site", "classes", { list });
    on("#nc", "submit", async (f, e) => { e.preventDefault(); const n = f.n.value.trim(); if (!n || n === OTHER) return toast("Đặt tên lớp khác nhé."); if (names.includes(n)) return toast("Đã có lớp này."); await saveClasses([...C2, { name: n, grade: f.g.value }]); gvStudents(); });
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
      const l = id === "moi" ? { grade: "12", order: 1, published: true } : await S.get("lessons", id);
      main.innerHTML = `<p><a href="#/gv/baihoc">Tất cả bài học</a></p><h1>${id === "moi" ? "Thêm bài học" : "Sửa bài học"}</h1><form class="card"><div class="g2"><label class="f">Khối<select name="grade">${["12", "11", "10", "9", "8", "7", "6"].map(x => `<option ${x === String(l.grade) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Thứ tự<input name="order" type="number" value="${h(l.order)}"></label></div><label class="f">Chương<input name="chapter" required value="${h(l.chapter)}"></label><label class="f">Tên bài<input name="title" required value="${h(l.title)}"></label><label class="f">Link YouTube<input name="video" type="url" value="${h(l.video)}" placeholder="https://youtu.be/…"></label><label class="f">Link PDF (Google Drive, để chế độ ai có link đều xem được)<input name="pdf" type="url" value="${h(l.pdf)}"></label><label class="f">Lí thuyết (gõ công thức trong $…$)<textarea name="theory">${h(l.theory)}</textarea></label><div class="card" id="pv"></div>${ck("published", "Hiện cho học sinh", l.published)}${ck("public", "Bài mở: ai cũng xem được, không cần đăng nhập", l.public)}<div class="row"><button class="pri">Lưu</button>${id !== "moi" ? `<button type="button" class="bad" id="del">Xóa bài</button>` : ""}</div></form>${id !== "moi" ? qr("#/bai/" + id, "Mã QR của bài", "Lưu ảnh này rồi chèn vào phiếu học tập.") : ""}`;
      const f = main.querySelector("form"), pv = () => $("#pv").innerHTML = R(f.theory.value) || `<span class="mut">Xem trước lí thuyết</span>`; pv(); f.theory.oninput = pv;
      on("form", "submit", async (_, e) => { e.preventDefault(); const errs = [], fig = /tikzpicture/.test(f.theory.value) ? await window.TikZ.text(f.theory.value, errs, "Lí thuyết") : ""; if (errs.length) return toast(errs[0]); await S.set("lessons", id === "moi" ? null : id, { theoryFig: fig, grade: f.grade.value, order: +f.order.value || 0, chapter: f.chapter.value.trim(), title: f.title.value.trim(), video: f.video.value.trim(), pdf: f.pdf.value.trim(), theory: f.theory.value, published: f.published.checked, public: f.public.checked }); toast("Đã lưu."); go("#/gv/baihoc"); });
      return delBtn("#del", async () => { await S.del("lessons", id); go("#/gv/baihoc"); });
    }
    const a = await S.list("lessons"); main.innerHTML = `<div class="row sp"><h1>Bài học</h1><a class="btn pri" href="#/gv/baihoc/moi">Thêm bài</a></div>${lessonList(a, "#/gv/baihoc/")}`;
  }
  async function gvExams(id) {
    if (id) {
      const nw = id === "moi", [e, k, L] = await Promise.all([nw ? { minutes: 0, revealed: true, published: true } : S.get("exams", id), nw ? null : S.get("keys", id), S.list("lessons")]);
      main.innerHTML = `<p><a href="#/gv/de">Tất cả đề</a></p><h1>${nw ? "Thêm đề hoặc bài tập" : "Sửa đề"}</h1><form class="card"><label class="f">Tên<input name="title" required value="${h(e.title)}"></label><div class="g2"><label class="f">Thuộc bài học<select name="lessonId"><option value="">Không, đây là bài thi</option>${L.sort(byOrder).map(l => `<option value="${l.id}" ${l.id === e.lessonId ? "selected" : ""}>${h(l.grade + ". " + l.title)}</option>`).join("")}</select></label><label class="f">Khối (đề thuộc bài học sẽ theo khối của bài)<select name="grade">${["12", "11", "10"].map(x => `<option ${x === String(e.grade || "12") ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Số phút (0 = không giới hạn)<input name="minutes" type="number" min="0" value="${h(e.minutes)}"></label><label class="f">Mở lúc<input name="openAt" type="datetime-local" value="${loc(e.openAt)}"></label><label class="f">Đóng lúc<input name="closeAt" type="datetime-local" value="${loc(e.closeAt)}"></label></div>${ck("revealed", "Nộp xong được xem điểm và lời giải (bỏ chọn khi thi, công bố sau)", e.revealed)}${ck("published", "Hiện cho học sinh", e.published)}<label class="f">Nội dung đề (TeX)<textarea class="tex" name="tex" required spellcheck="false">${h(k ? k.tex : "")}</textarea></label><div class="row"><button type="button" id="smp">Chèn đề mẫu</button><button type="button" id="chk">Xem trước</button><button class="pri">Lưu</button>${nw ? "" : `<button type="button" class="bad" id="del">Xóa đề</button>`}</div></form><div id="pv"></div>`;
      const f = main.querySelector("form"), pv = async () => { const p = T.parse(f.tex.value); if (/tikzpicture/.test(f.tex.value)) $("#pv").innerHTML = "<p>Đang vẽ hình, lần đầu có thể mất vài chục giây…</p>"; p.figErr = await window.TikZ.apply(p); p.warn.push(...p.figErr); $("#pv").innerHTML = `<h2>Đọc được ${p.questions.length} câu</h2>${p.warn.map(w => `<p class="card" style="color:var(--bad)">${h(w)}</p>`).join("")}${paper(p.questions, p.keys.map(x => x.a), p.keys)}`; return p; };
      on("#smp", "click", () => { f.tex.value = (f.tex.value ? f.tex.value + "\n" : "") + window.SAMPLE_TEX; pv(); }); on("#chk", "click", pv);
      on("form", "submit", async (_, ev) => {
        ev.preventDefault(); const p = await pv(); if (p.figErr.length) { $("#pv").scrollIntoView(); return toast("Còn hình chưa vẽ được, sửa rồi lưu lại."); } if (!p.questions.length) return toast("Chưa đọc được câu nào.");
        if (p.warn.some(w => /bỏ qua/.test(w)) && !f._ok) { f._ok = 1; $("#pv").scrollIntoView(); return toast("Có câu bị bỏ qua. Sửa lại, hoặc bấm Lưu lần nữa để lưu các câu đọc được."); }
        const ms = v => v ? new Date(v).getTime() : 0, x = nw ? "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) : id;
        await S.set("content", x, { questions: p.questions }); await S.set("keys", x, { keys: p.keys, tex: f.tex.value });
        await S.set("exams", x, { title: f.title.value.trim(), lessonId: f.lessonId.value, grade: String((L.find(l => l.id === f.lessonId.value) || {}).grade || f.grade.value), minutes: +f.minutes.value || 0, openAt: ms(f.openAt.value), closeAt: ms(f.closeAt.value), revealed: f.revealed.checked, published: f.published.checked, count: p.questions.length });
        toast("Đã lưu."); go("#/gv/de");
      });
      return delBtn("#del", async () => { await S.del("exams", id); await S.del("content", id); await S.del("keys", id); go("#/gv/de"); });
    }
    const a = await S.list("exams");
    main.innerHTML = `<div class="row sp"><h1>Đề và bài tập</h1><a class="btn pri" href="#/gv/de/moi">Thêm đề</a></div>${a.map(e => `<div class="card row sp"><div><h3>${h(e.title)}</h3><span class="mut">${e.count} câu, ${e.minutes ? e.minutes + " phút" : "không giới hạn giờ"}${e.published ? "" : ", đang ẩn"}${e.revealed ? "" : ", chưa công bố đáp án"}</span></div><div class="row"><a class="btn" href="#/gv/xem/${e.id}">Xem</a><a class="btn" href="#/gv/kq/${e.id}">Kết quả</a><a class="btn" href="#/gv/de/${e.id}">Sửa</a></div></div>`).join("") || "<p>Chưa có đề nào.</p>"}`;
  }
  async function gvView(id) {
    const [e, c, k] = await Promise.all([S.get("exams", id), S.get("content", id), S.get("keys", id)]);
    if (!e || !c || !k) return go("#/gv/de");
    const draw = show => {
      main.innerHTML = `<p><a href="#/gv/de">Tất cả đề</a></p><h1>${h(e.title)}</h1><div class="row" style="margin-bottom:14px"><button id="sh">${show ? "Ẩn đáp án (xem như học sinh)" : "Hiện đáp án và lời giải"}</button><a class="btn" href="#/gv/de/${h(id)}">Sửa đề</a></div>${show ? paper(c.questions, k.keys.map(x => x.a), k.keys) : paper(c.questions, {})}`;
      on("#sh", "click", () => draw(!show));
    };
    draw(true);
  }
  async function gvResults(id) {
    const [e, c, k, s] = await Promise.all([S.get("exams", id), S.get("content", id), S.get("keys", id), S.list("submissions", [["examId", id]])]);
    const r = s.map(x => Object.assign(x, x.status === "done" ? T.grade(c.questions, k.keys, x.answers) : {})).sort((a, b) => String(a.lop).localeCompare(b.lop) || a.name.localeCompare(b.name, "vi")), d = r.filter(x => x.status === "done");
    const miss = c.questions.map((_, i) => d.filter(x => !x.per[i].ok).length);
    main.innerHTML = `<p><a href="#/gv/de">Tất cả đề</a></p><h1>Kết quả: ${h(e.title)}</h1><div class="row" style="margin-bottom:14px"><button id="rv">${e.revealed ? "Ẩn đáp án" : "Công bố điểm và lời giải"}</button>${d.length ? `<button id="csv">Tải bảng điểm (CSV)</button>` : ""}</div>${d.length ? `<p>${d.length} em đã nộp, điểm trung bình ${num((d.reduce((t, x) => t + x.score, 0) / d.length).toFixed(2))}.</p>` : ""}${r.length ? `<div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Điểm</th><th>Câu đúng</th><th>Nộp lúc</th><th></th></tr>${r.map(x => `<tr><td>${h(x.name)}</td><td>${h(x.lop)}</td><td><b>${x.per ? num(x.score) : ""}</b></td><td>${x.per ? x.right + "/" + c.questions.length : "Đang làm"}</td><td>${dt(x.submittedAt)}</td><td><button data-rs="${x.id}">Cho làm lại</button></td></tr>`).join("")}</table></div>` : "<p>Chưa có em nào làm bài.</p>"}${d.length ? `<h2>Số em chưa đúng ở từng câu</h2>${miss.map((m, i) => `<div class="row" style="margin-bottom:8px"><span style="width:62px">Câu ${i + 1}</span><div class="meter" style="flex:1"><i style="width:${m / d.length * 100}%"></i></div><span>${m}/${d.length}</span></div>`).join("")}` : ""}`;
    on("#rv", "click", async () => { await S.set("exams", id, { revealed: !e.revealed }); gvResults(id); });
    on("[data-rs]", "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa bài cũ"; return; } await S.del("submissions", b.dataset.rs); gvResults(id); });
    on("#csv", "click", () => { const q = v => { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, t = "\ufeff" + [["Họ tên", "Lớp", "Điểm", "Câu đúng", "Nộp lúc"], ...d.map(x => [x.name, x.lop, num(x.score), x.right, dt(x.submittedAt)])].map(l => l.map(q).join(";")).join("\r\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "bang-diem.csv"; a.click(); });
  }
  async function gvQa() {
    const a = (await S.list("qa")).sort((x, y) => !!x.reply - !!y.reply || y.createdAt - x.createdAt);
    main.innerHTML = `<h1>Hỏi đáp</h1>${a.map(q => `<form class="card" data-id="${q.id}"><b>${h(q.name)}</b> <span class="mut">${dt(q.createdAt)}${q.about ? ", " + h(q.about) : ""}</span><p>${R(q.text)}</p><label class="f">Trả lời<textarea name="r" style="min-height:70px">${h(q.reply)}</textarea></label><button class="pri">Lưu trả lời</button></form>`).join("") || "<p>Chưa có câu hỏi nào.</p>"}`;
    on("form", "submit", async (f, e) => { e.preventDefault(); await S.set("qa", f.dataset.id, { reply: f.r.value.trim() }); toast("Đã trả lời."); });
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
      if (a === "ph") return await X.parentView(b);
      if (a === "maytinh") return calcPage();
      if (a === "chang" && !user) return b ? await X.drill(b) : await X.path();
      if (user && !user.teacher && !prof) return await register();
      if (a === "bai") return await lesson(b);
      if (user && !user.teacher && !stu()) return await waiting();
      if (!user) return await home();
      if (stu() && !khoi() && ["", "chang", "thi", "onlai", "xephang"].includes(a || "") && !b) return chooseGrade();
      if (a === "xephang") return await X.board();
      if (a === "lam") return await take(b);
      if (a === "chang") return b ? await X.drill(b) : await X.path();
      if (a === "dd" && !user.teacher) return await X.checkIn(b, c);
      if (a === "gv" && user.teacher) return await ({ hocsinh: gvStudents, baihoc: gvLessons, de: gvExams, xem: gvView, kq: gvResults, hoidap: gvQa, chang: X.gvDrills, diemdanh: X.gvAttend, trangchu: X.gvSite, phuhuynh: X.parentLink }[b] || gvStudents)(c);
      if (!user.teacher && a === "thi") return await exams();
      if (!user.teacher && a === "hoi") return await ask();
      if (!user.teacher && a === "onlai") { main.innerHTML = `<h1>Ôn lại</h1><div id="rv"><p>Đang tải…</p></div>`; $("#rv").insertAdjacentHTML("beforebegin", `<div id="map"></div>`); await X.skillMap($("#map")); return await review($("#rv")); }
      await home();
    } catch (e) { if (my === seq) main.innerHTML = `<h1>Chưa tải được</h1><p>${h(err(e))}</p><a class="btn" href="#/">Về trang chủ</a>`; }
  }
  const X = window.Extra({ S, T, C, main, h, R, on, toast, go, dt, num, qHtml, paper, bindAns, lessonList, loginBtns, bindLogin, khoi, delBtn, ck, qr, user: () => user, prof: () => prof, stu });
  window.addEventListener("hashchange", route);
  S.onUser(async u => { user = u; prof = null; khoiLop = ""; try { if (u && !u.teacher) prof = await S.get("users", u.uid); if (prof) { const c = (await classes()).find(c => c.name === prof.lop); if (c) khoiLop = String(c.grade); } } catch (e) { toast(err(e)); } ready = true; route(); });
})();
