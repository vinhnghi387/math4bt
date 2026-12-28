// Trang chủ, chặng luyện, bản đồ năng lực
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
<h2 id="gt">Học trên web này em có gì</h2><p>${h(s.about)}</p><div class="g3">${[["Học theo chương", "Lí thuyết, video, tài liệu PDF và bài tập của từng bài."], ["Chặng luyện", "Đi theo con đường từng ô, đạt từ 80% thì ô sáng vàng."], ["Thi online", "Có đồng hồ, chấm tự động, xem lời giải khi được công bố."], ["Bản đồ năng lực", "Thấy bài nào đã vững, bài nào còn yếu."]].map(([t, d]) => `<div class="card"><h3>${h(t)}</h3><p class="mut">${h(d)}</p></div>`).join("")}</div>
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
  // Ô "Ôn bài": trộn câu của tất cả chặng trong cùng một bài, tối đa 10 câu
  const reviewId = (g, t, s) => "on~" + encodeURIComponent(JSON.stringify([g, t, s]));
  function reviewDrill(D, id) {
    let key; try { key = JSON.parse(decodeURIComponent(id.slice(3))); } catch (e) { return; }
    const [g, t, x] = key, all = D.filter(d => gr(d) === g && tp(d) === t && sec(d) === x).flatMap(d => d.questions.map((q, i) => [q, d.keys[i]]));
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const some = all.slice(0, 10);
    return some.length ? { title: "Ôn bài: " + x, questions: some.map(p => p[0]), keys: some.map(p => p[1]) } : null;
  }
  // Đường chấm nối các ô
  function trail(ol) {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("class", "trail"); svg.setAttribute("aria-hidden", "true"); svg.append(path); ol.prepend(svg);
    const draw = () => { const o = ol.getBoundingClientRect(); path.setAttribute("d", [...ol.querySelectorAll("i")].map((el, n) => { const r = el.getBoundingClientRect(); return (n ? "L" : "M") + (r.left + r.width / 2 - o.left) + " " + (r.top + r.height / 2 - o.top); }).join(" ")); };
    draw(); if (window.ResizeObserver) new ResizeObserver(draw).observe(ol);
  }
  async function path() {
    const [all, P] = await Promise.all([drills(), progress()]);
    const D = A.stu() ? all.filter(d => gr(d) === A.khoi()) : all;
    const next = D.find(d => !d.advanced && !P.done[d.id]);
    const grades = A.stu() ? [A.khoi()] : ["12", "11", "10"];
    const draw = () => {
      const g = grades.includes(pick.g) ? pick.g : next ? gr(next) : grades[0];
      const boss = !!(A.user() && A.user().teacher), home = boss ? "#/gv/hocsinh" : "#/";
      const G = D.filter(d => gr(d) === g), topics = [...new Set(G.map(tp))];
      const t = topics.includes(pick.t) ? pick.t : next && gr(next) === g ? tp(next) : topics[0];
      const L = G.filter(d => tp(d) === t), secs = [...new Set(L.map(sec))];
      if (boss) pick = { g, t };
      const count = a => a.filter(d => P.done[d.id]).length;
      const basic = G.filter(d => !d.advanced), adv = G.filter(d => d.advanced);
      const node = (d, i) => {
        const done = P.done[d.id], now = next && d.id === next.id, p = pct(d, P);
        return `<li class="${done ? "done" : now ? "now" : ""}${d.advanced ? " adv" : ""} s${i % 4}"><a href="#/chang/${d.id}"><i>${now ? `<em>Học ô này nhé!</em>` : ""}<span>${done ? "★" : i + 1}</span></i><div><b>${h(d.title)}</b><small>${d.questions.length} câu${p === null ? "" : " · " + Math.round(p * 100) + "%"}${boss && !d.published ? " · đang ẩn" : ""}</small></div></a>${boss ? `<a class="edit" href="#/gv/chang/${d.id}">✎ Sửa</a>` : ""}</li>`;
      };
      const all = G.length, pc = all ? Math.round(count(G) / all * 100) : 0;
      const review = (x, a) => {
        if (a.reduce((n, d) => n + d.questions.length, 0) < 2) return "";
        const id = reviewId(g, t, x);
        return `<li class="rev${P.done[id] ? " done" : ""} s${a.length % 4}"><a href="#/chang/${id}"><i><span>↻</span></i><div><b>Ôn bài</b><small>Trộn câu cả bài</small></div></a></li>`;
      };
      main.innerHTML = `<div class="road"><header class="rhead"><a class="back" href="${home}" aria-label="Quay lại">←</a><div><h1><img src="img/icon.png" alt="">Luyện Toán BT</h1><p>Toán ${h(g)} · ${count(basic)}/${basic.length} ô${adv.length ? ` · nâng cao ${count(adv)}/${adv.length}` : ""}</p></div><span class="pc">⚡ ${pc}%</span></header>
${A.stu() ? `<p class="gamebar"><span>🔥 ${streak(game(P))} ngày</span><span>${xpOf(P, all)} XP</span></p>` : ""}${A.user() && (boss || A.stu()) ? `<p><a class="btn" href="#/xephang">🏆 Xếp hạng</a></p>` : ""}
${boss ? `<p class="row"><a class="btn pri" href="#/gv/chang/moi">+ Thêm chặng</a><span class="mut">Bấm ô tròn để chơi thử, bấm ✎ Sửa để sửa.</span></p>` : ""}
<div class="tabs">${grades.map(x => `<button data-g="${h(x)}" class="${x === g ? "on" : ""}">Toán ${h(x)}</button>`).join("")}</div>
<div class="topics">${topics.map((x, n) => { const a = G.filter(d => tp(d) === x); return `<button data-t="${n}" class="${x === t ? "on" : ""}"><small>CHỦ ĐỀ ${n + 1}</small><b>${h(x)}</b><u><s style="width:${count(a) / a.length * 100}%"></s></u></button>`; }).join("")}</div>
${boss && t !== undefined ? `<p><button class="mng" data-mt>✎ Sửa / xóa chủ đề “${h(t)}”</button></p>` : ""}
${A.user() ? "" : `<div class="card">Em đang <b>học thử</b>. Muốn học hết các ô? Đã là học sinh của ${h(C.goiLa)} thì <a href="#/">đăng nhập</a>.</div>`}
<p class="mut">Em vào ô nào cũng được. Mới bắt đầu thì đi theo con đường: ô <b style="color:#c62828">đỏ</b> là ô nên học tiếp, ô đạt từ 80% sáng <b style="color:#b98a00">vàng</b>, ô hình thoi là nâng cao.</p>
<p class="mut">Cách tính điểm: mỗi ô tối đa 50 điểm (nâng cao 75). Lần làm đầu tính trọn, làm lại chỉ tính một nửa phần tiến bộ.</p>
${secs.map((x, n) => { const a = L.filter(d => sec(d) === x); return `<div class="ribbon c${n % 5}"><small>${x === "Khởi động" ? "KHỞI ĐỘNG" : "BÀI " + secs.slice(0, n + 1).filter(y => y !== "Khởi động").length} · ${count(a.filter(d => !d.advanced))}/${a.filter(d => !d.advanced).length}${a.some(d => d.advanced) ? ` · nâng cao ${count(a.filter(d => d.advanced))}/${a.filter(d => d.advanced).length}` : ""}</small><b>${h(x)}</b></div>${boss ? `<p><button class="mng" data-ms="${n}">✎ Sửa / xóa bài này</button></p>` : ""}<ol class="c${n % 5}">${a.map(node).join("")}${review(x, a)}</ol>`; }).join("") || `<p class="card">Chưa có chặng nào cho Toán ${h(g)}.</p>`}
<svg class="note" viewBox="0 0 200 170" aria-hidden="true"><path d="M20 105H185M55 155V15" stroke="#8b919c" stroke-width="2" fill="none"/><path d="M38 150C50 20 75 30 100 75S140 150 172 22" stroke="#c62828" stroke-width="4" fill="none"/><circle cx="66" cy="49" r="6" fill="#f6c343"/><circle cx="130" cy="116" r="6" fill="#f6c343"/><text x="74" y="38">CĐ</text><text x="136" y="136">CT</text></svg>
<svg class="note right" viewBox="0 0 200 170" aria-hidden="true"><g fill="#f6dada" stroke="#c62828" stroke-width="2"><path d="M20 150V90h27v60zM47 150V55h27v95zM74 150V25h27v125zM101 150V40h27v110zM128 150V80h27v70zM155 150V118h27v32z"/></g><path d="M33 90L60 55L87 25L114 40L141 80L168 118" stroke="#14224a" stroke-width="3" fill="none"/></svg></div>`;
      main.querySelectorAll(".road ol").forEach(trail);
      on("[data-g]", "click", b => { pick = { g: b.dataset.g }; draw(); });
      on("[data-t]", "click", b => { pick = { g, t: topics[+b.dataset.t] }; draw(); });
      on("[data-mt]", "click", b => manage(b, "topic", t, G.filter(d => tp(d) === t)));
      on("[data-ms]", "click", b => { const x = secs[+b.dataset.ms]; manage(b, "section", x, L.filter(d => sec(d) === x)); });
    };
    draw();
  }
  // Đổi tên, bỏ tên hoặc xóa một chủ đề / một bài (tên nằm trong từng chặng nên phải sửa mọi chặng bên trong)
  function manage(btn, field, name, list) {
    const box = btn.parentNode, what = field === "topic" ? "chủ đề" : "bài", def = field === "topic" ? "Ôn tập chung" : "Khởi động";
    if (box.nextElementSibling && box.nextElementSibling.matches(".manage")) return box.nextElementSibling.remove();
    main.querySelectorAll(".manage").forEach(x => x.remove());
    box.insertAdjacentHTML("afterend", `<form class="card manage"><label class="f">Tên ${what} mới<input name="n" required maxlength="80" value="${h(name)}"></label><div class="row"><button class="pri">Lưu tên</button>${name === def ? "" : `<button type="button" data-drop>Bỏ tên, giữ lại chặng</button>`}<button type="button" class="bad" data-wipe>Xóa ${what} và ${list.length} chặng</button></div>${name === def ? "" : `<p class="mut">Bỏ tên: các chặng chuyển sang nhóm “${def}”.</p>`}</form>`);
    const f = box.nextElementSibling;
    const move = async to => { for (const d of list) await S.set("drills", d.id, { [field]: to }); if (field === "topic") pick = { g: pick.g, t: to }; path(); };
    f.onsubmit = async e => { e.preventDefault(); const to = f.elements.n.value.trim(); if (!to || to === name) return f.remove(); await move(to); toast("Đã đổi tên."); };
    const drop = f.querySelector("[data-drop]"); if (drop) drop.onclick = async () => { await move(def); toast("Đã bỏ tên."); };
    f.querySelector("[data-wipe]").onclick = async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa hẳn " + list.length + " chặng"; return; } for (const d of list) await S.del("drills", d.id); toast("Đã xóa."); path(); };
  }

  // ===== CHƠI MỘT CHẶNG: mỗi lần một câu, có điểm XP và chuỗi ngày =====
  // XP và chuỗi ngày nằm trong done._game, nên không phải sửa luật Firestore
  const day = back => new Date(Date.now() - back * 864e5).toLocaleDateString("sv-SE");
  const game = P => (P.done || {})._game || { xp: 0, streak: 0, day: "" };
  const streak = G => G.day === day(0) || G.day === day(1) ? G.streak : 0;
  // Điểm chặng: tối đa 50 (nâng cao 75). Lần đầu tính trọn, làm lại chỉ tính một nửa phần tiến bộ.
  const pointsOf = (d, first, best) => { const n = d.questions.length, max = d.advanced ? 75 : 50, a = Math.min(first, n) / n, b = Math.min(Math.max(first, best), n) / n; return Math.round(max * (a + (b - a) / 2)); };
  // Tổng điểm chặng của một em. Lượt chơi cũ chưa lưu lần đầu thì quy đổi từ lần làm tốt nhất.
  function xpOf(P, D) {
    const G = game(P || {}), pts = G.pts || {}, first = G.first || {}, best = G.best || {};
    let sum = Object.keys(pts).reduce((t, id) => t + pts[id], 0);
    for (const d of D) if (pts[d.id] == null && best[d.id] != null) sum += pointsOf(d, first[d.id] != null ? first[d.id] : best[d.id], best[d.id]);
    return sum;
  }
  let audio;
  const beep = ok => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); (ok ? [660, 880] : [240, 180]).forEach((f, i) => { const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * .12; o.frequency.value = f; v.gain.setValueAtTime(.12, t); v.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + .2); }); } catch (e) {} };

  async function drill(id) {
    const [D, P] = await Promise.all([drills(), progress()]); const rev = id.startsWith("on~"), d = rev ? reviewDrill(D, id) : D.find(x => x.id === id);
    if (!d) return go("#/chang");
    const total = d.questions.length, queue = d.questions.map((_, i) => i), missed = new Set();
    let solved = 0, combo = 0, xp = 0, ans = {}, right = 0;
    const scored = A.stu() && !rev, old = game(P);
    const had = (old.best || {})[id], known = (old.first || {})[id] != null ? old.first[id] : had; // undefined = chưa chơi bao giờ
    const before = (old.pts || {})[id] != null ? old.pts[id] : had != null ? pointsOf(d, known, had) : known != null ? pointsOf(d, known, known) : 0;
    let saving = Promise.resolve();
    const gameWith = (first, best) => {
      const G = Object.assign({ xp: 0, streak: 0, day: "" }, game(P));
      G.first = Object.assign({}, G.first, { [id]: first });
      if (best != null) G.best = Object.assign({}, G.best, { [id]: best });
      G.pts = Object.assign({}, G.pts, { [id]: Math.max(before, pointsOf(d, first, best != null ? best : had || 0)) });
      G.xp = xpOf({ done: { _game: G } }, D);
      return G;
    };
    const keep = () => {
      if (!scored || known != null) return;
      P.done = Object.assign({}, P.done, { _game: gameWith(right) });
      const done = P.done;
      saving = saving.then(() => S.set("progress", A.user().uid, { done, wrong: P.wrong || {} })).catch(() => {});
    };
    main.innerHTML = `<div class="duo" tabindex="-1"><header><button class="x" aria-label="Thoát">✕</button><div class="prog"><i></i></div><b class="count"></b></header><div class="stage"></div><footer></footer><a class="calc" data-calc href="https://vinacalapp.pages.dev/" target="_blank" rel="noopener">🧮 Máy tính</a></div>`;
    const box = main.querySelector(".duo"), stage = box.querySelector(".stage"), foot = box.querySelector("footer");
    const top = () => { box.querySelector(".prog i").style.width = solved / total * 100 + "%"; box.querySelector(".count").textContent = Math.min(solved + 1, total) + "/" + total; };
    box.querySelector(".x").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) return go("#/chang"); b.dataset.sure = 1; b.textContent = "Thoát?"; setTimeout(() => { delete b.dataset.sure; b.textContent = "✕"; }, 2500); };
    box.onkeydown = e => { if (e.key !== "Enter" || e.target.closest("button, a")) return; e.preventDefault(); const b = foot.querySelector(".go"); if (b && !b.disabled) b.click(); };
    const full = () => { const q = d.questions[queue[0]], a = ans[0]; return q.type === "ds" ? Array.isArray(a) && a.length === 4 && a.every(x => x != null) : a != null && a !== ""; };

    function ask() {
      ans = {}; top();
      const n = queue[0], q = d.questions[n];
      const kind = { tn: "Trắc nghiệm", ds: "Đúng sai", tln: "Trả lời ngắn" }[q.type];
      stage.innerHTML = `<p class="kind">${h(d.title)}</p>${qHtml(q, 0, undefined)}`;
      stage.querySelector(".q h3").textContent = "Câu " + (n + 1);
      stage.querySelector(".q h3").insertAdjacentHTML("afterend", `<span class="tag">${kind}</span>`);
      foot.className = ""; foot.innerHTML = `<div class="acts"><button class="see">Xem đáp án</button><button class="go" disabled>Kiểm tra</button></div>`;
      foot.querySelector(".see").onclick = () => check(true);
      bindAns(ans, () => foot.querySelector(".go").disabled = !full());
      foot.querySelector(".go").onclick = () => check(false);
      stage.scrollTop = 0; (stage.querySelector("input:not([type=radio])") || box).focus();
    }
    // peek: em bấm "Xem đáp án", câu đó tính là chưa đúng
    function check(peek) {
      const n = queue[0], q = d.questions[n], k = d.keys[n], ok = !peek && T.grade([q], [k], ans).per[0].ok;
      queue.shift(); solved++; // mỗi câu làm một lần
      if (ok) { combo++; right++; }
      else { missed.add(n); combo = 0; }
      keep();
      if (!peek) beep(ok);
      top(); box.querySelector(".count").textContent = solved + "/" + total;
      stage.innerHTML = `<p class="kind">${h(d.title)}</p>${qHtml(q, 0, peek ? undefined : ans[0], k)}`;
      stage.querySelector(".q h3").textContent = "Câu " + (n + 1);
      foot.className = ok ? "good" : "bad";
      foot.innerHTML = `<p aria-live="polite"><b>${ok ? (combo >= 3 ? `Tuyệt vời! ${combo} câu đúng liên tiếp` : "Chính xác!") : peek ? "Em xem kĩ lời giải nhé." : "Chưa đúng, em xem lời giải nhé."}</b></p><div class="acts"><button class="go">${queue.length ? "Tiếp tục" : "Kết thúc"}</button></div>`;
      foot.querySelector(".go").onclick = () => queue.length ? ask() : win();
      foot.querySelector(".go").focus();
    }
    async function win() {
      const got = total - missed.size, pass = got >= PASS * total;
      let G = game(P);
      if (A.stu()) {
        await saving;
        const day0 = day(0), run = G.day === day0 ? G.streak : streak(G) + 1;
        if (!rev) {
          G = gameWith(known != null ? known : got, Math.max(got, had || 0));
          xp = G.pts[id] - before;
        } else G = Object.assign({ xp: 0 }, G);
        Object.assign(G, { streak: run, day: day0 });
        try { await S.set("progress", A.user().uid, { done: Object.assign({}, P.done, pass || P.done[id] ? { [id]: true } : {}, { _game: G }), wrong: Object.assign({}, P.wrong, rev ? {} : { [id]: [...missed] }) }); }
        catch (e) { toast("Chưa lưu được kết quả, em kiểm tra mạng nhé."); }
        syncRank().catch(() => {});
      } else if (!rev) xp = pointsOf(d, got, got);
      stage.innerHTML = `<div class="end"><div class="big">${pass ? "🏆" : "💪"}</div><h1>${pass ? "Qua chặng rồi!" : "Hoàn thành!"}</h1>
<div class="stats"><div><small>ĐIỂM XP</small><b>+${xp}</b></div><div><small>ĐÚNG</small><b>${Math.round(got / total * 100)}%</b></div>${A.stu() ? `<div><small>CHUỖI NGÀY</small><b>🔥 ${G.streak}</b></div>` : ""}</div>
${rev ? `<p class="mut">Ôn bài để nhớ lâu, không tính điểm.</p>` : ""}${pass ? "" : `<p>Cần đúng từ 80% số câu để ô sáng vàng.</p>`}${A.stu() ? "" : `<p class="mut">Chơi thử: kết quả không được lưu.</p>`}</div>`;
      foot.className = ""; foot.innerHTML = `<div class="acts"><button class="go">Kết thúc</button>${pass ? "" : `<button class="see">Làm lại</button>`}</div>`;
      foot.querySelector(".go").onclick = () => go("#/chang");
      if (!pass) foot.querySelector(".see").onclick = () => drill(id);
      beep(true);
      if (pass) confetti();
    }
    ask();
  }
  async function gvDrills(id) {
    if (id) {
      const nw = id === "moi", all = await drills(), d = nw ? { order: 1, published: true, grade: pick.g, topic: pick.t } : await S.get("drills", id);
      main.innerHTML = `<p><a href="#/gv/chang">Tất cả chặng</a></p><h1>${nw ? "Thêm chặng" : "Sửa chặng"}</h1><form class="card"><label class="f">Tên chặng<input name="title" required value="${h(d.title)}"></label><label class="f">Thứ tự<input name="order" type="number" value="${h(d.order)}"></label><label class="f">Khối<select name="grade">${["12", "11", "10"].map(x => `<option ${x === gr(d) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Chủ đề<select name="topicSel"></select><input name="topic" maxlength="80" placeholder="Tên chủ đề mới" style="margin-top:6px"></label><label class="f">Bài<select name="sectionSel"></select><input name="section" maxlength="80" placeholder="Tên bài mới, ví dụ: Khởi động" style="margin-top:6px"></label>${ck("advanced", "Ô nâng cao (hình thoi)", d.advanced)}${ck("published", "Hiện cho học sinh", d.published)}${ck("public", "Cho học thử không cần đăng nhập", d.public)}<label class="f">Câu hỏi (TeX)<textarea class="tex" name="tex" required spellcheck="false">${h(d.tex)}</textarea></label><div class="row"><button class="pri">Lưu</button>${nw ? "" : `<button type="button" class="bad" id="del">Xóa chặng</button>`}</div></form><div id="pv"></div>`;
      const form = main.querySelector("form"), el = form.elements, NEW = "__new";
      const fill = (field, names, cur) => {
        const s = el[field + "Sel"];
        s.innerHTML = names.map(n => `<option value="${h(n)}">${h(n)}</option>`).join("") + `<option value="${NEW}">+ Thêm mới…</option>`;
        s.value = names.includes(cur) ? cur : names.length ? names[0] : NEW;
        show(field);
      };
      const show = field => { const i = el[field], isNew = el[field + "Sel"].value === NEW; i.hidden = !isNew; i.required = isNew; };
      const val = field => el[field + "Sel"].value === NEW ? el[field].value.trim() : el[field + "Sel"].value;
      const inGrade = () => all.filter(x => gr(x) === el.grade.value);
      const fillSec = cur => fill("section", [...new Set(inGrade().filter(x => tp(x) === el.topicSel.value).map(sec))], cur);
      const fillTopic = (t, s) => { fill("topic", [...new Set(inGrade().map(tp))], t); fillSec(s); };
      fillTopic(d.topic, d.section);
      el.grade.onchange = () => fillTopic(val("topic"), val("section"));
      el.topicSel.onchange = () => { show("topic"); fillSec(); };
      el.sectionSel.onchange = () => show("section");
      on("form", "submit", async (f, e) => { e.preventDefault(); toast("Đang đọc đề…"); const p = T.parse(f.tex.value); const fe = await window.TikZ.apply(p); p.warn.push(...fe); $pv(p); if (fe.length) return toast("Còn hình chưa vẽ được."); if (!p.questions.length || p.warn.some(w => /bỏ qua/.test(w))) return toast("Còn câu chưa đọc được, sửa rồi lưu lại."); await S.set("drills", nw ? null : id, { title: f.elements.title.value.trim(), order: +f.order.value || 0, grade: f.grade.value, topic: val("topic"), section: val("section"), advanced: f.advanced.checked, published: f.published.checked, public: f.public.checked, tex: f.tex.value, questions: p.questions, keys: p.keys }); toast("Đã lưu."); pick = { g: f.grade.value, t: val("topic") }; go("#/gv/chang"); });
      const $pv = p => main.querySelector("#pv").innerHTML = p.warn.map(w => `<p class="card">${h(w)}</p>`).join("");
      return delBtn("#del", async () => { await S.del("drills", id); go("#/gv/chang"); });
    }
    return path();
  }

  // ===== BẢNG XẾP HẠNG =====
  // rank/{uid} = { name, lop, grade, xp, de, bt }: xp = chặng luyện, de = tổng điểm đề thi, bt = tổng điểm bài tập
  const total = r => Math.round(r.xp + r.bt * 10); // đề thi xếp ở tab riêng
  async function scoreOf(exams, subs, cache) {
    let de = 0, bt = 0;
    for (const e of exams.filter(e => e.revealed)) {
      const s = subs.find(x => x.examId === e.id && x.status === "done"); if (!s) continue;
      cache[e.id] = cache[e.id] || await Promise.all([S.get("content", e.id), S.get("keys", e.id)]);
      const [c, k] = cache[e.id], sc = T.grade(c.questions, k.keys, s.answers).score;
      if ((e.kind || (e.lessonId ? "bt" : "de")) === "bt") bt += sc; else de += sc;
    }
    return { de: Math.round(de * 100) / 100, bt: Math.round(bt * 100) / 100 };
  }
  // Học sinh tự cập nhật điểm của mình
  async function syncRank() {
    if (!A.stu()) return;
    const uid = A.user().uid, u = A.prof();
    const [P, E, subs, D] = await Promise.all([progress(), S.list("exams", [["published", true]]), S.list("submissions", [["uid", uid]]), drills()]);
    await S.set("rank", uid, Object.assign({ name: u.name, lop: u.lop, grade: A.khoi(), xp: xpOf(P, D) }, await scoreOf(E, subs, {})));
  }
  // Giáo viên mở bảng là tính lại cho cả lớp từ bài nộp thật
  async function syncAll() {
    const [users, E, subs, prog, old, cl, D] = await Promise.all([S.list("users"), S.list("exams"), S.list("submissions"), S.list("progress"), S.list("rank"), S.get("site", "classes"), S.list("drills")]);
    const cache = {}, ok = users.filter(u => u.status === "approved");
    for (const u of ok) {
      const c = ((cl && cl.list) || []).find(c => c.name === u.lop), was = old.find(r => r.id === u.id), p = prog.find(x => x.id === u.id);
      await S.set("rank", u.id, Object.assign({ name: u.name, lop: u.lop, grade: String((c && c.grade) || (was && was.grade) || ""), xp: xpOf(p, D) }, await scoreOf(E, subs.filter(s => s.uid === u.id), cache)));
    }
    await Promise.all(old.filter(r => !ok.some(u => u.id === r.id)).map(r => S.del("rank", r.id)));
  }
  let tab = "tong", scope = "";
  async function board() {
    const boss = A.user().teacher;
    main.innerHTML = `<h1>Bảng xếp hạng</h1><p class="mut">Đang tính điểm…</p>`;
    let R;
    try { await (boss ? syncAll() : syncRank()); R = await S.list("rank"); }
    catch (e) { return main.innerHTML = `<h1>Bảng xếp hạng</h1><p class="card">${boss ? "Chưa đọc được bảng xếp hạng. Thầy/cô hãy dán luật mới (firestore.rules) vào Firebase rồi bấm Publish." : "Bảng xếp hạng chưa sẵn sàng, em quay lại sau nhé."}</p>`; }
    const me = boss ? "" : A.user().uid, mine = R.find(r => r.id === me);
    const groups = boss ? [...[...new Set(R.map(r => r.lop))].sort().map(l => ["l" + l, l]), ...["12", "11", "10"].map(g => ["k" + g, "Toán " + g]), ["", "Tất cả"]] : [["l" + mine.lop, "Lớp em"], ["k" + mine.grade, "Khối " + mine.grade]];
    const T2 = [["tong", "Tổng", total], ["xp", "Chặng luyện", r => r.xp], ["de", "Đề thi", r => r.de], ["bt", "Bài tập", r => r.bt]];
    const draw = () => {
      if (!groups.some(x => x[0] === scope)) scope = groups[0][0];
      const val = T2.find(x => x[0] === tab)[2];
      const L = R.filter(r => !scope || (scope[0] === "k" ? r.grade === scope.slice(1) : r.lop === scope.slice(1))).sort((a, b) => val(b) - val(a) || a.name.localeCompare(b.name, "vi"));
      const place = r => L.findIndex(x => val(x) === val(r)) + 1; // bằng điểm thì đồng hạng
      main.innerHTML = `<div class="board"><h1>🏆 Bảng xếp hạng</h1>
<div class="row">${T2.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? "pri" : ""}">${t}</button>`).join("")}</div>
<label class="f" style="margin-top:10px">Xem theo<select id="scope">${groups.map(([v, t]) => `<option value="${h(v)}" ${v === scope ? "selected" : ""}>${h(t)}</option>`).join("")}</select></label>
<ol class="ranks">${L.map(r => { const n = place(r), v = val(r); return `<li class="${r.id === me ? "me" : ""}"><span class="pos">${v > 0 && n <= 3 ? ["🥇", "🥈", "🥉"][n - 1] : n}</span><div><b>${h(r.name)}${r.id === me ? " (em)" : ""}</b><small>${h(r.lop)}</small></div><strong>${tab === "de" || tab === "bt" ? num(v) : v}</strong></li>`; }).join("") || `<li><div>Chưa có ai trong bảng.</div></li>`}</ol>
<p class="mut">Tổng = XP chặng luyện + 10 × điểm bài tập; đề thi xếp ở tab riêng. Mỗi chặng tối đa 50 XP (nâng cao 75), làm lại chỉ tính một nửa phần tiến bộ. Đề và bài tập chỉ được tính sau khi ${h(C.goiLa.toLowerCase())} công bố đáp án.</p></div>`;
      on("[data-tab]", "click", b => { tab = b.dataset.tab; draw(); });
      on("#scope", "change", s => { scope = s.value; draw(); });
    };
    draw();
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

  // ===== TỔNG QUAN HỌC SINH VÀ DANH SÁCH BÀI SINH ĐỘNG =====
  // Linh vật riêng của web: bạn cú đội mũ cử nhân
  const OWL = `<svg class="owl" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="72" rx="38" ry="40" fill="#2c6a59"/><ellipse cx="60" cy="84" rx="24" ry="24" fill="#f7e7c1"/><circle cx="45" cy="55" r="15" fill="#fff"/><circle cx="75" cy="55" r="15" fill="#fff"/><circle cx="47" cy="57" r="6" fill="#18302a"/><circle cx="73" cy="57" r="6" fill="#18302a"/><path d="M53 68h14l-7 10z" fill="#f6b91a"/><path d="M60 12 100 28 60 44 20 28z" fill="#14224a"/><path d="M96 30v18" stroke="#f6b91a" stroke-width="3"/><circle cx="96" cy="50" r="4" fill="#f6b91a"/></svg>`;
  async function mine() {
    const uid = A.user().uid;
    const [L, E, subs, P, D] = await Promise.all([S.list("lessons", [["published", true]]), S.list("exams", [["published", true]]), S.list("submissions", [["uid", uid]]), progress(), drills()]);
    const k = String(A.khoi()), now = Date.now();
    const works = E.map(e => {
      const l = L.find(x => x.id === e.lessonId), g = String(e.grade || (l && l.grade) || ""), s = subs.find(x => x.examId === e.id);
      const state = s && s.status === "done" ? "done" : e.closeAt && now > e.closeAt ? "late" : s ? "doing" : "new";
      return { e, s, g, state, lesson: l ? l.title : "", kind: e.kind || (e.lessonId ? "bt" : "de") };
    }).filter(w => !w.g || w.g === k).sort((a, b) => (b.e.openAt || 0) - (a.e.openAt || 0));
    // điểm chỉ hiện khi đã công bố đáp án
    await Promise.all(works.filter(w => w.state === "done" && w.e.revealed).map(async w => { try { const [c, key] = await Promise.all([S.get("content", w.e.id), S.get("keys", w.e.id)]); w.score = T.grade(c.questions, key.keys, w.s.answers).score; } catch (x) {} }));
    return { works, P, D: D.filter(d => gr(d) === k) };
  }
  const STATE = { new: ["Chưa làm", ""], doing: ["Đang làm", "warn"], done: ["Đã nộp", "ok"], late: ["Hết hạn", "no"] };
  const workCard = w => {
    const e = w.e, soon = e.openAt > Date.now();
    return `<div class="card work ${w.state}" data-state="${w.state}" data-name="${h(e.title.toLowerCase())}"><small>${h(w.lesson || (w.kind === "bt" ? "Bài tập" : "Đề thi"))}</small><h3>${h(e.title)}</h3><p class="mut">${e.count} câu · ${e.minutes ? e.minutes + " phút" : "không giới hạn giờ"}${soon ? " · mở lúc " + dt(e.openAt) : ""}${e.closeAt ? " · hạn " + dt(e.closeAt) : ""}</p><div class="row sp"><span><span class="tag ${STATE[w.state][1]}">${STATE[w.state][0]}</span>${w.score != null ? ` <span class="tag ok">${num(w.score)} điểm</span>` : ""}</span><a class="btn ${w.state === "done" || w.state === "late" ? "" : "pri"}" href="#/lam/${e.id}">${w.state === "done" ? "Xem lại" : w.state === "doing" ? "Làm tiếp" : w.state === "late" ? "Xem" : soon ? "Phòng chờ" : "Vào bài"}</a></div></div>`;
  };
  const meter = (done, all) => `<div class="meter"><i style="width:${all ? done / all * 100 : 0}%"></i></div>`;
  async function works(kind) {
    const { works: W } = await mine(), a = W.filter(w => w.kind === kind), done = a.filter(w => w.state === "done").length;
    const what = kind === "bt" ? "bài tập" : "đề thi";
    const msg = !a.length ? `Chưa có ${what} nào, em quay lại sau nhé.` : done === a.length ? "Tuyệt vời, em đã làm hết rồi!" : done ? `Cố lên, còn ${a.length - done} ${what} nữa thôi!` : `Em chưa làm ${what} nào. Bắt đầu thôi!`;
    main.innerHTML = `<h1>${kind === "bt" ? "Bài tập" : "Đề thi"} Toán ${h(A.khoi())}</h1>
<div class="card hero2">${OWL}<div><b>${msg}</b>${meter(done, a.length)}<span class="mut">Đã nộp ${done}/${a.length}</span></div></div>
<div class="g2"><label class="f">Tìm bài<input id="q" type="search" placeholder="Gõ tên bài"></label><label class="f">Trạng thái<select id="st"><option value="">Tất cả</option>${Object.entries(STATE).map(([v, t]) => `<option value="${v}">${t[0]}</option>`).join("")}</select></label></div>
<div class="works">${a.map(workCard).join("")}</div><p class="mut" id="none" hidden>Không có bài nào khớp.</p>`;
    const filter = () => {
      const q = main.querySelector("#q").value.trim().toLowerCase(), st = main.querySelector("#st").value; let n = 0;
      main.querySelectorAll(".work").forEach(c => { c.hidden = !(c.dataset.name.includes(q) && (!st || c.dataset.state === st)); if (!c.hidden) n++; });
      main.querySelector("#none").hidden = !a.length || n > 0;
    };
    main.querySelector("#q").oninput = filter; main.querySelector("#st").onchange = filter;
  }
  const ring = (done, all, title, href) => `<a class="card ringbox plain" href="${href}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32"/>${done ? `<circle class="val" cx="40" cy="40" r="32" stroke-dasharray="${done / all * 201} 201"/>` : ""}<text x="40" y="46">${done}/${all}</text></svg><b>${title}</b></a>`;
  async function overview(lessonsHtml) {
    const { works: W, P, D } = await mine(), G = game(P), run = streak(G);
    const passed = D.filter(d => P.done[d.id]).length, bt = W.filter(w => w.kind === "bt"), de = W.filter(w => w.kind === "de");
    const done = a => a.filter(w => w.state === "done").length;
    const todo = W.filter(w => w.state === "new" || w.state === "doing").slice(0, 3);
    const badges = [["🌱", "Bước đầu", "Qua 1 chặng", passed >= 1], ["📝", "Chăm nộp bài", "Nộp 1 bài tập", done(bt) >= 1], ["🔥", "Giữ lửa", "Học 3 ngày liền", run >= 3], ["🚀", "Bền bỉ", "Học 7 ngày liền", run >= 7], ["⭐", "Điểm 10", "Đạt 10 điểm một bài", W.some(w => w.score === 10)], ["🏔️", "Chinh phục", "Qua 10 chặng", passed >= 10]];
    main.innerHTML = `<div class="card hero2 big">${OWL}<div><h1>Chào ${h(A.prof().name)}!</h1><p>${run ? `🔥 Em đang giữ chuỗi <b>${run} ngày</b>. Hôm nay học tiếp nhé!` : "🔥 Làm một chặng hôm nay để bắt đầu chuỗi ngày của em."}</p><p><a class="btn pri" href="#/chang">Vào chặng luyện</a> <a class="btn" href="#/the">🃏 Thẻ công thức</a> <a class="btn" href="#/xephang">🏆 ${xpOf(P, D)} XP · Xếp hạng</a></p></div></div>
<div class="rings">${ring(passed, D.length, "Chặng luyện", "#/chang")}${ring(done(bt), bt.length, "Bài tập", "#/bt")}${ring(done(de), de.length, "Đề thi", "#/thi")}</div>
<h2>Việc cần làm</h2>${todo.length ? `<div class="works">${todo.map(workCard).join("")}</div>` : `<p class="card">🎉 Em không còn bài nào đang chờ.</p>`}
<h2>Huy hiệu <span class="mut">${badges.filter(b => b[3]).length}/${badges.length}</span></h2><div class="badges">${badges.map(([i, t, d, ok]) => `<div class="card badge ${ok ? "on" : ""}"><span>${i}</span><b>${t}</b><small class="mut">${d}</small></div>`).join("")}</div>
<h2>Khóa học Toán ${h(A.khoi())}</h2>${lessonsHtml}`;
  }
  // Pháo giấy khi qua chặng
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${["#f6b91a", "#c62828", "#007a68", "#6b4fbb", "#0f6fb3"][i % 5]};animation-delay:${Math.random() * .5}s"></i>`).join("");
    document.body.append(box); setTimeout(() => box.remove(), 2600);
  }

  // ===== THẺ CÔNG THỨC =====
  // Lưu ở site/cards (ai cũng đọc được, chỉ giáo viên sửa). Mỗi dòng một thẻ: mặt trước || mặt sau
  const DECKS = [
    { id: "nguyenham", grade: "12", title: "Nguyên hàm cơ bản", text: String.raw`$\int 0\,dx$ || $C$
$\int 1\,dx$ || $x+C$
$\int x^{\alpha}\,dx$ với $\alpha\ne -1$ || $\dfrac{x^{\alpha+1}}{\alpha+1}+C$
$\int \dfrac{1}{x}\,dx$ || $\ln|x|+C$
$\int e^x\,dx$ || $e^x+C$
$\int a^x\,dx$ với $a>0,\ a\ne 1$ || $\dfrac{a^x}{\ln a}+C$
$\int \cos x\,dx$ || $\sin x+C$
$\int \sin x\,dx$ || $-\cos x+C$
$\int \dfrac{1}{\cos^2 x}\,dx$ || $\tan x+C$
$\int \dfrac{1}{\sin^2 x}\,dx$ || $-\cot x+C$` },
    { id: "daoham", grade: "11", title: "Đạo hàm cơ bản", text: String.raw`$(x^n)'$ || $n x^{n-1}$
$(\sqrt{x})'$ với $x>0$ || $\dfrac{1}{2\sqrt{x}}$
$\left(\dfrac{1}{x}\right)'$ với $x\ne 0$ || $-\dfrac{1}{x^2}$
$(\sin x)'$ || $\cos x$
$(\cos x)'$ || $-\sin x$
$(\tan x)'$ || $\dfrac{1}{\cos^2 x}$
$(\cot x)'$ || $-\dfrac{1}{\sin^2 x}$
$(e^x)'$ || $e^x$
$(a^x)'$ || $a^x\ln a$
$(\ln x)'$ với $x>0$ || $\dfrac{1}{x}$
$(uv)'$ || $u'v+uv'$
$\left(\dfrac{u}{v}\right)'$ với $v\ne 0$ || $\dfrac{u'v-uv'}{v^2}$` }
  ];
  const decks = async () => { const d = await S.get("site", "cards"); return (d && d.decks) || DECKS; };
  const cardsOf = d => String(d.text || "").split("\n").map(line => { const i = line.indexOf("||"); if (i < 0) return null; const f = line.slice(0, i).trim(), b = line.slice(i + 2).trim(); if (!f || !b) return null; let n = 0; for (const ch of f) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return { f, b, k: d.id + "_" + n.toString(36) }; }).filter(Boolean);
  async function cards(id) {
    const [all, P] = await Promise.all([decks(), progress()]), known = Object.assign({}, (P.done || {})._cards);
    const k = A.user() && !A.user().teacher ? String(A.khoi()) : "";
    const count = d => cardsOf(d).filter(c => known[c.k]).length;
    const deck = id && all.find(d => d.id === id);
    if (!deck) {
      const list = all.filter(d => (!k || d.grade === k) && cardsOf(d).length), other = all.filter(d => k && d.grade !== k && cardsOf(d).length);
      const tile = d => { const n = cardsOf(d).length, m = count(d); return `<a class="card plain deck" href="#/the/${h(d.id)}"><small>Toán ${h(d.grade)}</small><h3>${h(d.title)}</h3>${meter(m, n)}<span class="mut">Đã thuộc ${m}/${n} thẻ</span></a>`; };
      main.innerHTML = `<h1>Thẻ công thức</h1><div class="card hero2">${OWL}<div><b>Mỗi ngày lật vài thẻ, công thức tự nhớ.</b><p class="mut">Nhìn mặt trước, tự nhớ lại, rồi lật thẻ để kiểm tra.${A.stu() ? "" : " Đăng nhập để web nhớ thẻ em đã thuộc."}</p></div></div>
<div class="works">${list.map(tile).join("") || `<p class="mut">Lớp em chưa có bộ thẻ nào.</p>`}</div>${other.length ? `<h2>Ôn lại lớp khác</h2><div class="works">${other.map(tile).join("")}</div>` : ""}`;
      return;
    }
    const cs = cardsOf(deck);
    let q = cs.filter(c => !known[c.k]); if (!q.length) q = cs.slice();
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    let saving = Promise.resolve();
    const save = () => { if (!A.stu()) return; const done = Object.assign({}, P.done, { _cards: Object.assign({}, known) }); P.done = done; saving = saving.then(() => S.set("progress", A.user().uid, { done, wrong: P.wrong || {} })).catch(() => toast("Chưa lưu được tiến độ thẻ.")); };
    const show = () => {
      const m = cs.filter(c => known[c.k]).length, c = q[0];
      const top = `<p><a href="#/the">← Các bộ thẻ</a></p><h1>${h(deck.title)}</h1>${meter(m, cs.length)}<p class="mut">Đã thuộc ${m}/${cs.length} thẻ</p>`;
      if (!c) {
        main.innerHTML = `${top}<div class="card hero2">${OWL}<div><b>🎉 Em đã thuộc hết bộ này!</b><p><button class="btn pri" id="again">Ôn lại từ đầu</button> <a class="btn" href="#/the">Chọn bộ khác</a></p></div></div>`;
        on("#again", "click", () => { q = cs.slice(); cs.forEach(x => known[x.k] = false); save(); show(); });
        return;
      }
      main.innerHTML = `${top}<button type="button" class="flash" id="flash" aria-live="polite"><span class="front">${R(c.f)}</span><span class="back" hidden>${R(c.b)}</span><small>Bấm để lật thẻ</small></button>
<div class="row rate" hidden><button class="btn" id="no">🔁 Chưa thuộc</button><button class="btn pri" id="yes">✅ Đã thuộc</button></div>`;
      on("#flash", "click", () => { const f = main.querySelector("#flash"), back = f.querySelector(".back"); back.hidden = !back.hidden; f.classList.toggle("flipped", !back.hidden); main.querySelector(".rate").hidden = false; });
      on("#no", "click", () => { known[c.k] = false; q.push(q.shift()); save(); show(); });
      on("#yes", "click", () => { known[c.k] = true; q.shift(); save(); show(); if (!q.length) confetti(); });
    };
    show();
  }
  async function gvCards(id) {
    const all = (await decks()).map(d => Object.assign({}, d));
    const d = id === "moi" ? { id: "bo" + Date.now().toString(36), grade: "12", title: "", text: "" } : all.find(x => x.id === id);
    if (!d) {
      main.innerHTML = `<div class="row sp"><h1>Thẻ công thức</h1><a class="btn pri" href="#/gv/the/moi">+ Thêm bộ thẻ</a></div><p class="mut">Học sinh thấy các bộ này ở mục Thẻ công thức.</p>${all.sort((a, b) => a.grade.localeCompare(b.grade)).map(x => `<div class="card row sp"><div><b>${h(x.title)}</b><br><span class="mut">Toán ${h(x.grade)} · ${cardsOf(x).length} thẻ</span></div><a class="btn" href="#/gv/the/${h(x.id)}">Sửa</a></div>`).join("")}`;
      return;
    }
    main.innerHTML = `<p><a href="#/gv/the">← Các bộ thẻ</a></p><h1>${id === "moi" ? "Thêm bộ thẻ" : "Sửa bộ thẻ"}</h1><form><div class="g2"><label class="f">Tên bộ<input name="ten" required value="${h(d.title)}"></label><label class="f">Khối<select name="grade">${["10", "11", "12"].map(g => `<option ${d.grade === g ? "selected" : ""}>${g}</option>`).join("")}</select></label></div>
<label class="f">Mỗi dòng một thẻ: mặt trước || mặt sau (công thức đặt giữa hai dấu $)<textarea name="text" rows="12" required placeholder="$\\sin^2 x+\\cos^2 x$ || $1$">${h(d.text)}</textarea></label>
<div class="row"><button class="btn pri">Lưu bộ thẻ</button>${id === "moi" ? "" : `<button type="button" class="btn" id="del">Xóa bộ này</button>`}</div></form><h2>Xem trước</h2><div id="pv"></div>`;
    const f = main.querySelector("form"), box = f.elements.text;
    const preview = () => { const cs = cardsOf({ id: d.id, text: box.value }), bad = box.value.split("\n").filter(x => x.trim()).length - cs.length; main.querySelector("#pv").innerHTML = (bad ? `<p class="tag no">${bad} dòng thiếu || nên bị bỏ qua</p>` : "") + cs.map(c => `<div class="card g2"><div>${R(c.f)}</div><div>${R(c.b)}</div></div>`).join(""); };
    box.oninput = preview; preview();
    const store = async list => { await S.set("site", "cards", { decks: list }); toast("Đã lưu."); go("#/gv/the"); };
    on("form", "submit", async (x, e) => {
      e.preventDefault();
      const n = { id: d.id, grade: f.elements.grade.value, title: f.elements.ten.value.trim(), text: box.value };
      if (!n.title || !cardsOf(n).length) return toast("Cần tên bộ và ít nhất một thẻ đúng dạng.");
      await store(all.filter(y => y.id !== d.id).concat(n));
    });
    if (id !== "moi") delBtn("#del", () => store(all.filter(y => y.id !== d.id)));
  }

  return { cards, gvCards, overview, works, xpOf, board, landing, gvSite, path, drill, gvDrills, skillMap };
};
