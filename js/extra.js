// Trang chủ, chặng luyện, bản đồ năng lực
window.Extra = function (A) {
  const { S, T, C, main, h, R, on, toast, go, dt, num, qHtml, paper, bindAns, lessonList, loginBtns, bindLogin, delBtn, ck, qr, pane } = A;
  const lines = s => String(s || "").split("\n").map(x => x.split("|").map(y => y.trim())).filter(x => x[0]);
  const link = u => /^https:\/\//i.test(u || "") ? u : "";
  const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const DEF = { badge: "Toán THPT, lớp 12A10", teacher: "Họ tên giáo viên", about: "Bài học sắp theo chương, có lí thuyết, video và bài tập.", phone: "", zalo: "", facebook: "", address: "Nơi học (sửa trong mục Trang chủ)", schedule: "Ôn chính khóa | T3 18:00-19:30 | T5 18:00-19:30\nPhụ đạo miễn phí | CN 08:00-10:00", docs: "" };
  const site = async () => Object.assign({}, DEF, await S.get("site", "main"));

  // ===== Câu đố mỗi ngày (không cần đăng nhập). Mỗi dòng: [câu hỏi, 4 phương án, số thứ tự đáp án đúng, giải thích] =====
  const QUIZ = {
    "10": [
      [String.raw`Đỉnh của parabol $y=x^2-2x+3$ là`, ["$(1;2)$", "$(-1;6)$", "$(2;3)$", "$(1;4)$"], 0, String.raw`$x=1$ và $y=1-2+3=2$.`],
      [String.raw`Tập hợp $\{1;2;3\}$ có bao nhiêu tập con?`, ["$3$", "$6$", "$8$", "$9$"], 2, String.raw`Có $2^3=8$ tập con.`],
      [String.raw`Bất phương trình $x^2-4<0$ có tập nghiệm là`, ["$(-2;2)$", "$(2;+\\infty)$", "$(-\\infty;-2)$", "$[-2;2]$"], 0, String.raw`$x^2<4\Leftrightarrow -2<x<2$.`],
      [String.raw`Với $A(1;2)$ và $B(4;6)$, độ dài $AB$ bằng`, ["$7$", "$5$", "$25$", "$\\sqrt7$"], 1, String.raw`$AB=\sqrt{3^2+4^2}=5$.`],
      [String.raw`$\sin 30^\circ+\cos 60^\circ$ bằng`, ["$0$", "$\\sqrt3$", "$1$", "$\\dfrac12$"], 2, String.raw`Mỗi số bằng $\dfrac12$.`],
      [String.raw`Từ $4$ chữ số $1,2,3,4$ lập được bao nhiêu số có hai chữ số khác nhau?`, ["$8$", "$12$", "$16$", "$6$"], 1, String.raw`$4\cdot 3=12$.`],
      [String.raw`Tập xác định của $y=\sqrt{x-5}$ là`, ["$(5;+\\infty)$", "$(-\\infty;5]$", "$\\mathbb{R}$", "$[5;+\\infty)$"], 3, String.raw`Cần $x-5\ge 0$.`]
    ],
    "11": [
      [String.raw`Cấp số cộng có $u_1=2$, công sai $d=3$. Tìm $u_5$.`, ["$14$", "$17$", "$11$", "$162$"], 0, String.raw`$u_5=2+4\cdot 3=14$.`],
      [String.raw`Cấp số nhân có $u_1=3$, công bội $q=2$. Tìm $u_4$.`, ["$9$", "$48$", "$24$", "$12$"], 2, String.raw`$u_4=3\cdot 2^3=24$.`],
      [String.raw`$\lim\dfrac{2n+1}{n+3}$ bằng`, ["$0$", "$2$", "$\\dfrac13$", "$+\\infty$"], 1, "Chia cả tử và mẫu cho $n$."],
      [String.raw`Phương trình $\sin x=0$ có nghiệm là`, ["$x=\\dfrac{\\pi}{2}+k\\pi$", "$x=k2\\pi$", "$x=k\\pi$", "$x=\\pi+k2\\pi$"], 2, String.raw`$\sin x=0\Leftrightarrow x=k\pi,\ k\in\mathbb{Z}$.`],
      [String.raw`$\log_2 8+\log_2 4$ bằng`, ["$5$", "$12$", "$6$", "$32$"], 0, String.raw`$3+2=5$.`],
      [String.raw`Đạo hàm của $y=x^3$ là`, ["$x^2$", "$3x^2$", "$3x$", "$\\dfrac{x^4}{4}$"], 1, String.raw`$(x^n)'=nx^{n-1}$.`],
      [String.raw`Nghiệm của $2^x=16$ là`, ["$x=8$", "$x=2$", "$x=14$", "$x=4$"], 3, String.raw`$16=2^4$.`]
    ],
    "12": [
      [String.raw`Hàm số $y=x^3-3x$ đạt cực tiểu tại`, ["$x=1$", "$x=-1$", "$x=0$", "$x=3$"], 0, String.raw`$y'=3x^2-3$ đổi dấu từ âm sang dương tại $x=1$.`],
      [String.raw`$\displaystyle\int 2x\,dx$ bằng`, ["$2+C$", "$x+C$", "$x^2+C$", "$2x^2+C$"], 2, String.raw`$(x^2)'=2x$.`],
      [String.raw`$\displaystyle\int_0^1 3x^2\,dx$ bằng`, ["$3$", "$1$", "$6$", "$\\dfrac13$"], 1, String.raw`$x^3\big|_0^1=1$.`],
      [String.raw`Tiệm cận ngang của $y=\dfrac{2x+1}{x-1}$ là`, ["$x=1$", "$y=-1$", "$y=2$", "$x=2$"], 2, String.raw`Khi $x\to\pm\infty$ thì $y\to 2$.`],
      [String.raw`Trong $Oxyz$, độ dài $\vec a=(1;2;2)$ bằng`, ["$3$", "$5$", "$9$", "$\\sqrt5$"], 0, String.raw`$\sqrt{1+4+4}=3$.`],
      [String.raw`Gieo một con xúc xắc cân đối. Xác suất ra số chẵn là`, ["$\\dfrac13$", "$\\dfrac12$", "$\\dfrac16$", "$\\dfrac23$"], 1, String.raw`Có $3$ mặt chẵn trên $6$ mặt.`],
      [String.raw`Giá trị lớn nhất của $y=-x^2+4x$ trên $\mathbb{R}$ là`, ["$2$", "$0$", "$8$", "$4$"], 3, String.raw`$y=4-(x-2)^2\le 4$.`]
    ]
  };
  const keep = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  const FEATS = [["▶️", "Video bài giảng", "Bài có video thì xem ngay trên web"], ["✅", "Chấm điểm tự động", "Nộp bài là biết điểm và dạng còn yếu"], ["🧩", "Luyện theo dạng", "Xem phương pháp, ví dụ mẫu rồi tự làm"], ["📕", "Sổ tay lỗi sai", "Câu làm sai được gom lại để làm lại"], ["🎮", "Trò chơi và thi đua", "Cú vượt sông, Đấu trường toán, nuôi cú"], ["🧮", "Máy tính cầm tay", "Bấm máy ngay cạnh bài đang làm"]];
  async function landing() {
    const [s, L, D, DK, SM] = await Promise.all([site(), S.list("lessons", [["published", true], ["public", true]]), S.list("drills", [["published", true], ["public", true]]), decks(), samples()]);
    const today = (new Date().getDay() + 6) % 7;
    const week = lines(s.schedule).map(([name, ...slots]) => `<div class="card"><h3>${h(name)}</h3><div class="week">${DAYS.map((d, i) => `<div class="${i === today ? "today" : ""}"><b>${d}</b>${slots.filter(x => x.startsWith(d + " ")).map(x => `<span>${h(x.slice(3)).replace("-", "<br>")}</span>`).join("")}</div>`).join("")}</div></div>`).join("");
    const docs = lines(s.docs).filter(d => link(d[1]));
    const tel = s.phone.replace(/[^\d+]/g, ""), contact = s.teacher !== DEF.teacher || tel || link(s.zalo) || link(s.facebook);
    main.innerHTML = `<section class="hero home"><div><p class="pill">${h(s.badge)}</p><h1>${h(C.tenWeb)}</h1><p>${h(C.moTa)}</p><p class="ask">Em học lớp mấy?</p><div class="gpick">${["10", "11", "12"].map(g => `<button type="button" data-g="${g}">Lớp ${g}</button>`).join("")}</div><div class="login">${loginBtns()}</div></div>
<img src="img/logo.png" alt="Logo ${h(C.tenWeb)}"><div class="floats" aria-hidden="true">${["∫", "π", "√x", "Σ", "Δ", "∞", "x²", "f′"].map(x => `<i>${x}</i>`).join("")}</div></section>
<div id="quiz"></div>
<h2>Tất cả trong một lớp học</h2><div class="feats">${FEATS.map(([i, t, d]) => `<div class="card feat"><span aria-hidden="true">${i}</span><b>${t}</b><small class="mut">${d}</small></div>`).join("")}</div>
<h2>Học ngay, không cần tài khoản</h2><div class="g3 big3" id="big"></div>
<div id="thu"></div>
${week ? `<h2>Lịch học</h2>${week}` : ""}
${docs.length ? `<h2>Tài liệu</h2>${docs.map(([t, u]) => `<a class="card row sp plain" href="${h(u)}" target="_blank" rel="noopener"><b>${h(t)}</b><span class="mut">Mở</span></a>`).join("")}` : ""}
${contact ? `<h2>Liên hệ</h2><div class="card"><h3>${h(s.teacher)}</h3>${s.address !== DEF.address ? `<p>${h(s.address)}</p>` : ""}<div class="row">${tel ? `<a class="btn" href="tel:${tel}">Gọi ${h(s.phone)}</a>` : ""}${link(s.zalo) ? `<a class="btn" href="${h(s.zalo)}" target="_blank" rel="noopener">Nhắn Zalo</a>` : ""}${link(s.facebook) ? `<a class="btn" href="${h(s.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ""}</div></div>` : ""}`;
    bindLogin();
    const $ = q => main.querySelector(q);
    let g = keep.get("gk") || "12";
    if (!QUIZ[g]) g = "12";
    const quiz = () => {
      const list = QUIZ[g], day = iso(), n = Math.floor(new Date(day + "T00:00Z").getTime() / 864e5), [q, opts, ok, why] = list[n % list.length];
      const st = keep.get("dq") || {}, mine = (st.a || {})[g], done = mine && mine.day === day, streak = st.last === day || st.last === iso(1) ? st.streak || 0 : 0;
      $("#quiz").innerHTML = `<div class="card quiz"><div class="row sp"><h2>🎯 Câu đố hôm nay · Toán ${g}</h2>${streak ? `<span class="tag warn">🔥 ${streak} ngày liền</span>` : ""}</div><div class="qq">${R(q)}</div><div class="qo">${opts.map((o, j) => `<button type="button" data-o="${j}" ${done ? "disabled" : ""} class="${done ? (j === ok ? "right" : j === mine.pick ? "wrong" : "") : ""}"><b>${"ABCD"[j]}</b><span>${R(o)}</span></button>`).join("")}</div>${done ? `<div class="sol"><b>${mine.pick === ok ? "Chính xác! 🎉" : "Chưa đúng, mai thử lại nhé."}</b> ${R(why)}</div>` : ""}</div>`;
      on("[data-o]", "click", b => {
        const cur = keep.get("dq") || {}, a = Object.assign({}, cur.a, { [g]: { day, pick: +b.dataset.o } });
        keep.set("dq", { a, last: day, streak: cur.last === day ? cur.streak : cur.last === iso(1) ? (cur.streak || 0) + 1 : 1 }); quiz();
      });
    };
    const show = () => {
      main.querySelectorAll("[data-g]").forEach(b => { b.classList.toggle("on", b.dataset.g === g); b.setAttribute("aria-pressed", b.dataset.g === g); });
      const l = L.filter(x => String(x.grade || "12") === g), d = D.filter(x => String(x.grade || "12") === g);
      const nc = DK.filter(x => String(x.grade || "12") === g).reduce((t, x) => t + cardsOf(x).length, 0), ns = SM.filter(x => String(x.grade || "12") === g).length;
      const count = (n, unit) => n ? `${n} ${unit}` : "Đang cập nhật";
      $("#big").innerHTML = [["#thu", "b1", "🚩", "Luyện tập", count(d.length, "chặng"), "Làm câu nào biết đúng sai câu đó."], ["#/the", "b2", "🃏", "Sổ công thức", count(nc, "thẻ"), "Lật thẻ để nhớ công thức."], ["#/mau", "b3", "💡", "Bài giải mẫu", count(ns, "bài"), "Xem lời giải từng bước."]]
        .map(([u, c, i, t, n, m]) => `<a class="card bigc ${c}" href="${u}"><div class="art">${i}</div><div><h3>${t}</h3><b>${n}</b><p class="mut">${m}</p></div></a>`).join("");
      $("#big").querySelector(".b1").onclick = ev => { ev.preventDefault(); $("#thu").scrollIntoView({ behavior: "smooth" }); };
      $("#thu").innerHTML = `<h2>Bài mở của Toán ${g}</h2>${l.length ? lessonList(l, "#/bai/") : ""}${d.map(x => `<a class="card row sp plain" href="#/chang/${h(x.id)}"><b>${h(x.title)}</b><span class="tag">Chặng luyện</span></a>`).join("")}${l.length || d.length ? "" : `<p class="card mut">Bài của Toán ${g} đang được cập nhật. Em thử câu đố và sổ công thức nhé.</p>`}`;
      quiz();
    };
    on("[data-g]", "click", b => { g = b.dataset.g; keep.set("gk", g); show(); });
    show();
  }

  async function gvSite() {
    const s = await site();
    const F = (n, t) => `<label class="f">${t}<input name="${n}" value="${h(s[n])}"></label>`;
    const A2 = (n, t) => `<label class="f">${t}<textarea name="${n}">${h(s[n])}</textarea></label>`;
    main.innerHTML = `<h1>Sửa trang chủ</h1><form class="card">${F("badge", "Dòng nhỏ trên tiêu đề")}${F("teacher", "Tên giáo viên")}${F("about", "Giới thiệu")}${F("address", "Nơi học")}<div class="g2">${F("phone", "Số điện thoại (để trống nếu không muốn công khai)")}${F("zalo", "Link Zalo (https://zalo.me/…)")}</div>${F("facebook", "Link Facebook")}${A2("schedule", "Lịch học, mỗi dòng: Tên lớp | T3 18:00-19:30 | CN 08:00-10:00")}${A2("docs", "Tài liệu miễn phí, mỗi dòng: Tên tài liệu | https://drive.google.com/…")}<button class="pri">Lưu</button></form>`;
    on("form", "submit", async (f, e) => { e.preventDefault(); const d = {}; Object.keys(DEF).forEach(k => d[k] = f.elements[k].value.trim()); await S.set("site", "main", d); toast("Đã lưu."); });
  }

  // ===== CHẶNG LUYỆN =====
  const drills = async () => (await S.list("drills", A.user() && A.user().teacher ? [] : A.stu() ? [["published", true]] : [["published", true], ["public", true]])).filter(d => (d.questions || []).length).sort((a, b) => (a.order || 0) - (b.order || 0));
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
  // Chú cú trang trí ở phía trống của mỗi ô trên đường chặng, mỗi ô một dáng
  function cuDeco(i) {
    const k = i % 6, nham = k === 4;
    const canh = (x, r, c) => `<ellipse cx="${x}" cy="${c}" rx="10" ry="21" fill="#24574a" transform="rotate(${r} ${x} ${c})"/>`;
    const mat = nham ? `<path d="M37 57q8 7 16 0M67 57q8 7 16 0" fill="none" stroke="#18302a" stroke-width="3.5" stroke-linecap="round"/>` : `<circle cx="47" cy="58" r="6.5" fill="#18302a"/><circle cx="73" cy="58" r="6.5" fill="#18302a"/><circle cx="49" cy="56" r="2" fill="#fff"/><circle cx="75" cy="56" r="2" fill="#fff"/>`;
    const do_ = [
      // đọc sách
      `<path d="M26 86q17-8 34 2 17-10 34-2v24q-17-7-34 2-17-9-34-2z" fill="#fff" stroke="#0b6e9f" stroke-width="3"/><path d="M60 88v24M34 94l18 3M34 102l18 3M86 94l-18 3M86 102l-18 3" stroke="#0b6e9f" stroke-width="2" fill="none"/>`,
      // cử nhân
      `<path d="M60 8 100 24 60 40 20 24z" fill="#14224a"/><path d="M96 26v18" stroke="#f6b91a" stroke-width="3"/><circle cx="96" cy="46" r="4" fill="#f6b91a"/>`,
      // có ý tưởng
      `<circle cx="102" cy="22" r="12" fill="#ffd45c"/><path d="M97 33h10v8H97z" fill="#8fa0bd"/><path d="M102 2v5M83 10l4 4M121 10l-4 4" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>`,
      // đeo kính, cầm bút chì
      `<g fill="none" stroke="#14224a" stroke-width="3.5"><circle cx="45" cy="56" r="17"/><circle cx="75" cy="56" r="17"/></g><g transform="rotate(35 100 86)"><rect x="95" y="62" width="10" height="38" fill="#f6b91a"/><path d="M95 100h10l-5 11z" fill="#f7e7c1"/><rect x="95" y="56" width="10" height="7" fill="#e4572e"/></g>`,
      // ngủ gật
      `<g fill="#6b7fa8" font-family="sans-serif" font-weight="700"><text x="92" y="30" font-size="20">z</text><text x="106" y="16" font-size="14">z</text></g>`,
      // ăn mừng
      `<path d="M60 4 76 36H44z" fill="#e4572e"/><circle cx="60" cy="5" r="5" fill="#ffd45c"/><path d="M12 30l8 6M108 28l-8 7M16 60h-9M104 58h9" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`
    ][k];
    const gio = k === 5 || k === 2;
    return `<u class="cu cu${k}" aria-hidden="true"><svg viewBox="0 0 124 124">${canh(22, gio ? 130 : 18, gio ? 58 : 80)}${canh(98, k === 5 ? -130 : -18, k === 5 ? 58 : 80)}<path d="M30 46 32 18 54 36zM90 46 88 18 66 36z" fill="#2c6a59"/><path d="M46 110v8m-6 0h12M74 110v8m-6 0h12" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="72" rx="38" ry="40" fill="#2c6a59"/><ellipse cx="60" cy="86" rx="24" ry="22" fill="#f7e7c1"/><circle cx="45" cy="56" r="15" fill="#fff"/><circle cx="75" cy="56" r="15" fill="#fff"/>${mat}<path d="M53 69h14l-7 10z" fill="#f6b91a"/>${do_}</svg></u>`;
  }

  async function path() {
    const [all0, P] = await Promise.all([drills(), progress()]);
    const every = all0, road = all0.filter(d => !d.lessonId); // dạng toán của bài học chỉ hiện trong bài
    const D = A.stu() ? road.filter(d => gr(d) === A.khoi()) : road;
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
        const r = ((P.done || {})._run || {})[d.id], part = r && r.n === d.questions.length && r.a.length ? Math.round(r.a.length / r.n * 100) : null;
        return `<li class="${done ? "done" : now ? "now" : ""}${d.advanced ? " adv" : ""} s${i % 4}"><a href="#/chang/${d.id}"><i>${now ? `<em>Học ô này nhé!</em>` : ""}<span>${done ? "★" : i + 1}</span></i><div><b>${h(d.title)}</b><small>${d.questions.length} câu${part !== null ? " · Đã làm " + part + "%" : p === null ? "" : " · đúng " + Math.round(p * 100) + "%"}${boss && !d.published ? " · đang ẩn" : ""}</small>${part === null ? "" : `<span class="part"><span style="width:${part}%"></span></span>`}</div>${cuDeco(i)}</a>${boss ? `<a class="edit" href="#/gv/chang/${d.id}">✎ Sửa</a>` : ""}</li>`;
      };
      const all = G.length, pc = all ? Math.round(count(G) / all * 100) : 0;
      const review = (x, a) => {
        if (a.reduce((n, d) => n + d.questions.length, 0) < 2) return "";
        const id = reviewId(g, t, x);
        return `<li class="rev${P.done[id] ? " done" : ""} s${a.length % 4}"><a href="#/chang/${id}"><i><span>↻</span></i><div><b>Ôn bài</b><small>Trộn câu cả bài</small></div></a></li>`;
      };
      main.innerHTML = `<div class="road${boss ? " boss" : ""}"><header class="rhead"><a class="back" href="${home}" aria-label="Quay lại">←</a><div><h1><img src="img/icon.png" alt="">Luyện Toán BT</h1><p>Toán ${h(g)} · ${count(basic)}/${basic.length} ô${adv.length ? ` · nâng cao ${count(adv)}/${adv.length}` : ""}</p></div><span class="pc">⚡ ${pc}%</span></header>
${A.stu() ? `<p class="gamebar"><span>🔥 ${streak(game(P))} ngày</span><span>${xpOf(P, every)} XP</span></p>` : ""}${A.user() && (boss || A.stu()) ? `<p><a class="btn" href="#/xephang">🏆 Xếp hạng</a></p>` : ""}
${boss ? `<p class="row"><a class="btn pri" href="#/gv/chang/moi">+ Thêm chặng</a><span class="mut">Bấm ô tròn để chơi thử, bấm ✎ Sửa để sửa.</span></p>` : ""}
<div class="tabs">${grades.map(x => `<button data-g="${h(x)}" class="${x === g ? "on" : ""}">Toán ${h(x)}</button>`).join("")}</div>
<div class="topics">${topics.map((x, n) => { const a = G.filter(d => tp(d) === x); return `<button data-t="${n}" class="${x === t ? "on" : ""}"><small>CHỦ ĐỀ ${n + 1}</small><b>${h(x)}</b><u><s style="width:${count(a) / a.length * 100}%"></s></u></button>`; }).join("")}</div>
${boss && t !== undefined ? `<p><button class="mng" data-mt>✎ Sửa / xóa chủ đề “${h(t)}”</button></p>` : ""}
${A.user() ? "" : `<div class="card">Em đang <b>học thử</b>. Muốn học hết các ô? Đã là học sinh của ${h(C.goiLa)} thì <a href="#/">đăng nhập</a>.</div>`}
<details class="how"><summary>Cách chơi và cách tính điểm</summary><p class="mut">Em vào ô nào cũng được. Mới bắt đầu thì đi theo con đường: ô <b style="color:#c62828">đỏ</b> là ô nên học tiếp, ô đạt từ 80% sáng <b style="color:#b98a00">vàng</b>, ô hình thoi là nâng cao.</p>
<p class="mut">Cách tính điểm: mỗi ô tối đa 50 điểm (nâng cao 75). Lần làm đầu tính trọn, làm lại chỉ tính một nửa phần tiến bộ.</p></details>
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
    const total = d.questions.length, ve = d.lessonId ? "#/bai/" + d.lessonId + "/2" : "#/chang";
    // Lượt đang làm dở (lưu trong done._run): mở lại thì làm tiếp. Thầy đổi số câu thì bỏ lượt cũ.
    const saved = A.stu() && !rev ? ((P.done || {})._run || {})[id] : null;
    const run = saved && saved.n === total && Array.isArray(saved.a) && saved.a.every(i => i < total) ? saved : null;
    const answered = new Set(run ? run.a : []), queue = d.questions.map((_, i) => i).filter(i => !answered.has(i)), missed = new Set(run ? run.m : []);
    let solved = answered.size, combo = 0, xp = 0, ans = {}, right = answered.size - missed.size;
    const scored = A.stu() && !rev, old = game(P);
    const had = (old.best || {})[id];
    const known = run && run.f ? undefined : (old.first || {})[id] != null ? old.first[id] : had; // undefined = đang ở lần làm đầu
    const before = run ? run.b : (old.pts || {})[id] != null ? old.pts[id] : had != null ? pointsOf(d, known, had) : known != null ? pointsOf(d, known, known) : 0;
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
      if (!scored) return;
      const more = { _run: Object.assign({}, (P.done || {})._run, { [id]: { a: [...answered], m: [...missed], n: total, f: known == null, b: before } }) };
      if (known == null) more._game = gameWith(right);
      const nb = Object.assign({}, (P.done || {})._nb);
      missed.forEach(i => { const k = "d:" + id + ":" + i; if (nb[k] && nb[k].ok) { nb[k] = Object.assign({}, nb[k], { ok: 0, day: iso() }); more._nb = nb; } });
      P.done = Object.assign({}, P.done, more);
      const done = P.done;
      saving = saving.then(() => S.set("progress", A.user().uid, { done, wrong: P.wrong || {} })).catch(() => toast("Chưa lưu được bài đang làm, em kiểm tra mạng nhé."));
    };
    main.innerHTML = `<div class="duo" tabindex="-1"><header><button class="x" aria-label="Thoát">✕</button><div class="prog"><i></i></div><b class="count"></b></header><div class="stage"></div><footer></footer><a class="calc" data-calc href="https://vinacalapp.pages.dev/" target="_blank" rel="noopener">🧮 Máy tính</a></div>`;
    const box = main.querySelector(".duo"), stage = box.querySelector(".stage"), foot = box.querySelector("footer");
    const top = () => { box.querySelector(".prog i").style.width = solved / total * 100 + "%"; box.querySelector(".count").textContent = Math.min(solved + 1, total) + "/" + total; };
    box.querySelector(".x").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) return go(ve); b.dataset.sure = 1; b.textContent = "Thoát?"; setTimeout(() => { delete b.dataset.sure; b.textContent = "✕"; }, 2500); };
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
      queue.shift(); solved++; answered.add(n); // mỗi câu làm một lần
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
        try { await S.set("progress", A.user().uid, { done: Object.assign({}, P.done, pass || P.done[id] ? { [id]: true } : {}, { _game: G, _run: Object.assign({}, P.done._run, { [id]: null }) }, pass && !rev ? { _wk: Object.assign(weekOf(P.done), { s: [...new Set([...(weekOf(P.done).s || []), id])] }) } : {}), wrong: Object.assign({}, P.wrong, rev ? {} : { [id]: [...missed] }) }); }
        catch (e) { toast("Chưa lưu được kết quả, em kiểm tra mạng nhé."); }
        syncRank().catch(() => {});
      } else if (!rev) xp = pointsOf(d, got, got);
      stage.innerHTML = `<div class="end"><div class="big">${pass ? "🏆" : "💪"}</div><h1>${pass ? "Qua chặng rồi!" : "Hoàn thành!"}</h1>
<div class="stats"><div><small>ĐIỂM XP</small><b>+${xp}</b></div><div><small>ĐÚNG</small><b>${Math.round(got / total * 100)}%</b></div>${A.stu() ? `<div><small>CHUỖI NGÀY</small><b>🔥 ${G.streak}</b></div>` : ""}</div>
${rev ? `<p class="mut">Ôn bài để nhớ lâu, không tính điểm.</p>` : ""}${pass ? "" : `<p>Cần đúng từ 80% số câu để ô sáng vàng.</p>`}${A.stu() ? "" : `<p class="mut">Chơi thử: kết quả không được lưu.</p>`}</div>`;
      foot.className = ""; foot.innerHTML = `<div class="acts"><button class="go">Kết thúc</button>${pass ? "" : `<button class="see">Làm lại</button>`}</div>`;
      foot.querySelector(".go").onclick = () => go(ve);
      if (!pass) foot.querySelector(".see").onclick = () => drill(id);
      beep(true);
      if (pass) confetti();
    }
    if (run && queue.length) toast("Em làm tiếp, còn " + queue.length + " câu.");
    if (queue.length) ask(); else { top(); win(); }
  }
  let moiDang = null;
  const presetDang = p => { moiDang = p; };
  let moDang = null; // bấm ô "video" hay "bài tự luyện" thì nhảy đúng ô đó và quay về đúng chỗ
  const openDang = p => { moDang = p; };
  async function gvDrills(id) {
    if (id) {
      const nw = id === "moi", all = await drills(), d = nw ? Object.assign({ order: 1, published: true, grade: pick.g, topic: pick.t }, moiDang) : await S.get("drills", id);
      moiDang = null;
      const mo = moDang; moDang = null;
      const veGv = mo ? mo.ve : d.ve ? d.ve : d.lessonId ? "#/gv/baihoc/" + d.lessonId : "#/gv/chang";
      main.innerHTML = `<p><a href="${veGv}">${d.lessonId ? "Về bài học" : "Tất cả chặng"}</a></p><h1>${nw ? "Thêm " : "Sửa "}${d.lessonId ? "dạng toán" : "chặng"}</h1><form class="card"><label class="f">${d.lessonId ? "Tên dạng" : "Tên chặng"}<input name="title" required value="${h(d.title)}"></label>${d.lessonId ? `<label class="f">Video của dạng này: dán link YouTube hoặc Google Drive<input name="video" type="url" value="${h(d.video)}" placeholder="https://youtu.be/…"></label>` : ""}<label class="f">Thứ tự<input name="order" type="number" value="${h(d.order)}"></label><label class="f">Khối<select name="grade">${["12", "11", "10"].map(x => `<option ${x === gr(d) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="f">Chủ đề<select name="topicSel"></select><input name="topic" maxlength="80" placeholder="Tên chủ đề mới" style="margin-top:6px"></label><label class="f">Bài<select name="sectionSel"></select><input name="section" maxlength="80" placeholder="Tên bài mới, ví dụ: Khởi động" style="margin-top:6px"></label>${ck("advanced", "Ô nâng cao (hình thoi)", d.advanced)}${ck("published", "Hiện cho học sinh", d.published)}${ck("public", "Cho học thử không cần đăng nhập", d.public)}<p class="mut">Ghi dạng: thêm dòng <code>\\dang{Tên dạng}</code> phía trên một nhóm câu. Các câu bên dưới giữ dạng đó đến khi gặp dòng \\dang mới.</p><label class="f">${d.lessonId ? "Bài tự luyện của dạng này: dán đề TeX (chưa có thì để trống, đăng sau)" : "Câu hỏi (TeX)"}<textarea class="tex" name="tex" ${d.lessonId ? "" : "required"} spellcheck="false">${h(d.tex)}</textarea></label><div class="row"><button class="pri">Lưu</button>${nw ? "" : `<button type="button" class="bad" id="del">Xóa ${d.lessonId ? "dạng" : "chặng"}</button>`}</div></form><div id="pv"></div>`;
      const form = main.querySelector("form"), el = form.elements, NEW = "__new";
      const fill = (field, names, cur) => {
        const s = el[field + "Sel"];
        s.innerHTML = names.map(n => `<option value="${h(n)}">${h(n)}</option>`).join("") + `<option value="${NEW}">+ Thêm mới…</option>`;
        s.value = names.includes(cur) ? cur : names.length ? names[0] : NEW;
        show(field);
      };
      const show = field => { const i = el[field], isNew = el[field + "Sel"].value === NEW; i.hidden = !isNew; i.required = isNew; };
      const val = field => el[field + "Sel"].value === NEW ? el[field].value.trim() : el[field + "Sel"].value;
      const inGrade = () => all.filter(x => gr(x) === el.grade.value && !x.lessonId);
      const fillSec = cur => fill("section", [...new Set(inGrade().filter(x => tp(x) === el.topicSel.value).map(sec))], cur);
      const fillTopic = (t, s) => { fill("topic", [...new Set(inGrade().map(tp))], t); fillSec(s); };
      fillTopic(d.topic, d.section);
      el.grade.onchange = () => fillTopic(val("topic"), val("section"));
      el.topicSel.onchange = () => { show("topic"); fillSec(); };
      el.sectionSel.onchange = () => show("section");
      if (d.lessonId) { el.grade.value = gr(d); el.grade.disabled = true; ["grade", "topicSel", "sectionSel", "advanced", "public"].forEach(k => { el[k].closest("label").hidden = true; }); el.topic.required = el.section.required = false; }
      on("form", "submit", async (f, e) => { e.preventDefault(); toast("Đang đọc đề…"); const p = T.parse(f.tex.value); const fe = await window.TikZ.apply(p); p.warn.push(...fe); $pv(p); if (fe.length) return toast("Còn hình chưa vẽ được."); const trong = !!d.lessonId && !f.tex.value.trim(), link = d.lessonId ? el.video.value.trim() : ""; if (link && !/youtu\.?be|drive\.google\.com\/(file\/d\/|open\?id=)/.test(link)) return toast("Link video phải là YouTube hoặc tệp Google Drive."); if ((!trong && !p.questions.length) || p.warn.some(w => /bỏ qua/.test(w))) return toast("Còn câu chưa đọc được, sửa rồi lưu lại."); if (d.baiMoi) await S.set("lessons", d.lessonId, Object.assign({}, d.baiMoi, { published: f.published.checked })); await S.set("drills", nw ? null : id, { title: f.elements.title.value.trim(), order: +f.order.value || 0, grade: f.grade.value, topic: d.lessonId ? d.topic : val("topic"), section: d.lessonId ? "Dạng toán" : val("section"), ...(d.lessonId ? { lessonId: d.lessonId, video: el.video.value.trim() } : {}), advanced: f.advanced.checked, published: f.published.checked, public: f.public.checked, tex: f.tex.value, questions: p.questions, keys: p.keys }); toast("Đã lưu."); if (!d.lessonId) pick = { g: f.grade.value, t: val("topic") }; go(veGv); });
      if (mo) { const t = el[mo.o]; if (t && mo.o !== "title") { t.scrollIntoView({ block: "center" }); t.focus({ preventScroll: true }); } }
      const $pv = p => main.querySelector("#pv").innerHTML = p.warn.map(w => `<p class="card">${h(w)}</p>`).join("");
      return delBtn("#del", async () => { await S.del("drills", id); go(veGv); });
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
    const cache = {}, ok = users.filter(u => u.status === "approved"), writes = [];
    for (const u of ok) {
      const c = ((cl && cl.list) || []).find(c => c.name === u.lop), was = old.find(r => r.id === u.id), p = prog.find(x => x.id === u.id);
      const row = Object.assign({ name: u.name, lop: u.lop, grade: String((c && c.grade) || (was && was.grade) || ""), xp: xpOf(p, D) }, await scoreOf(E, subs.filter(s => s.uid === u.id), cache));
      // chỉ ghi những dòng có thay đổi: đỡ chậm và đỡ tốn lượt ghi Firebase
      if (!was || Object.keys(row).some(k => was[k] !== row[k])) writes.push([u.id, row]);
    }
    for (let i = 0; i < writes.length; i += 20) await Promise.all(writes.slice(i, i + 20).map(([id, row]) => S.set("rank", id, row)));
    await Promise.all(old.filter(r => !ok.some(u => u.id === r.id)).map(r => S.del("rank", r.id)));
  }
  let tab = "tong", scope = "";
  async function board() {
    const boss = A.user().teacher;
    main.innerHTML = `<h1>Bảng xếp hạng</h1><p class="mut">Đang tính điểm…</p>`;
    const me = boss ? "" : A.user().uid;
    let R = [], mine, groups = [], draw = null;
    const load = async () => {
      R = await S.list("rank"); mine = R.find(r => r.id === me);
      groups = boss ? [...[...new Set(R.map(r => r.lop))].sort().map(l => ["l" + l, l]), ...["12", "11", "10"].map(g => ["k" + g, "Toán " + g]), ["", "Tất cả"]] : mine ? [["l" + mine.lop, "Lớp em"], ["k" + mine.grade, "Khối " + mine.grade]] : [];
    };
    // Hiện ngay bảng đã lưu, tính lại điểm ở phía sau rồi cập nhật
    const here = () => (location.hash || "").startsWith("#/xephang");
    const refresh = async () => {
      try { await (boss ? syncAll() : syncRank()); await load(); if (here() && draw && groups.length) draw(); }
      catch (e) {
        if (!here()) return;
        if (draw && R.length && groups.length) return toast("Chưa cập nhật được điểm mới, đang hiện bảng lưu lần trước.");
        main.innerHTML = `<h1>Bảng xếp hạng</h1><p class="card">${boss ? "Chưa đọc được bảng xếp hạng. Thầy/cô hãy dán luật mới (firestore.rules) vào Firebase rồi bấm Publish." : "Bảng xếp hạng chưa sẵn sàng, em quay lại sau nhé."}</p>`;
      }
    };
    try { await load(); } catch (e) {}
    const cached = R.length > 0 && groups.length > 0;
    const T2 = [["tong", "Tổng", total], ["xp", "Chặng luyện", r => r.xp], ["de", "Phòng thi", r => r.de], ["bt", "Bài tập", r => r.bt]];
    draw = () => {
      if (!groups.some(x => x[0] === scope)) scope = groups[0][0];
      const val = T2.find(x => x[0] === tab)[2];
      const L = R.filter(r => !scope || (scope[0] === "k" ? r.grade === scope.slice(1) : r.lop === scope.slice(1))).sort((a, b) => val(b) - val(a) || a.name.localeCompare(b.name, "vi"));
      const place = r => L.findIndex(x => val(x) === val(r)) + 1; // bằng điểm thì đồng hạng
      main.innerHTML = `<div class="board"><h1>🏆 Bảng xếp hạng</h1>
<div class="row">${T2.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? "pri" : ""}">${t}</button>`).join("")}</div>
<label class="f" style="margin-top:10px">Xem theo<select id="scope">${groups.map(([v, t]) => `<option value="${h(v)}" ${v === scope ? "selected" : ""}>${h(t)}</option>`).join("")}</select></label>
${L.length >= 3 && val(L[2]) > 0 ? `<div class="podium">${[1, 0, 2].map(i => `<div class="p${i + 1}"><span>${["🥇", "🥈", "🥉"][i]}</span><b>${h(L[i].name)}</b><small>${tab === "de" || tab === "bt" ? num(val(L[i])) : val(L[i])} điểm</small><i>${i + 1}</i></div>`).join("")}</div>` : ""}
<ol class="ranks">${L.map(r => { const n = place(r), v = val(r); return `<li class="${r.id === me ? "me" : ""}"><span class="pos">${v > 0 && n <= 3 ? ["🥇", "🥈", "🥉"][n - 1] : n}</span><div><b>${h(r.name)}${r.id === me ? " (em)" : ""}</b><small>${h(r.lop)}</small></div><strong>${tab === "de" || tab === "bt" ? num(v) : v}</strong></li>`; }).join("") || `<li><div>Chưa có ai trong bảng.</div></li>`}</ol>
<p class="mut">Tổng = XP chặng luyện + 10 × điểm bài tập; đề thi xếp ở tab riêng. Mỗi chặng tối đa 50 XP (nâng cao 75), làm lại chỉ tính một nửa phần tiến bộ. Đề và bài tập chỉ được tính sau khi ${h(C.goiLa.toLowerCase())} công bố đáp án.</p></div>`;
      on("[data-tab]", "click", b => { tab = b.dataset.tab; draw(); });
      on("#scope", "change", s => { scope = s.value; draw(); });
    };
    if (cached) { draw(); refresh(); return; }
    await refresh();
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
  async function mine(khoiXem) {
    const uid = A.user().uid;
    const [L, E, subs, P, D] = await Promise.all([S.list("lessons", [["published", true]]), S.list("exams", [["published", true]]), S.list("submissions", [["uid", uid]]), progress(), drills()]);
    const k = String(khoiXem || A.khoi()), now = Date.now();
    const works = E.map(e => {
      const l = L.find(x => x.id === e.lessonId), g = String(e.grade || (l && l.grade) || ""), s = subs.find(x => x.examId === e.id);
      const state = s && s.status === "done" ? "done" : e.closeAt && now > e.closeAt ? "late" : s ? "doing" : "new";
      return { e, s, g, state, lesson: l ? l.title : "", lchap: l ? l.chapter : "", kind: e.kind || (e.lessonId ? "bt" : "de") };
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
  // Bài tập của học sinh chia theo chương, chỉ hiện chương đã có bài. Mở sẵn chương đầu tiên còn bài chưa làm xong.
  function chapters(a) {
    const C = window.CHUONG, g = String(A.khoi()), at = w => C.find(g, w.e.chapter, w.lchap), todo = w => w.state === "new" || w.state === "doing";
    const groups = C.of(g).concat({ id: "", label: "Bài tập khác" }).map(c => ({ c, list: a.filter(w => at(w) === c.id) })).filter(x => x.list.length);
    const first = groups.find(x => x.list.some(todo)) || groups[0];
    return groups.map(x => `<details class="ch" ${x === first ? `open data-first="1"` : ""}><summary><b>${h(x.c.label)}</b><span class="tag ${x.list.every(w => w.state === "done") ? "ok" : ""}">${x.list.filter(w => w.state === "done").length}/${x.list.length} đã nộp</span></summary><div class="works">${x.list.map(workCard).join("")}</div></details>`).join("");
  }
  const DOT = { gk1: "giữa kì 1", ck1: "cuối kì 1", gk2: "giữa kì 2", ck2: "cuối kì 2" };
  const banner = (tua, mo, logo) => `<div class="phong">${logo ? OWL : ""}<div><h1>${tua}</h1><p>${mo}</p></div></div>`;
  const nutDang = (dot, g) => A.user().teacher ? `<button type="button" data-dang-de="${dot}" data-g="${g || ""}">+ Đăng đề (LaTeX)</button>` : "";
  const ganDang = () => main.querySelectorAll("[data-dang-de]").forEach(b => b.onclick = () => A.dangDe(b.dataset.dangDe, b.dataset.g));
  async function thiThu(dot, khoiXem) {
    const ten = DOT[dot];
    if (!["10", "11", "12"].includes(khoiXem)) {
      const [L, E] = await Promise.all([S.list("lessons", [["published", true]]), S.list("exams", [["published", true]])]);
      const so = g => E.filter(e => e.dot === dot && String(e.grade || (L.find(l => l.id === e.lessonId) || {}).grade || "") === g).length;
      main.innerHTML = `<p><a href="#/thi">← Phòng thi</a></p>${banner("Thi thử " + ten, "Em học lớp nào thì chọn lớp đó. Nộp bài là có điểm; lời giải xem khi thầy công bố.")}<h2>Chọn khối</h2><div class="khoi3">${["12", "11", "10"].map(g => `<a class="card dot plain" href="#/thi/${dot}/${g}"><b>Lớp ${g}</b><span class="mut">${so(g) ? so(g) + " đề " + ten : "Chưa có đề " + ten}</span></a>`).join("")}</div>${A.user().teacher ? `<p class="row">${["12", "11", "10"].map(g => nutDang(dot, g).replace("Đăng đề (LaTeX)", "Đăng đề lớp " + g)).join("")}</p>` : ""}`;
      return ganDang();
    }
    const { works: W } = await mine(khoiXem), a = W.filter(w => w.kind === "de" && w.e.dot === dot);
    main.innerHTML = `<p><a href="#/thi/${dot}">← Chọn khối</a></p>${banner("Thi thử " + ten + " · Lớp " + khoiXem, a.length ? a.length + " đề. Chọn một đề để làm." : "Thầy chưa đăng đề cho đợt này, em quay lại sau nhé.")}<div class="works">${a.map(workCard).join("")}</div><p>${nutDang(dot, khoiXem)}</p>`;
    ganDang();
  }
  async function works(kind, dot, khoiXem) {
    const de = kind !== "bt";
    if (de && DOT[dot]) return thiThu(dot, khoiXem);
    const ki = new Date().getMonth() < 7 ? 2 : 1; // tháng 1–7 là học kì 2
    const dau = de ? `${banner("Phòng thi", "Bài kiểm tra thầy giao cho lớp em nằm ở đây.", true)}<div class="g2">${["gk", "ck"].map(x => `<div class="card dot"><h3>Thi thử ${DOT[x + ki]}</h3><p>Đề ${DOT[x + ki]} thầy đăng cho từng khối. Nộp bài là có điểm, lời giải xem khi thầy công bố.</p><div class="row"><a class="btn pri" href="#/thi/${x + ki}">Vào thi thử</a>${nutDang(x + ki)}</div></div>`).join("")}</div>` : "";
    if (de && A.user().teacher) { main.innerHTML = `<p><a href="#/gv/de">← Về trang soạn đề</a></p>${dau}<p class="card mut">Thầy đang xem như học sinh. Bên dưới, học sinh sẽ thấy các bài thầy giao cho khối của em.</p>`; return ganDang(); }
    const { works: W } = await mine(), a = W.filter(w => w.kind === kind), done = a.filter(w => w.state === "done").length;
    const what = kind === "bt" ? "bài tập" : "đề thi";
    const msg = !a.length ? `Chưa có ${what} nào, em quay lại sau nhé.` : done === a.length ? "Tuyệt vời, em đã làm hết rồi!" : done ? `Cố lên, còn ${a.length - done} ${what} nữa thôi!` : `Em chưa làm ${what} nào. Bắt đầu thôi!`;
    main.innerHTML = `${de ? dau + `<h2 class="sec">Bài thầy giao · Toán ${h(A.khoi())}</h2>` : `<h1>Bài tập Toán ${h(A.khoi())}</h1>`}
<div class="card hero2">${OWL}<div><b>${msg}</b>${meter(done, a.length)}<span class="mut">Đã nộp ${done}/${a.length}</span></div></div>
<div class="g2"><label class="f">Tìm bài<input id="q" type="search" placeholder="Gõ tên bài"></label><label class="f">Trạng thái<select id="st"><option value="">Tất cả</option>${Object.entries(STATE).map(([v, t]) => `<option value="${v}">${t[0]}</option>`).join("")}</select></label></div>
${kind === "bt" ? chapters(a) : `<div class="works">${a.map(workCard).join("")}</div>`}<p class="mut" id="none" hidden>Không có bài nào khớp.</p>`;
    const filter = () => {
      const q = main.querySelector("#q").value.trim().toLowerCase(), st = main.querySelector("#st").value; let n = 0;
      main.querySelectorAll(".work").forEach(c => { c.hidden = !(c.dataset.name.includes(q) && (!st || c.dataset.state === st)); if (!c.hidden) n++; });
      main.querySelector("#none").hidden = !a.length || n > 0;
      main.querySelectorAll("details.ch").forEach(d => { const any = !!d.querySelector(".work:not([hidden])"); d.hidden = !any; d.open = q || st ? any : !!d.dataset.first; });
    };
    main.querySelector("#q").oninput = filter; main.querySelector("#st").onchange = filter;
  }
  const ring = (done, all, title, href) => `<a class="card ringbox plain" href="${href}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32"/>${done ? `<circle class="val" cx="40" cy="40" r="32" stroke-dasharray="${done / all * 201} 201"/>` : ""}<text x="40" y="46">${done}/${all}</text></svg><b>${title}</b></a>`;
  async function overview(lessonsHtml) {
    const [{ works: W, P, D }, me, DK, SM] = await Promise.all([mine(), S.get("users", A.user().uid), decks(), samples()]), G = game(P), run = streak(G);
    const k = String(A.khoi()), done = P.done || {};
        const passed = D.filter(d => done[d.id]).length, bt = W.filter(w => w.kind === "bt"), de = W.filter(w => w.kind === "de");
    const count = a => a.filter(w => w.state === "done").length;
    const cs = DK.filter(d => d.grade === k).flatMap(cardsOf), known = done._cards || {}, nc = cs.filter(c => known[c.k]).length;
    const sm = SM.filter(x => x.grade === k), ns = sm.filter(x => (done._read || {})[x.id]).length, cert = Object.values(done._cert || {}).filter(c => c.g === k).length;
    const todo = W.filter(w => w.state === "new" || w.state === "doing").slice(0, 3), late = W.filter(w => w.state === "late").length;
    const badges = [["🌱", "Bước đầu", "Qua 1 chặng", passed >= 1], ["📝", "Chăm nộp bài", "Nộp 1 bài tập", count(bt) >= 1], ["🔥", "Giữ lửa", "Học 3 ngày liền", run >= 3], ["🚀", "Bền bỉ", "Học 7 ngày liền", run >= 7], ["⭐", "Điểm 10", "Đạt 10 điểm một bài", W.some(w => w.score === 10)], ["🏔️", "Chinh phục", "Qua 10 chặng", passed >= 10]];
    const chip = (label, n, all, href) => { const p = all ? Math.round(n / all * 100) : 0; return `<a class="chip ${all && n === all ? "full" : ""}" href="${href}"><b>${all}</b> ${label} <em>${all && n === all ? "✓ " : ""}${p}%</em></a>`; };
    main.innerHTML = `<div class="welcome">${OWL}<div><small>Toán ${h(k)}${A.prof().lop ? " · Lớp " + h(A.prof().lop) : ""}</small><h1>Chào ${h(A.prof().name)}!</h1><p>Mỗi ngày tiến một chút là đủ.</p><a class="btn sun" href="#/chang">▶ Học tiếp</a></div><a class="xp" href="#/xephang"><b>${xpOf(P, D)}</b><span>XP · Xếp hạng</span></a></div>
${pet(P, D)}
<h2 class="sec">Việc cần làm</h2>${todo.length ? `<div class="works">${todo.map(workCard).join("")}</div>` : `<p class="card">🎉 Em không còn bài nào đang chờ.</p>`}${late ? `<p class="mut">⚠️ Có ${late} bài đã hết hạn.</p>` : ""}
<div class="streak"><span>🔥</span><div><b>${run ? `Chuỗi ${run} ngày liên tiếp` : "Làm một chặng để bắt đầu chuỗi ngày của em"}</b><small>${run ? "Giữ lửa nhé, hôm nay học thêm một chặng." : "Chăm làm bài mỗi ngày để chuỗi dài thêm."}</small></div></div>
<div class="today"><a class="card plain" href="#/vuotsong"><small>🎮 Trò chơi</small><b>Cú vượt sông</b><span class="mut">Đúng thì nhảy, sai mất tim</span></a><a class="card plain" href="#/dautruong"><small>🏁 Thi đua</small><b>Đấu trường toán</b><span class="mut">Đúng và nhanh là ăn điểm</span></a><a class="card plain" href="#/lotrinh"><small>🗺️ Lộ trình của em</small><b>Từng chương, từng bước</b><span class="mut">Xem mình đang ở đâu và làm gì tiếp</span></a><a class="card plain" href="#/onlai"><small>📕 Sổ tay lỗi sai</small><b>Sửa câu đã sai</b><span class="mut">Luyện lại đến khi nắm chắc</span></a><a class="card plain" href="#/nhiemvu"><small>🎯 Nhiệm vụ tuần</small><b>${(weekOf(done).s || []).length}/3 chặng · ${weekOf(done).c || 0}/15 thẻ</b><span class="mut">Bấm để xem và thi đua lớp</span></a></div>
<div class="rings four">${ring(passed, D.length, "Chặng luyện", "#/chang")}${ring(count(bt), bt.length, "Bài tập", "#/bt")}${ring(count(de), de.length, "Phòng thi", "#/thi")}${ring(nc, cs.length, "Thẻ công thức", "#/the")}</div>
${planView((me || {}).lotrinh, W, D, P)}
<h2 class="sec">Tự luyện thêm</h2><div class="card chips">${chip("chặng", passed, D.length, "#/chang")}${chip("thẻ công thức", nc, cs.length, "#/the")}${chip("bài giải mẫu", ns, sm.length, "#/mau")}<a class="chip" href="#/luyenthi">🎲 Thi thử</a><a class="chip" href="#/luyenthi">🏅 ${cert} chứng nhận</a></div>
<h2 class="sec">Huy hiệu <span class="mut">${badges.filter(b => b[3]).length}/${badges.length}</span></h2><div class="badges">${badges.map(([i, t, d, ok]) => `<div class="card badge ${ok ? "on" : ""}"><span>${i}</span><b>${t}</b><small class="mut">${d}</small></div>`).join("")}</div>
<h2 class="sec">Khóa học Toán ${h(k)}</h2>${lessonsHtml}`;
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
  DECKS.push({ id: "hamso10", grade: "10", title: "Hàm số và hàm số bậc hai", text: String.raw`Tập xác định của $y=\dfrac{1}{f(x)}$ || $f(x)\ne 0$
Tập xác định của $y=\sqrt{f(x)}$ || $f(x)\ge 0$
Hàm số đồng biến trên $(a;b)$ khi || $x_1<x_2\Rightarrow f(x_1)<f(x_2)$
Hàm số nghịch biến trên $(a;b)$ khi || $x_1<x_2\Rightarrow f(x_1)>f(x_2)$
Hoành độ đỉnh của parabol $y=ax^2+bx+c$ || $x_I=-\dfrac{b}{2a}$
Tung độ đỉnh của parabol || $y_I=-\dfrac{\Delta}{4a}$ với $\Delta=b^2-4ac$
Trục đối xứng của parabol || Đường thẳng $x=-\dfrac{b}{2a}$
Parabol quay bề lõm lên trên khi || $a>0$
Giao điểm của parabol với trục tung || $(0;c)$` });
  const decks = async () => { const d = await S.get("site", "cards"); return (d && d.decks) || DECKS; };
  const cardsOf = d => String(d.text || "").split("\n").map(line => { const i = line.indexOf("||"); if (i < 0) return null; const f = line.slice(0, i).trim(), b = line.slice(i + 2).trim(); if (!f || !b) return null; let n = 0; for (const ch of f) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return { f, b, k: d.id + "_" + n.toString(36) }; }).filter(Boolean);
  async function cards(id) {
    const [all, P] = await Promise.all([decks(), progress()]), known = Object.assign({}, (P.done || {})._cards), srs = Object.assign({}, (P.done || {})._srs), wk = weekOf(P.done);
    const k = A.user() && !A.user().teacher ? String(A.khoi()) : "";
    const count = d => cardsOf(d).filter(c => known[c.k]).length;
    const deck = id && all.find(d => d.id === id);
    if (!deck) {
      const list = all.filter(d => (!k || d.grade === k) && cardsOf(d).length), other = all.filter(d => k && d.grade !== k && cardsOf(d).length);
      const tile = d => { const n = cardsOf(d).length, m = count(d); return `<a class="card plain deck" href="#/the/${h(d.id)}"><small>Toán ${h(d.grade)}</small><h3>${h(d.title)}</h3>${meter(m, n)}<span class="mut">Đã thuộc ${m}/${n} thẻ</span>${A.stu() && m ? `<br><span class="tag warn">${cardsOf(d).filter(c => isDue(c, known, srs)).length} thẻ cần ôn hôm nay</span>` : ""}</a>`; };
      main.innerHTML = `<h1>Thẻ công thức</h1><div class="card hero2">${OWL}<div><b>Mỗi ngày lật vài thẻ, công thức tự nhớ.</b><p class="mut">Nhìn mặt trước, tự nhớ lại, rồi lật thẻ để kiểm tra.${A.stu() ? "" : " Đăng nhập để web nhớ thẻ em đã thuộc."}</p></div></div>
<div class="works">${list.map(tile).join("") || `<p class="mut">Lớp em chưa có bộ thẻ nào.</p>`}</div>${other.length ? `<h2>Ôn lại lớp khác</h2><div class="works">${other.map(tile).join("")}</div>` : ""}`;
      return;
    }
    const cs = cardsOf(deck);
    let q = cs.filter(c => isDue(c, known, srs)); if (!q.length) q = cs.slice();
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    let saving = Promise.resolve();
    const save = () => { if (!A.stu()) return; const done = Object.assign({}, P.done, { _cards: Object.assign({}, known), _srs: Object.assign({}, srs), _wk: Object.assign({}, wk) }); P.done = done; saving = saving.then(() => S.set("progress", A.user().uid, { done, wrong: P.wrong || {} })).catch(() => toast("Chưa lưu được tiến độ thẻ.")); };
    const show = () => {
      const m = cs.filter(c => known[c.k]).length, c = q[0];
      const top = `<p><a href="#/the">← Các bộ thẻ</a></p><h1>${h(deck.title)}</h1>${meter(m, cs.length)}<p class="mut">Đã thuộc ${m}/${cs.length} thẻ</p>`;
      if (!c) {
        main.innerHTML = `${top}<div class="card hero2">${OWL}<div><b>🎉 Em đã thuộc hết bộ này!</b><p><button class="btn pri" id="again">Ôn lại từ đầu</button> <a class="btn" href="#/the">Chọn bộ khác</a></p></div></div>`;
        on("#again", "click", () => { q = cs.slice(); cs.forEach(x => known[x.k] = false); save(); show(); });
        return;
      }
      main.innerHTML = `${top}<button type="button" class="flash" id="flash" aria-live="polite"><span class="front">${R(c.f)}</span><span class="ans" hidden>${R(c.b)}</span><small>Bấm để lật thẻ</small></button>
<div class="row rate" hidden><button class="btn" id="no">🔁 Chưa thuộc</button><button class="btn pri" id="yes">✅ Đã thuộc</button></div>`;
      on("#flash", "click", () => { const f = main.querySelector("#flash"), ans = f.querySelector(".ans"); ans.hidden = !ans.hidden; f.classList.toggle("flipped", !ans.hidden); main.querySelector(".rate").hidden = false; });
      on("#no", "click", () => { rate(srs, c.k, false); wk.c = (wk.c || 0) + 1; known[c.k] = false; q.push(q.shift()); save(); show(); });
      on("#yes", "click", () => { rate(srs, c.k, true); wk.c = (wk.c || 0) + 1; known[c.k] = true; q.shift(); save(); show(); if (!q.length) confetti(); });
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

  // ===== LỘ TRÌNH RIÊNG =====
  // Giáo viên ghi vào users/{uid}.lotrinh (chỉ giáo viên sửa được, em đó đọc được)
  function planBox(uid, u, stages, rows, P) {
    const plan = u.lotrinh || {}, has = new Set(plan.ids || []), done = (P && P.done) || {}, G = done._game || {};
    const weak = d => { const first = (G.first || {})[d.id] != null ? G.first[d.id] : (G.best || {})[d.id], played = first != null || !!((P && P.wrong) || {})[d.id]; return played && (!done[d.id] || (first != null && first / d.questions.length < 0.7)); };
    const item = (key, title, sub, tag) => `<label class="pick"><input type="checkbox" value="${h(key)}" ${has.has(key) ? "checked" : ""}${tag === "yếu" ? " data-weak" : ""}><span><b>${h(title)}</b><small class="mut">${h(sub)}</small></span>${tag === "yếu" ? `<span class="tag no">Còn yếu</span>` : tag === "xong" ? `<span class="tag ok">Đã xong</span>` : ""}</label>`;
    const s = stages.filter(d => d.published), b = rows.filter(r => r.k === "bt" && r.e.published);
    const certs = Object.values(done._cert || {}), mock = done._mock || [];
    return `${certs.length || mock.length ? `<div class="card">${certs.length ? `<p><b>🏅 Chứng nhận:</b> ${certs.map(c => `${h(c.t)} (${num(c.score)})`).join(", ")}</p>` : ""}${mock.length ? `<p><b>Thi thử gần đây:</b> ${mock.map(x => num(x.score)).join(" · ")} điểm</p>` : ""}</div>` : ""}<form class="card" id="lt"><h3>Lộ trình riêng <span class="mut">${has.size ? "đang giao " + has.size + " mục" : "chưa giao"}</span></h3><p class="mut">Chọn phần em cần luyện thêm. Em thấy lộ trình ngay ở trang Khóa học.</p>
<label class="f">Lời nhắn cho em<input name="note" maxlength="200" value="${h(plan.note || "")}" placeholder="Ví dụ: Em ôn lại nguyên hàm trước thứ Sáu nhé"></label>
<div class="picks">${s.map(d => item("d:" + d.id, d.title, "Chặng · " + tp(d), weak(d) ? "yếu" : done[d.id] ? "xong" : "")).join("")}${b.map(r => item("e:" + r.e.id, r.e.title, "Bài tập", r.s && r.s.status === "done" ? "xong" : "")).join("") || ""}</div>
<div class="row"><button class="btn pri">Lưu lộ trình</button><button type="button" class="btn" id="weak">Chọn các chặng còn yếu</button><button type="button" class="btn" id="none">Bỏ chọn hết</button></div></form>`;
  }
  function bindPlan(uid, again) {
    const f = main.querySelector("#lt"), boxes = () => [...f.querySelectorAll("input[type=checkbox]")];
    main.querySelector("#weak").onclick = () => { const w = boxes().filter(x => x.hasAttribute("data-weak")); if (!w.length) return toast("Em chưa có chặng nào còn yếu."); w.forEach(x => x.checked = true); toast("Đã chọn, thầy bấm Lưu lộ trình."); };
    main.querySelector("#none").onclick = () => boxes().forEach(x => x.checked = false);
    on("#lt", "submit", async (x, e) => { e.preventDefault(); await S.set("users", uid, { lotrinh: { note: f.elements.note.value.trim(), ids: boxes().filter(c => c.checked).map(c => c.value), at: Date.now() } }); toast("Đã lưu lộ trình."); again(); });
  }
  function planView(plan, W, D, P) {
    const items = ((plan && plan.ids) || []).map(key => {
      const id = key.slice(2);
      if (key[0] === "d") { const d = D.find(x => x.id === id); return d && { title: d.title, sub: "Chặng luyện", href: "#/chang/" + id, ok: !!P.done[id] }; }
      const w = W.find(x => x.e.id === id); return w && { title: w.e.title, sub: "Bài tập", href: "#/lam/" + id, ok: w.state === "done" };
    }).filter(Boolean);
    if (!items.length) return "";
    const n = items.filter(i => i.ok).length, next = items.find(i => !i.ok);
    return `<h2>🧭 Lộ trình của em <span class="mut">${n}/${items.length}</span></h2><div class="card">${plan.note ? `<p><b>Thầy nhắn:</b> ${h(plan.note)}</p>` : ""}${meter(n, items.length)}<ol class="plan">${items.map(i => `<li class="${i.ok ? "ok" : i === next ? "next" : ""}"><a href="${i.href}"><b>${h(i.title)}</b><small class="mut">${i.sub}${i.ok ? " · đã xong" : i === next ? " · làm tiếp theo" : ""}</small></a></li>`).join("")}</ol>${next ? "" : `<p>🎉 Em đã hoàn thành lộ trình!</p>`}</div>`;
  }

  // ===== BÀI GIẢI MẪU =====
  // Lưu ở site/samples. Đề bài, rồi mỗi bước giải cách nhau bằng một dòng ---
  const SAMPLES = [
    { id: "mau1", grade: "12", title: "Nguyên hàm của đa thức", text: String.raw`Tính $\int (3x^2+2x-1)\,dx$.
---
Tách thành từng nguyên hàm: $3\int x^2\,dx+2\int x\,dx-\int 1\,dx$.
---
Dùng công thức $\int x^{\alpha}\,dx=\dfrac{x^{\alpha+1}}{\alpha+1}+C$ cho từng phần: $3\cdot\dfrac{x^3}{3}+2\cdot\dfrac{x^2}{2}-x$.
---
Kết quả: $x^3+x^2-x+C$.` },
    { id: "mau2", grade: "12", title: "Tìm nguyên hàm thỏa điều kiện", text: String.raw`Tìm nguyên hàm $F(x)$ của $f(x)=e^x+\cos x$, biết $F(0)=3$.
---
Họ nguyên hàm: $F(x)=e^x+\sin x+C$.
---
Thay $x=0$: $F(0)=1+0+C=3$ nên $C=2$.
---
Vậy $F(x)=e^x+\sin x+2$.` }
  ];
  SAMPLES.push(
    { id: "mau10a", grade: "10", title: "Tìm tập xác định của hàm số", text: String.raw`Tìm tập xác định của hàm số $y=\dfrac{\sqrt{x-1}}{x-3}$.
---
Biểu thức dưới căn phải không âm: $x-1\ge 0$, tức là $x\ge 1$.
---
Mẫu số phải khác 0: $x-3\ne 0$, tức là $x\ne 3$.
---
Kết hợp hai điều kiện: $D=[1;+\infty)\setminus\{3\}$.` },
    { id: "mau10b", grade: "10", title: "Đỉnh và trục đối xứng của parabol", text: String.raw`Tìm đỉnh và trục đối xứng của parabol $y=x^2-4x+3$.
---
Ở đây $a=1$, $b=-4$, $c=3$.
---
Hoành độ đỉnh: $x_I=-\dfrac{b}{2a}=2$.
---
Tung độ đỉnh: $y_I=2^2-4\cdot 2+3=-1$.
---
Vậy đỉnh $I(2;-1)$, trục đối xứng là đường thẳng $x=2$.` });
  const samples = async () => { const d = await S.get("site", "samples"); return (d && d.list) || SAMPLES; };
  const stepsOf = x => String(x.text || "").split(/^\s*---\s*$/m).map(t => t.trim()).filter(Boolean);
  const saveDone = async patch => { if (!A.stu()) return; const P = await progress(); await S.set("progress", A.user().uid, { done: Object.assign({}, P.done, patch), wrong: P.wrong || {} }); };
  const myGrade = () => A.user() && !A.user().teacher ? String(A.khoi()) : "";

  async function sample(id) {
    const [all, P] = await Promise.all([samples(), progress()]), read = Object.assign({}, (P.done || {})._read), k = myGrade();
    const x = id && all.find(s => s.id === id);
    if (!x) {
      const list = all.filter(s => !k || s.grade === k), other = all.filter(s => k && s.grade !== k), n = list.filter(s => read[s.id]).length;
      const tile = s => `<a class="card plain deck" href="#/mau/${h(s.id)}"><small>Toán ${h(s.grade)}</small><h3>${h(s.title)}</h3><span class="tag ${read[s.id] ? "ok" : ""}">${read[s.id] ? "Đã đọc" : "Chưa đọc"}</span></a>`;
      main.innerHTML = `<h1>Bài giải mẫu</h1><div class="card hero2">${OWL}<div><b>Tự nghĩ trước, rồi mở từng bước để so.</b>${meter(n, list.length)}<span class="mut">Đã đọc ${n}/${list.length}</span></div></div><div class="works">${list.map(tile).join("") || `<p class="mut">Lớp em chưa có bài mẫu nào.</p>`}</div>${other.length ? `<h2>Bài mẫu lớp khác</h2><div class="works">${other.map(tile).join("")}</div>` : ""}`;
      return;
    }
    const [q, ...steps] = stepsOf(x);
    main.innerHTML = `<p><a href="#/mau">← Các bài mẫu</a></p><h1>${h(x.title)}</h1><div class="card"><b>Đề bài.</b> ${R(q)}</div>${steps.map((s, i) => `<div class="card step" hidden><b>Bước ${i + 1}.</b> ${R(s)}</div>`).join("")}<p><button class="btn pri" id="nx">Xem bước 1</button></p>`;
    const boxes = [...main.querySelectorAll(".step")], btn = main.querySelector("#nx"); let at = 0;
    const finish = async () => { btn.outerHTML = `<span class="tag ok">Em đã đọc hết bài này</span>`; try { await saveDone({ _read: Object.assign(read, { [x.id]: true }) }); } catch (e) { toast("Chưa lưu được."); } };
    if (!boxes.length) return finish();
    btn.onclick = () => { boxes[at++].hidden = false; if (at === boxes.length) finish(); else btn.textContent = "Xem bước " + (at + 1); };
  }
  async function gvSample(id) {
    const all = await samples();
    const x = id === "moi" ? { id: "mau" + Date.now().toString(36), grade: "12", title: "", text: "" } : all.find(s => s.id === id);
    if (!x) {
      main.innerHTML = `<div class="row sp"><h1>Bài giải mẫu</h1><a class="btn pri" href="#/gv/mau/moi">+ Thêm bài mẫu</a></div>${all.map(s => `<div class="card row sp"><div><b>${h(s.title)}</b><br><span class="mut">Toán ${h(s.grade)} · ${Math.max(0, stepsOf(s).length - 1)} bước</span></div><a class="btn" href="#/gv/mau/${h(s.id)}">Sửa</a></div>`).join("")}`;
      return;
    }
    main.innerHTML = `<p><a href="#/gv/mau">← Các bài mẫu</a></p><h1>${id === "moi" ? "Thêm bài mẫu" : "Sửa bài mẫu"}</h1><form><div class="g2"><label class="f">Tên bài<input name="ten" required value="${h(x.title)}"></label><label class="f">Khối<select name="grade">${["10", "11", "12"].map(g => `<option ${x.grade === g ? "selected" : ""}>${g}</option>`).join("")}</select></label></div>
<label class="f">Đề bài, sau đó mỗi bước giải cách nhau bằng một dòng chỉ có ---<textarea name="text" rows="12" required>${h(x.text)}</textarea></label><div class="row"><button class="btn pri">Lưu bài mẫu</button>${id === "moi" ? "" : `<button type="button" class="btn" id="del">Xóa bài này</button>`}</div></form><h2>Xem trước</h2><div id="pv"></div>`;
    const f = main.querySelector("form"), box = f.elements.text;
    const preview = () => main.querySelector("#pv").innerHTML = stepsOf({ text: box.value }).map((s, i) => `<div class="card"><b>${i ? "Bước " + i : "Đề bài"}.</b> ${R(s)}</div>`).join("");
    box.oninput = preview; preview();
    const store = async list => { await S.set("site", "samples", { list }); toast("Đã lưu."); go("#/gv/mau"); };
    on("form", "submit", async (z, e) => { e.preventDefault(); const n = { id: x.id, grade: f.elements.grade.value, title: f.elements.ten.value.trim(), text: box.value }; if (!n.title || !stepsOf(n).length) return toast("Cần tên bài và đề bài."); await store(all.filter(y => y.id !== x.id).concat(n)); });
    if (id !== "moi") delBtn("#del", () => store(all.filter(y => y.id !== x.id)));
  }

  // ===== LUYỆN THI: thi thử trộn câu, kiểm tra chủ đề, chứng nhận =====
  // Câu hỏi lấy từ các chặng luyện của khối (đáp án của chặng em vốn xem được)
  const CERT_MIN = 8;
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const poolOf = list => list.flatMap(d => d.questions.map((q, i) => ({ q, k: d.keys[i] })));
  const certKey = (g, t) => { let n = 0; for (const ch of g + "|" + t) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return "c" + n.toString(36); };
  const dmy = at => new Date(at).toLocaleDateString("vi-VN");
  function quiz(title, items, finished) {
    const order = { tn: 0, ds: 1, tln: 2 }, list = mix(items).sort((a, b) => order[a.q.type] - order[b.q.type]);
    const qs = list.map(x => x.q), keys = list.map(x => x.k), ans = {};
    main.innerHTML = `<h1>${h(title)}</h1><p class="mut">${qs.length} câu. Thoát ra giữa chừng thì bài không được lưu.</p>${paper(qs, ans)}<p><button class="btn pri" id="nop">Nộp bài</button></p>`;
    scrollTo(0, 0); bindAns(ans, () => {});
    on("#nop", "click", async b => {
      const blank = qs.length - Object.keys(ans).filter(i => ans[i] !== "").length;
      if (blank && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = `Còn ${blank} câu chưa làm, bấm lần nữa để nộp`; return; }
      b.disabled = true;
      const g = T.grade(qs, keys, ans), score = Math.round(g.score * 100) / 100;
      main.innerHTML = `<h1>${h(title)}</h1><div class="card hero2">${OWL}<div><h2>${num(score)} điểm</h2><div id="kq"></div><p><a class="btn" href="#/luyenthi" id="back">Về Luyện thi</a></p></div></div>${paper(qs, ans, keys, g)}`;
      scrollTo(0, 0);
      main.querySelector("#back").onclick = e => { e.preventDefault(); practice(); };
      try { main.querySelector("#kq").innerHTML = await finished(score, qs.length); } catch (e) { toast("Chưa lưu được kết quả."); }
    });
  }
  async function practice(sub, key) {
    if (!A.stu()) { main.innerHTML = `<h1>Luyện thi</h1><p class="card">Mục này dành cho học sinh đã được duyệt vào lớp.</p>`; return; }
    const [D0, P] = await Promise.all([drills(), progress()]), g = String(A.khoi()), D = D0.filter(d => gr(d) === g), done = P.done || {};
    const certs = done._cert || {}, hist = done._mock || [];
    if (sub === "cn") {
      const c = certs[key]; if (!c) return go("#/luyenthi");
      main.innerHTML = `<p class="noprint"><a href="#/luyenthi">← Luyện thi</a></p><div class="cert">${OWL}<p class="mut">${h(C.tenWeb || "MATH FOR BT")}</p><h1>CHỨNG NHẬN</h1><p>Trao cho em</p><h2>${h(A.prof().name)}</h2><p>đã hoàn thành bài kiểm tra chủ đề</p><h3>${h(c.t)} · Toán ${h(c.g)}</h3><p>Điểm: <b>${num(c.score)}</b> · Ngày ${dmy(c.at)}</p></div><p class="noprint" style="text-align:center"><button class="btn pri" id="in">In hoặc lưu PDF</button></p>`;
      main.querySelector("#in").onclick = () => print(); return;
    }
    const topics = [...new Set(D.map(tp))], all = poolOf(D);
    main.innerHTML = `<h1>Luyện thi Toán ${h(g)}</h1><div class="card"><h3>🎲 Thi thử</h3><p class="mut">Trộn câu ngẫu nhiên, làm bao nhiêu lần cũng được.</p>${all.length ? `<div class="g2"><label class="f">Chủ đề<select id="tpc"><option value="">Tất cả chủ đề</option>${topics.map(t => `<option>${h(t)}</option>`).join("")}</select></label><label class="f">Số câu<select id="sl"><option>5</option><option selected>10</option><option>20</option></select></label></div><button class="btn pri" id="go">Bắt đầu thi thử</button>` : `<p>Khối này chưa có câu hỏi.</p>`}${hist.length ? `<p class="mut">Gần đây: ${hist.map(x => `${num(x.score)} điểm (${dmy(x.at)})`).join(" · ")}</p>` : ""}</div>
<h2>🏅 Kiểm tra chủ đề</h2><p class="mut">Đạt từ ${CERT_MIN} điểm thì được chứng nhận.</p><div class="works">${topics.map(t => { const n = poolOf(D.filter(d => tp(d) === t)).length, k = certKey(g, t), c = certs[k]; return `<div class="card deck"><h3>${h(t)}</h3><p class="mut">${n < 5 ? "Chưa đủ 5 câu để kiểm tra" : Math.min(n, 10) + " câu ngẫu nhiên"}</p>${c ? `<p><span class="tag ok">Đã đạt ${num(c.score)} điểm</span></p><a class="btn" href="#/luyenthi/cn/${k}">Xem chứng nhận</a> ` : ""}${n < 5 ? "" : `<button class="btn ${c ? "" : "pri"}" data-test="${h(t)}">${c ? "Làm lại" : "Làm bài"}</button>`}</div>`; }).join("") || `<p class="mut">Chưa có chủ đề nào.</p>`}</div>`;
    on("#go", "click", () => {
      const t = main.querySelector("#tpc").value, n = +main.querySelector("#sl").value;
      quiz("Thi thử" + (t ? ": " + t : ""), mix(t ? poolOf(D.filter(d => tp(d) === t)) : all).slice(0, n), async score => { const now = ((await progress()).done || {})._mock || []; await saveDone({ _mock: [{ at: Date.now(), score }, ...now].slice(0, 5) }); return `<p>Đã ghi vào lịch sử thi thử.</p>`; });
    });
    on("[data-test]", "click", b => {
      const t = b.dataset.test, k = certKey(g, t);
      quiz("Kiểm tra: " + t, mix(poolOf(D.filter(d => tp(d) === t))).slice(0, 10), async score => {
        if (score < CERT_MIN) return `<p>Cần ${CERT_MIN} điểm để được chứng nhận. Em ôn lại rồi thử tiếp nhé!</p>`;
        const now = ((await progress()).done || {})._cert || {};
        if (!now[k] || score > now[k].score) await saveDone({ _cert: Object.assign({}, now, { [k]: { g, t, score, at: Date.now() } }) });
        confetti(); return `<p>🏅 Em đạt chứng nhận!</p><p><a class="btn pri" href="#/luyenthi/cn/${k}">Xem chứng nhận</a></p>`;
      });
    });
  }

  // ===== THỐNG KÊ CHO GIÁO VIÊN (chỉ đọc) =====
  let lopTK = "";
  async function gvStats() {
    const [users, prog, subs, E, L, D, cl] = await Promise.all([S.list("users"), S.list("progress"), S.list("submissions"), S.list("exams", [["published", true]]), S.list("lessons"), drills(), S.get("site", "classes")]);
    const classes = (cl && cl.list) || [];
    const draw = () => {
      const c = classes.find(x => x.name === lopTK);
      const us = users.filter(u => u.status === "approved" && (!c || u.lop === c.name)).sort((a, b) => a.name.localeCompare(b.name, "vi"));
      const P = id => ((prog.find(p => p.id === id) || {}));
      // lần học gần nhất: chơi chặng hoặc nộp bài
      const last = u => { const d = ((P(u.id).done || {})._game || {}).day; return Math.max(d ? new Date(d + "T00:00").getTime() : 0, ...subs.filter(s => s.uid === u.id).map(s => +s.submittedAt || +s.startedAt || 0)); };
      const midnight = new Date().setHours(0, 0, 0, 0), ago = t => Math.max(0, Math.ceil((midnight - t) / 864e5));
      const seen = us.map(u => ({ u, t: last(u) })), active = seen.filter(x => x.t && ago(x.t) < 7).length, never = seen.filter(x => !x.t).length;
      const idle = seen.filter(x => !x.t || ago(x.t) >= 7).sort((a, b) => a.t - b.t);
      // câu nhiều em sai, tính theo lần chơi gần nhất của từng em
      const hard = [];
      D.forEach(d => {
        const played = us.filter(u => Array.isArray((P(u.id).wrong || {})[d.id]));
        if (!played.length) return;
        d.questions.forEach((q, i) => { const n = played.filter(u => P(u.id).wrong[d.id].includes(i)).length; if (n) hard.push({ d, q, i, n, all: played.length }); });
      });
      hard.sort((a, b) => b.n / b.all - a.n / a.all || b.n - a.n);
      const gradeOf = e => String(e.grade || (L.find(l => l.id === e.lessonId) || {}).grade || "");
      const works = E.slice().sort((a, b) => (b.openAt || 0) - (a.openAt || 0)).map(e => {
        const g = gradeOf(e), need = us.filter(u => { const k = String((classes.find(x => x.name === u.lop) || {}).grade || ""); return !g || !k || g === k; });
        const miss = need.filter(u => !subs.some(s => s.examId === e.id && s.uid === u.id && s.status === "done"));
        return { e, need: need.length, miss };
      }).filter(w => w.need);
      const who = u => `<a href="#/gv/hs/${u.id}">${h(u.name)}</a>`;
      main.innerHTML = `<h1>Thống kê</h1><label class="f">Chọn lớp<select id="tk"><option value="">Tất cả học sinh</option>${classes.map(x => `<option value="${h(x.name)}" ${x === c ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select></label>
<div class="g3"><div class="card stat"><b>${us.length}</b>em đang học</div><div class="card stat"><b>${active}</b>có học trong 7 ngày</div><div class="card stat"><b>${never}</b>chưa làm gì</div></div>
<h2>Cần nhắc <span class="mut">${idle.length} em nghỉ từ 7 ngày hoặc chưa bắt đầu</span></h2>${idle.length ? `<div class="tw"><table><tr><th>Họ tên</th><th>Lớp</th><th>Lần học gần nhất</th><th>Điện thoại</th></tr>${idle.map(x => `<tr><td>${who(x.u)}</td><td>${h(x.u.lop || "")}</td><td>${x.t ? ago(x.t) + " ngày trước" : "Chưa làm gì"}</td><td>${h(x.u.sdt || "")}</td></tr>`).join("")}</table></div>` : `<p class="card">Cả lớp đều có học trong tuần. 🎉</p>`}
<h2>Câu nhiều em làm sai</h2>${hard.length ? hard.slice(0, 8).map(x => `<div class="card"><div class="row sp"><b>${h(x.d.title)} · câu ${x.i + 1}</b><span class="tag no">${x.n}/${x.all} em sai</span></div><div>${R(x.q.text)}</div></div>`).join("") : `<p class="mut">Chưa có dữ liệu. Phần này hiện ra khi học sinh chơi chặng luyện.</p>`}
<h2>Bài chưa nộp</h2>${works.length ? works.map(w => `<details class="card"><summary><b>${h(w.e.title)}</b> · đã nộp ${w.need - w.miss.length}/${w.need}</summary><p>${w.miss.length ? w.miss.map(who).join(", ") : "Đã nộp đủ."}</p></details>`).join("") : `<p class="mut">Chưa có bài tập hay đề thi nào.</p>`}`;
      main.querySelector("#tk").onchange = e => { lopTK = e.target.value; draw(); };
    };
    draw();
  }

  // Trang đầu của giáo viên: việc cần xử lí, số liệu lớp, nội dung còn thiếu
  async function gvHome() {
    const [users, prog, subs, E, L, D, cl] = await Promise.all([S.list("users"), S.list("progress"), S.list("submissions"), S.list("exams"), S.list("lessons"), drills(), S.get("site", "classes")]);
    const classes = (cl && cl.list) || [], us = users.filter(u => u.status === "approved"), pend = users.filter(u => u.status === "pending");
    const midnight = new Date().setHours(0, 0, 0, 0);
    const last = u => { const d = (((prog.find(p => p.id === u.id) || {}).done || {})._game || {}).day; return Math.max(d ? new Date(d + "T00:00").getTime() : 0, ...subs.filter(s => s.uid === u.id).map(s => +s.submittedAt || +s.startedAt || 0)); };
    const active = us.filter(u => { const t = last(u); return t && midnight - t < 6 * 864e5 + 1; }).length;
    const recent = subs.filter(s => s.status === "done" && users.some(u => u.id === s.uid) && E.some(e => e.id === s.examId)).sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0)).slice(0, 6);
    const gr = x => String(x.grade || "");
    const egr = e => gr(e) || gr(L.find(l => l.id === e.lessonId) || {});
    const rows = ["12", "11", "10"].map(g => ({ g, hs: us.filter(u => gr(classes.find(c => c.name === u.lop) || {}) === g).length, bh: L.filter(l => gr(l) === g && l.published).length, ch: D.filter(d => String(d.grade || "12") === g && d.published).length, bt: E.filter(e => e.kind === "bt" && egr(e) === g && e.published).length, de: E.filter(e => e.kind !== "bt" && egr(e) === g && e.published).length }));
    const cell = (n, href) => `<td><a class="num ${n ? "" : "zero"}" href="${href}">${n || "Thiếu"}</a></td>`;
    const tile = (n, t, href, hot) => `<a class="card stat plain ${hot ? "hot" : ""}" href="${href}"><b>${n}</b>${t}</a>`;
    main.innerHTML = `<div class="welcome">${OWL}<div><small>Bảng điều khiển giáo viên</small><h1>Chào thầy!</h1><p>${pend.length ? `Có ${pend.length} em đang chờ thầy duyệt vào lớp.` : "Không có em nào đang chờ duyệt."}</p>${pend.length ? `<a class="btn sun" href="#/gv/hocsinh">Duyệt học sinh</a>` : `<a class="btn sun" href="#/gv/de/moibt">+ Giao bài tập</a>`}</div></div>
<div class="tiles">${tile(us.length, "em đang học", "#/gv/hocsinh")}${tile(pend.length, "chờ duyệt", "#/gv/hocsinh", pend.length)}${tile(active, "có học trong 7 ngày", "#/gv/thongke")}${tile(us.length - active, "cần nhắc", "#/gv/thongke", us.length - active)}</div>
<h2 class="sec">Tạo nhanh</h2><div class="card chips"><a class="chip" href="#/gv/baihoc/moi">📖 Bài học</a><a class="chip" href="#/gv/de/moibt">📝 Bài tập</a><a class="chip" href="#/gv/de/moi">⏱️ Đề thi</a><a class="chip" href="#/gv/chang">🚩 Chặng luyện</a><a class="chip" href="#/gv/the">🃏 Thẻ công thức</a><a class="chip" href="#/gv/mau">💡 Bài mẫu</a></div>
<h2 class="sec">Nội dung đang hiện cho học sinh</h2><div class="tw"><table><tr><th>Khối</th><th>Học sinh</th><th>Bài học</th><th>Chặng</th><th>Bài tập</th><th>Đề thi</th></tr>${rows.map(r => `<tr><td><b>Toán ${r.g}</b></td><td>${r.hs}</td>${cell(r.bh, "#/gv/baihoc")}${cell(r.ch, "#/gv/chang")}${cell(r.bt, "#/gv/bt")}${cell(r.de, "#/gv/de")}</tr>`).join("")}</table></div>
<h2 class="sec">Bài nộp gần đây</h2>${recent.length ? `<div class="tw"><table><tr><th>Học sinh</th><th>Bài</th><th>Nộp lúc</th></tr>${recent.map(s => { const u = users.find(u => u.id === s.uid), e = E.find(e => e.id === s.examId); return `<tr><td><a href="#/gv/hs/${u.id}">${h(u.name)}</a></td><td><a href="#/gv/kq/${e.id}">${h(e.title)}</a></td><td>${dt(s.submittedAt)}</td></tr>`; }).join("")}</table></div>` : `<p class="card mut">Chưa có bài nộp nào.</p>`}`;
  }

  // ===== HỌC KỲ 2: NHẬT KÍ BUỔI HỌC, NHIỆM VỤ TUẦN, PHỤ ĐẠO, NHẬN XÉT, ÔN THẺ ĐÚNG LÚC =====
  const iso = back => new Date(Date.now() - (back || 0) * 864e5).toLocaleDateString("sv-SE");
  const weekId = () => iso((new Date().getDay() + 6) % 7); // ngày thứ Hai của tuần này
  const weekOf = done => { const w = (done || {})._wk || {}; return w.w === weekId() ? w : { w: weekId(), s: [], c: 0 }; };
  // Thẻ đã thuộc hiện lại sau 1, 3, 7, 14, 30 ngày; chưa thuộc thì ôn ngay
  const GAP = [1, 3, 7, 14, 30];
  const isDue = (c, known, srs) => !known[c.k] || !srs[c.k] || srs[c.k][1] <= iso();
  const rate = (srs, key, ok) => { const lv = ok ? Math.min((srs[key] ? srs[key][0] : 0) + 1, GAP.length) : 0; srs[key] = [lv, lv ? iso(-GAP[lv - 1]) : iso()]; };
  const dmyS = s => String(s || "").split("-").reverse().join("/");
  const listOf = async id => { const d = await S.get("site", id); return (d && d.list) || []; };
  const classList = async () => listOf("classes");
  const nid = () => "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const gradeOpts = v => ["12", "11", "10"].map(g => `<option ${String(v) === g ? "selected" : ""}>${g}</option>`).join("");
  const forMe = x => String(x.grade) === String(A.khoi()) && (!x.lop || x.lop === (A.prof() || {}).lop);
  const entry = (e, extra) => `<article class="card day"><time>${h(dmyS(e.date))}</time><div><h3>${h(e.title)}</h3><span class="mut">${e.lop ? "Lớp " + h(e.lop) : "Toán " + h(e.grade)}</span>${e.content ? `<div class="body">${R(e.content)}</div>` : ""}${e.formulas ? `<div class="keyf"><b>Cần nhớ</b><div>${R(e.formulas)}</div></div>` : ""}${e.hw ? `<div class="hw"><b>Bài về nhà</b><div>${R(e.hw)}</div></div>` : ""}${extra || ""}</div></article>`;
  const byDate = (a, b) => String(b.date).localeCompare(String(a.date));

  async function journal() {
    const L = (await listOf("journal")).filter(forMe).sort(byDate);
    main.innerHTML = `<h1>Nhật kí lớp</h1><p class="mut">Nghỉ buổi nào, em xem lại ở đây.</p>${L.map(e => entry(e)).join("") || `<div class="card empty"><h3>Chưa có buổi nào</h3><p class="mut">${h(C.goiLa)} ghi xong buổi học thì em sẽ thấy ở đây.</p></div>`}`;
  }
  async function gvJournal(id) {
    const [L, cl] = await Promise.all([listOf("journal"), classList()]);
    const e = id === "moi" ? { id: nid(), grade: "12", lop: "", date: iso(), title: "", content: "", formulas: "", hw: "" } : L.find(x => x.id === id);
    if (!e) {
      main.innerHTML = `<div class="row sp"><h1>Nhật kí lớp</h1><a class="btn pri" href="#/gv/nhatki/moi">+ Ghi buổi học</a></div>${L.sort(byDate).map(x => entry(x, `<p><a class="btn" href="#/gv/nhatki/${h(x.id)}">Sửa</a></p>`)).join("") || `<div class="card empty"><h3>Chưa ghi buổi nào</h3><p class="mut">Sau mỗi buổi, thầy ghi vài dòng: học gì, công thức cần nhớ, bài về nhà.</p></div>`}`;
      return;
    }
    const F = (n, t, rows, ph) => `<label class="f">${t}<textarea name="${n}" rows="${rows}" placeholder="${h(ph)}">${h(e[n])}</textarea></label>`;
    main.innerHTML = `<p><a href="#/gv/nhatki">← Nhật kí lớp</a></p><h1>${id === "moi" ? "Ghi buổi học" : "Sửa buổi học"}</h1><form class="card"><div class="g2"><label class="f">Ngày học<input type="date" name="date" required value="${h(e.date)}"></label><label class="f">Dành cho<select name="who">${["12", "11", "10"].map(g => `<option value="k${g}" ${!e.lop && String(e.grade) === g ? "selected" : ""}>Cả khối ${g}</option>`).join("")}${cl.map(c => `<option value="l${h(c.name)}" ${e.lop === c.name ? "selected" : ""}>Lớp ${h(c.name)}</option>`).join("")}</select></label></div>
<label class="f">Tên buổi học<input name="title" required maxlength="120" value="${h(e.title)}" placeholder="Ví dụ: Tích phân từng phần"></label>${F("content", "Nội dung chính (công thức đặt giữa hai dấu $)", 5, "Hôm nay lớp học…")}${F("formulas", "Công thức cần nhớ", 3, "$\\int u\\,dv = uv-\\int v\\,du$")}${F("hw", "Bài về nhà", 3, "Làm bài 1 đến 5 trang…")}
<div class="row"><button class="pri">Lưu</button>${id === "moi" ? "" : `<button type="button" class="bad" id="del">Xóa buổi này</button>`}</div></form>`;
    const store = async list => { await S.set("site", "journal", { list }); toast("Đã lưu."); go("#/gv/nhatki"); };
    on("form", "submit", async (f, ev) => {
      ev.preventDefault(); const v = n => f.elements[n].value.trim(), who = v("who"), lop = who[0] === "l" ? who.slice(1) : "";
      const grade = lop ? String((cl.find(c => c.name === lop) || {}).grade || "12") : who.slice(1);
      await store(L.filter(x => x.id !== e.id).concat({ id: e.id, date: v("date"), title: v("title"), content: v("content"), formulas: v("formulas"), hw: v("hw"), lop, grade }));
    });
    if (id !== "moi") delBtn("#del", () => store(L.filter(x => x.id !== e.id)));
  }

  async function missions() {
    if (!A.stu()) { main.innerHTML = `<h1>Nhiệm vụ tuần</h1><p class="card">Mục này dành cho học sinh đã được duyệt vào lớp.</p>`; return; }
    const uid = A.user().uid, [P, subs, E, ranks] = await Promise.all([progress(), S.list("submissions", [["uid", uid]]), S.list("exams", [["published", true]]), S.list("rank").catch(() => [])]);
    const w = weekOf(P.done), from = new Date(weekId() + "T00:00").getTime();
    const nop = subs.filter(s => s.status === "done" && s.submittedAt >= from && E.some(e => e.id === s.examId)).length;
    const M = [["🚩", "Qua 3 chặng luyện", (w.s || []).length, 3, "#/chang"], ["📝", "Nộp 1 bài tập hoặc đề thi", nop, 1, "#/bt"], ["🃏", "Ôn 15 lượt thẻ công thức", w.c || 0, 15, "#/the"]];
    const xong = M.filter(m => m[2] >= m[3]).length;
    const cls = {}; ranks.filter(r => r.lop).forEach(r => (cls[r.lop] = cls[r.lop] || []).push(r.xp || 0));
    const race = Object.entries(cls).map(([lop, a]) => ({ lop, n: a.length, tb: Math.round(a.reduce((x, y) => x + y, 0) / a.length) })).sort((a, b) => b.tb - a.tb), top = Math.max(1, ...race.map(r => r.tb));
    main.innerHTML = `<h1>Nhiệm vụ tuần</h1><p class="mut">Tuần từ ${dmyS(weekId())}. Thứ Hai tuần sau có nhiệm vụ mới.</p>
<div class="card hero2">${OWL}<div><b>${xong === 3 ? "🎉 Em đã hoàn thành cả tuần!" : `Xong ${xong}/3 nhiệm vụ`}</b>${meter(xong, 3)}</div></div>
${M.map(([i, t, n, all, href]) => `<a class="card plain mis ${n >= all ? "ok" : ""}" href="${href}"><span>${n >= all ? "✅" : i}</span><div><b>${t}</b>${meter(Math.min(n, all), all)}</div><em>${Math.min(n, all)}/${all}</em></a>`).join("")}
<h2 class="sec">Thi đua giữa các lớp</h2>${race.length ? race.map((r, i) => `<div class="card race ${r.lop === A.prof().lop ? "me" : ""}"><b>${i + 1}. ${h(r.lop)}</b><div class="meter"><i style="width:${r.tb / top * 100}%"></i></div><span>${r.tb} XP/em</span></div>`).join("") + `<p class="mut">Tính theo XP trung bình mỗi em đang có trên bảng xếp hạng.</p>` : `<p class="card mut">Chưa có điểm để so.</p>`}`;
  }

  async function tutor() {
    if (!A.stu()) { main.innerHTML = `<h1>Phụ đạo</h1><p class="card">Mục này dành cho học sinh đã được duyệt vào lớp.</p>`; return; }
    const uid = A.user().uid, L = (await listOf("tutor")).filter(s => String(s.grade) === String(A.khoi()) && s.date >= iso()).sort((a, b) => a.date.localeCompare(b.date));
    let mine = [];
    try { mine = await S.list("signups", [["uid", uid]]); } catch (e) { return main.innerHTML = `<h1>Phụ đạo</h1><p class="card">Mục này chưa mở, em quay lại sau nhé.</p>`; }
    main.innerHTML = `<h1>Đăng ký phụ đạo</h1><p class="mut">Chỗ nào chưa hiểu, em ghi ra để ${h(C.goiLa)} chuẩn bị.</p>${L.map(s => { const m = mine.find(x => x.slot === s.id); return `<form class="card slot" data-slot="${h(s.id)}"><div class="row sp"><h3>${h(dmyS(s.date))} · ${h(s.time)}</h3>${m ? `<span class="tag ok">Đã đăng ký</span>` : ""}</div><p class="mut">${h(s.place)}</p><label class="f">Em muốn hỏi phần nào?<input name="topic" maxlength="280" required value="${h(m ? m.topic : "")}" placeholder="Ví dụ: tích phân đổi biến"></label><div class="row"><button class="pri">${m ? "Cập nhật" : "Đăng ký"}</button>${m ? `<button type="button" data-bo="${h(s.id)}">Hủy đăng ký</button>` : ""}</div></form>`; }).join("") || `<div class="card empty"><h3>Chưa có buổi phụ đạo nào</h3><p class="mut">Khi ${h(C.goiLa)} mở buổi mới, em đăng ký ở đây.</p></div>`}`;
    main.querySelectorAll("form.slot").forEach(f => f.onsubmit = async ev => { ev.preventDefault(); const slot = f.dataset.slot, u = A.prof(); try { await S.set("signups", slot + "_" + uid, { slot, uid, name: u.name, lop: u.lop, topic: f.elements.topic.value.trim(), at: Date.now() }); } catch (x) { return toast("Chưa đăng ký được."); } toast("Đã đăng ký."); tutor(); });
    on("[data-bo]", "click", async b => { await S.del("signups", b.dataset.bo + "_" + uid); toast("Đã hủy."); tutor(); });
  }
  async function gvTutor() {
    const L = (await listOf("tutor")).sort((a, b) => b.date.localeCompare(a.date));
    let su = [], blocked = false;
    try { su = await S.list("signups"); } catch (e) { blocked = true; }
    main.innerHTML = `<h1>Phụ đạo</h1>${blocked ? `<p class="card tag no">Chưa nhận được đăng ký: thầy cần dán luật mới (firestore.rules) vào Firebase rồi bấm Publish.</p>` : ""}<form class="card" id="nb"><h3>Mở buổi mới</h3><div class="g2"><label class="f">Ngày<input type="date" name="date" required min="${iso()}"></label><label class="f">Giờ<input name="time" required maxlength="30" placeholder="18:00 - 19:30"></label><label class="f">Địa điểm hoặc link<input name="place" maxlength="120" placeholder="Phòng 12A10"></label><label class="f">Khối<select name="grade">${gradeOpts("12")}</select></label></div><button class="pri">Mở buổi</button></form>
${L.map(s => { const a = su.filter(x => x.slot === s.id); return `<div class="card"><div class="row sp"><h3>${h(dmyS(s.date))} · ${h(s.time)}</h3><span class="tag ${s.date < iso() ? "" : "ok"}">${s.date < iso() ? "Đã qua" : "Toán " + h(s.grade)}</span></div><p class="mut">${h(s.place)} · ${a.length} em đăng ký</p>${a.length ? `<ul>${a.map(x => `<li><b>${h(x.name)}</b> (${h(x.lop)}): ${h(x.topic)}</li>`).join("")}</ul>` : ""}<button class="bad" data-x="${h(s.id)}">Xóa buổi</button></div>`; }).join("")}`;
    const store = list => S.set("site", "tutor", { list });
    on("#nb", "submit", async (f, ev) => { ev.preventDefault(); const v = n => f.elements[n].value.trim(); await store(L.concat({ id: nid(), date: v("date"), time: v("time"), place: v("place"), grade: v("grade") })); toast("Đã mở buổi."); gvTutor(); });
    on("[data-x]", "click", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa"; return; } await store(L.filter(x => x.id !== b.dataset.x)); gvTutor(); });
  }

  // Lời nhận xét của giáo viên trên từng bài nộp: notes/{mã bài nộp}
  const noteOf = async sid => { try { return await S.get("notes", sid); } catch (e) { return null; } };

  // ===== LỘ TRÌNH CỦA EM VÀ BẢN ĐỒ NĂNG LỰC LỚP (theo chương sách) =====
  const LEVEL = v => v == null ? ["", ""] : v >= 8 ? ["Vững", "ok"] : v >= 5 ? ["Khá ổn", "warn"] : ["Cần ôn", "no"];
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  async function roadmap() {
    const C = window.CHUONG, g = String(A.khoi()), [{ works: W, P, D }, L] = await Promise.all([mine(), S.list("lessons", [["published", true]])]), done = P.done || {};
    const steps = C.of(g).concat({ id: "", label: "Nội dung khác" }).map(c => {
      const ls = L.filter(l => String(l.grade) === g && C.find(g, "", l.chapter) === c.id).sort((a, b) => (a.order || 0) - (b.order || 0));
      const ws = W.filter(w => C.find(g, w.e.chapter, w.lchap) === c.id), ds = D.filter(d => C.find(g, "", d.topic) === c.id);
      const total = ws.length + ds.length, did = ws.filter(w => w.state === "done").length + ds.filter(d => done[d.id]).length;
      return { c, ls, ws, ds, total, did, score: avg(ws.filter(w => w.score != null).map(w => w.score)) };
    }).filter(x => x.c.id && x.c.id !== g + "-on" || x.total || x.ls.length);
    // việc tiếp theo: bài chưa làm hoặc chặng chưa qua, ở chương sớm nhất
    const nextOf = x => { const w = x.ws.find(w => (w.state === "new" || w.state === "doing") && !(w.e.openAt > Date.now())); if (w) return ["#/lam/" + w.e.id, w.e.title]; const d = x.ds.find(d => !done[d.id]); return d ? ["#/chang/" + d.id, d.title] : null; };
    const now = steps.find(nextOf), total = steps.reduce((s, x) => s + x.total, 0), did = steps.reduce((s, x) => s + x.did, 0), pc = total ? Math.round(did / total * 100) : 0;
    const link = (href, label, ok) => `<a class="chip ${ok ? "full" : ""}" href="${href}">${ok ? "✓ " : ""}${h(label)}</a>`;
    main.innerHTML = `<h1>Lộ trình Toán ${h(g)}</h1>
<div class="card hero2">${OWL}<div><b>${total ? `Em đã đi được ${pc}% chặng đường` : "Thầy đang chuẩn bị bài, em quay lại sau nhé."}</b>${meter(did, total)}${now ? `<p><a class="btn pri" href="${nextOf(now)[0]}">▶ Làm tiếp: ${h(nextOf(now)[1])}</a></p>` : total ? "<p>🎉 Em đã hoàn thành mọi phần đang mở.</p>" : ""}</div></div>
<ol class="lt">${steps.map(x => {
      const empty = !x.total && !x.ls.length, full = x.total && x.did === x.total, lv = LEVEL(x.score);
      return `<li class="${empty ? "lock" : full ? "done" : x === now ? "now" : ""}"><i>${empty ? "🔒" : full ? "★" : x === now ? "▶" : ""}</i><details class="ch" ${x === now ? "open" : ""}><summary><b>${h(x.c.label)}</b><span class="tag ${full ? "ok" : ""}">${empty ? "Chưa mở" : x.total ? x.did + "/" + x.total : "Bài học"}</span></summary>
${x.total ? meter(x.did, x.total) : ""}${x.score != null ? `<p>Điểm trung bình <b>${num(Math.round(x.score * 10) / 10)}</b> <span class="tag ${lv[1]}">${lv[0]}</span></p>` : ""}
${x.ls.length ? `<h4>📖 Học</h4><div class="chips">${x.ls.map(l => link("#/bai/" + l.id, l.title)).join("")}</div>` : ""}${x.ds.length ? `<h4>🚩 Luyện</h4><div class="chips">${x.ds.map(d => link("#/chang/" + d.id, d.title, done[d.id])).join("")}</div>` : ""}${x.ws.length ? `<h4>📝 Nộp bài</h4><div class="chips">${x.ws.map(w => link("#/lam/" + w.e.id, w.e.title, w.state === "done")).join("")}</div>` : ""}${empty ? `<p class="mut">Chương này chưa có bài.</p>` : ""}</details></li>`;
    }).join("")}</ol>`;
  }
  let mapView = { g: "", lop: "" };
  async function gvMap() {
    const C = window.CHUONG, [users, subs, E, L, cl, D, prog] = await Promise.all([S.list("users"), S.list("submissions"), S.list("exams", [["published", true]]), S.list("lessons"), S.get("site", "classes"), S.list("drills", [["published", true]]), S.list("progress")]);
    const P = new Map(prog.map(p => [p.id, p]));
    const classes = (cl && cl.list) || [], gradeOf = u => String((classes.find(c => c.name === u.lop) || {}).grade || "");
    const info = E.map(e => { const l = L.find(x => x.id === e.lessonId), g = String(e.grade || (l && l.grade) || ""); return { e, g, c: C.find(g, e.chapter, l && l.chapter) }; });
    const us = users.filter(u => u.status === "approved");
    if (!mapView.g) mapView.g = ["12", "11", "10"].find(g => info.some(x => x.g === g)) || "12";
    // chấm mỗi đề một lần cho cả lớp
    const scores = {};
    await Promise.all(info.map(async x => {
      const got = subs.filter(s => s.examId === x.e.id && s.status === "done"); if (!got.length) return;
      try { const [c, k] = await Promise.all([S.get("content", x.e.id), S.get("keys", x.e.id)]); got.forEach(s => scores[x.e.id + "_" + s.uid] = T.grade(c.questions, k.keys, s.answers).score); } catch (err) {}
    }));
    const draw = () => {
      const g = mapView.g, mineE = info.filter(x => x.g === g), lops = classes.filter(c => String(c.grade) === g);
      if (!lops.some(c => c.name === mapView.lop)) mapView.lop = "";
      const cols = C.of(g).concat({ id: "", label: "Khác" }).map(c => ({ c, ex: mineE.filter(x => x.c === c.id) })).filter(x => x.ex.length);
      const rows = us.filter(u => (gradeOf(u) === g || (!gradeOf(u) && mineE.some(x => scores[x.e.id + "_" + u.id] != null))) && (!mapView.lop || u.lop === mapView.lop)).sort((a, b) => a.name.localeCompare(b.name, "vi")).map(u => ({ u, cells: cols.map(col => { const s = col.ex.map(x => scores[x.e.id + "_" + u.id]).filter(v => v != null); return { v: avg(s), n: s.length, all: col.ex.length }; }) }));
      // Chặng luyện: đã qua / đã thử theo từng chương (đọc từ tiến độ của từng em)
      const mineD = D.filter(d => gr(d) === g).map(d => ({ d, c: C.find(g, "", d.topic) }));
      const dcols = C.of(g).concat({ id: "", label: "Khác" }).map(c => ({ c, ds: mineD.filter(x => x.c === c.id).map(x => x.d) })).filter(x => x.ds.length);
      const tried = (p, d) => !!((p.done || {})[d.id] || (p.wrong || {})[d.id]);
      const inG = us.filter(u => (gradeOf(u) === g || (!gradeOf(u) && mineD.some(x => tried(P.get(u.id) || {}, x.d)))) && (!mapView.lop || u.lop === mapView.lop));
      const drows = inG.map(u => { const p = P.get(u.id) || {}; return { u, cells: dcols.map(col => ({ pass: col.ds.filter(d => (p.done || {})[d.id]).length, did: col.ds.filter(d => tried(p, d)).length, all: col.ds.length })) }; });
      const active = drows.filter(r => r.cells.some(c => c.did)).sort((a, b) => b.cells.reduce((s, c) => s + c.pass, 0) - a.cells.reduce((s, c) => s + c.pass, 0) || a.u.name.localeCompare(b.u.name, "vi"));
      const idle = drows.filter(r => !r.cells.some(c => c.did)).map(r => r.u).sort((a, b) => a.name.localeCompare(b.name, "vi"));
      const short = c => c.id ? c.label.split(".")[0] : c.label, fm = v => num(Math.round(v * 10) / 10);
      const who = u => `<a href="#/gv/hs/${u.id}">${h(u.name)}</a>`;
      const notes = cols.map((col, i) => ({ c: col.c, weak: rows.filter(r => r.cells[i].v != null && r.cells[i].v < 5), none: rows.filter(r => !r.cells[i].n) }));
      const drillPart = !dcols.length ? `<p class="card">Khối này chưa có chặng nào đang mở.</p>` : !drows.length ? `<p class="card">Chưa có học sinh nào trong khối này.</p>` : `<p class="mut">${active.length}/${drows.length} em đã vào chặng. Mỗi ô là số chặng đã qua trên tổng số chặng của chương.</p>
${active.length ? `<div class="tw"><table class="heat"><tr><th>Họ tên</th>${dcols.map(x => `<th title="${h(x.c.label)}">${h(short(x.c))}</th>`).join("")}</tr>${active.map(r => `<tr><td>${who(r.u)}</td>${r.cells.map(c => `<td class="${!c.did ? "" : c.pass === c.all ? "ok" : c.pass ? "warn" : "no"}">${c.did ? c.pass + "/" + c.all : "–"}</td>`).join("")}</tr>`).join("")}</table></div>
<p class="mut"><span class="tag ok">Qua hết</span> <span class="tag warn">Qua một phần</span> <span class="tag no">Đã thử, chưa qua</span> · – là chưa vào</p>` : ""}
${idle.length ? `<details class="card"><summary><b>Chưa vào chặng nào: ${idle.length} em</b></summary><p>${idle.map(who).join(", ")}</p></details>` : ""}`;
      main.innerHTML = `<h1>Bản đồ năng lực lớp</h1><p class="mut">Tiến độ chặng luyện và điểm bài tập, đề thi theo từng chương.</p>
<div class="chtabs">${["10", "11", "12"].map(v => `<button type="button" data-g="${v}" class="${v === g ? "on" : ""}">Toán ${v}</button>`).join("")}</div>
<label class="f">Chọn lớp<select id="lp"><option value="">Tất cả lớp ${g}</option>${lops.map(c => `<option ${c.name === mapView.lop ? "selected" : ""}>${h(c.name)}</option>`).join("")}</select></label>
<h2>Chặng luyện</h2>${drillPart}
<h2>Điểm bài tập và đề thi</h2>${!cols.length ? `<p class="card">Khối này chưa có bài tập hay đề thi nào đang mở.</p>` : !rows.length ? `<p class="card">Chưa có học sinh nào trong khối này.</p>` : `<div class="tw"><table class="heat"><tr><th>Họ tên</th>${cols.map(x => `<th title="${h(x.c.label)}">${h(short(x.c))}</th>`).join("")}</tr>${rows.map(r => `<tr><td>${who(r.u)}</td>${r.cells.map(c => `<td class="${c.v == null ? "" : LEVEL(c.v)[1]}">${c.v == null ? "–" : fm(c.v)}<small>${c.n}/${c.all} bài</small></td>`).join("")}</tr>`).join("")}</table></div>
<p class="mut"><span class="tag ok">Từ 8</span> <span class="tag warn">5 đến dưới 8</span> <span class="tag no">Dưới 5</span> · – là chưa nộp</p>
<h2>Nên kèm thêm</h2>${notes.map(n => `<div class="card"><b>${h(n.c.label)}</b><p>${n.weak.length ? `Dưới 5 điểm: ${n.weak.map(r => who(r.u)).join(", ")}` : "Chưa có em nào dưới 5 điểm."}</p>${n.none.length ? `<p class="mut">Chưa nộp bài nào: ${n.none.length}/${rows.length} em</p>` : ""}</div>`).join("")}`}`;
      on("[data-g]", "click", b => { mapView.g = b.dataset.g; draw(); });
      main.querySelector("#lp").onchange = e => { mapView.lop = e.target.value; draw(); };
    };
    draw();
  }

  // ===== SỔ TAY LỖI SAI =====
  // Câu sai lấy từ bài đã công bố đáp án và từ lần chơi chặng gần nhất. Trạng thái ôn lưu ở progress.done._nb[mã câu]
  // = { ok: số lần đúng liên tiếp, day: ngày hẹn ôn lại, note: ghi chú của em }. Đúng 2 lần ở 2 ngày khác nhau thì "đã nắm".
  let nbView = { ch: "", tab: "todo" };
  async function wrongBook() {
    const g = String(A.khoi()), uid = A.user().uid, C = window.CHUONG;
    const [subs, E, L, P, D] = await Promise.all([S.list("submissions", [["uid", uid]]), S.list("exams", [["published", true]]), S.list("lessons", [["published", true]]), progress(), drills()]);
    const items = [];
    const list = E.filter(e => e.revealed && subs.some(s => s.examId === e.id && s.status === "done"));
    await Promise.all(list.map(async e => {
      const l = L.find(x => x.id === e.lessonId), eg = String(e.grade || (l && l.grade) || g); if (eg !== g) return;
      try {
        const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]), s = subs.find(x => x.examId === e.id);
        T.grade(c.questions, k.keys, s.answers).per.forEach((p, i) => { if (!p.ok) items.push({ key: "e:" + e.id + ":" + i, q: c.questions[i], k: k.keys[i], from: e.title, ch: C.find(g, e.chapter, l && l.chapter) }); });
      } catch (x) {}
    }));
    D.filter(d => gr(d) === g).forEach(d => ((P.wrong || {})[d.id] || []).forEach(i => { if (d.questions[i] && d.keys[i]) items.push({ key: "d:" + d.id + ":" + i, q: d.questions[i], k: d.keys[i], from: "Chặng: " + d.title, ch: C.find(g, "", d.topic) }); }));
    return { items, P };
  }
  async function notebook() {
    const { items, P } = await wrongBook(), g = String(A.khoi()), nb = Object.assign({}, (P.done || {})._nb);
    const st = x => nb[x.key] || {}, mastered = x => (st(x).ok || 0) >= 2, due = x => !mastered(x) && (!st(x).day || st(x).day <= iso());
    let saving = Promise.resolve();
    const save = (key, val) => { nb[key] = Object.assign({}, nb[key], val); P.done = Object.assign({}, P.done, { _nb: Object.assign({}, nb) }); saving = saving.then(() => S.set("progress", A.user().uid, { done: P.done, wrong: P.wrong || {} })).catch(() => toast("Chưa lưu được, em kiểm tra mạng nhé.")); };
    const chName = id => (window.CHUONG.of(g).find(c => c.id === id) || { label: "Phần khác" }).label;

    // Luyện từng câu một
    function practise(queue) {
      let n = 0, right = 0;
      const next = () => {
        if (n >= queue.length) {
          main.innerHTML = `<h1>Xong lượt luyện</h1><div class="card hero2">${OWL}<div><b>Em làm đúng ${right}/${queue.length} câu.</b><p class="mut">Câu đúng sẽ quay lại sau 3 ngày để em kiểm tra còn nhớ không. Câu sai thì luyện lại được ngay.</p><button class="btn pri" id="back">Về sổ tay</button></div></div>`;
          return on("#back", "click", draw);
        }
        const x = queue[n], ans = {};
        main.innerHTML = `<p><button class="btn" id="stop">← Về sổ tay</button></p><div class="row sp"><h2>Câu ${n + 1}/${queue.length}</h2><span class="tag">${h(x.from)}</span></div>${meter(n, queue.length)}<div id="q1">${qHtml(x.q, n)}</div><p><button class="btn pri" id="ck">Kiểm tra</button></p>`;
        bindAns(ans, () => {});
        on("#stop", "click", draw);
        on("#ck", "click", () => {
          const a = ans[n];
          if (x.q.type === "ds" ? !(Array.isArray(a) && a.length === 4 && a.every(v => v != null)) : a == null || a === "") return toast("Em trả lời đủ rồi hãy kiểm tra nhé.");
          const res = T.grade([x.q], [x.k], { 0: a }).per[0], was = st(x);
          // chỉ tính thêm một lần đúng khi tới hẹn, để không bấm hai lần liền là "đã nắm"
          if (res.ok) { right++; if (!was.day || was.day <= iso()) save(x.key, { ok: (was.ok || 0) + 1, day: iso(-3) }); } else save(x.key, { ok: 0, day: iso() });
          main.querySelector("#q1").innerHTML = qHtml(x.q, n, a, x.k, res);
          main.querySelector("#ck").parentNode.innerHTML = `<label class="f">Ghi chú của em: vì sao sai, cần nhớ gì?<textarea id="note" maxlength="300" rows="2">${h(st(x).note || "")}</textarea></label><button class="btn pri" id="nx">${n + 1 < queue.length ? "Câu tiếp theo" : "Xem kết quả"}</button>`;
          on("#nx", "click", () => { const v = main.querySelector("#note").value.trim(); if (v !== (st(x).note || "")) save(x.key, { note: v }); n++; next(); });
        });
        window.scrollTo(0, 0);
      };
      next();
    }

    function draw() {
      const chs = [...new Set(items.map(x => x.ch))].sort((a, b) => (a || "z").localeCompare(b || "z", "vi", { numeric: true }));
      if (!chs.includes(nbView.ch)) nbView.ch = "";
      const pool = items.filter(x => !nbView.ch || x.ch === nbView.ch), todo = pool.filter(x => !mastered(x)), done = pool.filter(mastered), ready = todo.filter(due), shown = nbView.tab === "done" ? done : todo;
      const all = items.length, ok = items.filter(mastered).length;
      main.innerHTML = `<h1>Sổ tay lỗi sai</h1>
<div class="card hero2">${OWL}<div><b>${!all ? "Sổ của em đang trống. Làm bài và chơi chặng, câu nào sai sẽ vào đây." : ok === all ? "Tuyệt vời, em đã sửa hết lỗi trong sổ!" : `Em đã nắm lại ${ok}/${all} câu từng sai.`}</b>${all ? meter(ok, all) : ""}${ready.length ? `<p><button class="btn pri" id="go">▶ Luyện ${Math.min(10, ready.length)} câu đến hẹn</button></p>` : todo.length ? `<p class="mut">Hôm nay em ôn xong rồi. Các câu còn lại sẽ tới hẹn sau.</p>` : ""}</div></div>
${all ? `<label class="f">Chương<select id="ch"><option value="">Tất cả chương (${all} câu)</option>${chs.filter(Boolean).map(c => `<option value="${c}" ${c === nbView.ch ? "selected" : ""}>${h(chName(c))} (${items.filter(x => x.ch === c).length})</option>`).join("")}</select></label>
<div class="chtabs"><button type="button" data-tab="todo" class="${nbView.tab === "todo" ? "on" : ""}">Cần ôn<small>${todo.length} câu</small></button><button type="button" data-tab="done" class="${nbView.tab === "done" ? "on" : ""}">Đã nắm<small>${done.length} câu</small></button></div>
${shown.length ? shown.map((x, i) => `<details class="ch"><summary><b>${h(x.from)} · câu ${+x.key.split(":")[2] + 1}</b><span class="tag ${mastered(x) ? "ok" : due(x) ? "warn" : ""}">${mastered(x) ? "Đã nắm" : due(x) ? "Đến hẹn" : "Hẹn " + dmyS(st(x).day)}</span></summary>${st(x).note ? `<p class="card">📝 ${h(st(x).note)}</p>` : ""}<div>${R(x.q.text)}</div><p><button class="btn" data-one="${i}">Làm lại câu này</button></p></details>`).join("") : `<p class="card mut">${nbView.tab === "done" ? "Chưa có câu nào. Làm đúng hai lần, cách nhau vài ngày, câu sẽ vào đây." : "Không còn câu nào cần ôn."}</p>`}` : ""}`;
      on("#go", "click", () => practise(ready.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(p => p[1])));
      on("[data-one]", "click", b => practise([shown[+b.dataset.one]]));
      on("[data-tab]", "click", b => { nbView.tab = b.dataset.tab; draw(); });
      const sel = main.querySelector("#ch"); if (sel) sel.onchange = () => { nbView.ch = sel.value; draw(); };
      window.scrollTo(0, 0);
    }
    draw();
  }

  // ===== DẠNG TOÁN =====
  // Giáo viên ghi \dang{...} trong đề TeX. Mức độ: đúng từ 80% là vững, từ 50% là cần luyện thêm, dưới nữa là yếu.
  const level = (ok, n) => ok / n >= .8 ? ["Vững", "ok"] : ok / n >= .5 ? ["Cần luyện thêm", "warn"] : ["Còn yếu", "no"];
  const tally = (m, q, ok) => { if (!q.dang) return; const x = m.get(q.dang) || { ok: 0, n: 0 }; x.n++; if (ok) x.ok++; m.set(q.dang, x); };
  const dangRow = (name, x, extra) => { const [t, c] = level(x.ok, x.n); return `<div class="dr"><div class="row sp"><b>${h(name)}</b><span class="tag ${c}">${t}</span></div>${meter(x.ok, x.n)}<div class="row sp"><small class="mut">Đúng ${x.ok}/${x.n} câu</small>${extra || ""}</div></div>`; };
  const dangLink = name => "#/dang/" + encodeURIComponent(name);
  const worst = m => [...m].sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
  // Bảng nhận xét ngay dưới điểm của một bài vừa nộp
  function dangBox(qs, per) {
    const m = new Map(); qs.forEach((q, i) => tally(m, q, per[i].ok));
    if (!m.size) return "";
    const st = A.stu();
    return `<div class="card"><h3>Nhận xét theo dạng</h3>${worst(m).map(([n, x]) => dangRow(n, x, st && x.ok < x.n ? `<a class="btn" href="${h(dangLink(n))}">Luyện dạng này</a>` : "")).join("")}</div>`;
  }
  // Ôn lại theo dạng ngay trong bài học: dạng yếu xếp trước, dưới 80% thì nhắc "nên ôn"
  function lessonDang(marks) {
    const m = new Map(); marks.forEach(([q, ok]) => tally(m, q, ok));
    if (!m.size) return "";
    return `<h2>Ôn theo từng dạng</h2><div class="card">${worst(m).map(([n, x]) => dangRow(n, x, `${x.ok / x.n < PASS ? `<span class="tag warn">Nên ôn</span>` : ""}<a class="btn" href="${h(dangLink(n))}">Luyện dạng này</a>`)).join("")}</div>`;
  }
  const lessonsDone = async () => (await progress()).done._les || {};
  const markLesson = async (id, on) => { const old = await lessonsDone(); await saveDone({ _les: Object.assign({}, old, { [id]: on }) }); };
  async function dangData() {
    const g = String(A.khoi()), uid = A.user().uid;
    const [subs, E, L, P, D] = await Promise.all([S.list("submissions", [["uid", uid]]), S.list("exams", [["published", true]]), S.list("lessons", [["published", true]]), progress(), drills()]);
    const m = new Map(), pool = new Map();
    const add = (q, k) => { if (!q.dang) return; const a = pool.get(q.dang) || []; a.push({ q, k }); pool.set(q.dang, a); };
    await Promise.all(E.filter(e => e.revealed && subs.some(s => s.examId === e.id && s.status === "done")).map(async e => {
      const l = L.find(x => x.id === e.lessonId); if (String(e.grade || (l && l.grade) || g) !== g) return;
      try { const [c, k] = await Promise.all([S.get("content", e.id), S.get("keys", e.id)]), p = T.grade(c.questions, k.keys, subs.find(x => x.examId === e.id).answers).per; c.questions.forEach((q, i) => { tally(m, q, p[i].ok); add(q, k.keys[i]); }); } catch (x) {}
    }));
    D.filter(d => gr(d) === g).forEach(d => {
      const wrong = (P.wrong || {})[d.id];
      d.questions.forEach((q, i) => { if (!d.keys[i]) return; add(q, d.keys[i]); if (wrong) tally(m, q, !wrong.includes(i)); });
    });
    return { m, pool };
  }
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(p => p[1]);
  async function dangPage(enc) {
    const { m, pool } = await dangData();
    if (enc) {
      let name = ""; try { name = decodeURIComponent(enc); } catch (e) {}
      return dangStudy(name, pool.get(name) || []);
    }
    const done = worst(m), fresh = [...pool.keys()].filter(n => !m.has(n)).sort((a, b) => a.localeCompare(b, "vi"));
    const go1 = n => pool.has(n) ? `<a class="btn" href="${h(dangLink(n))}">Luyện dạng này</a>` : "";
    main.innerHTML = `<h1>Dạng toán của em</h1>${!done.length && !fresh.length ? `<p class="card">Chưa có câu nào được ghi dạng. Khi ${h(C.goiLa)} thêm dạng, em sẽ thấy ở đây.</p>` : ""}
${done.length ? `<p class="mut">Dạng yếu xếp lên đầu.</p><div class="card">${done.map(([n, x]) => dangRow(n, x, go1(n))).join("")}</div>` : ""}
${fresh.length ? `<h2>Chưa làm</h2><div class="card">${fresh.map(n => `<div class="dr row sp"><b>${h(n)}</b>${go1(n)}</div>`).join("")}</div>` : ""}`;
  }
  // Ôn một dạng theo 3 bước: phương pháp, ví dụ mẫu, tự làm. Câu trong pool đều đã được phép xem đáp án.
  function dangStudy(name, all) {
    if (!all.length) { main.innerHTML = `<h1>${h(name || "Dạng toán")}</h1><p class="card">Dạng này chưa có câu luyện cho khối của em. Em báo ${h(C.goiLa)} nhé.</p><a class="btn" href="#/dang">Xem các dạng khác</a>`; return; }
    const pp = (all.find(x => x.q.pp) || { q: {} }).q.pp, w = { tn: 0, ds: 1, tln: 2 };
    const sample = all.find(x => x.k.sol && x.q.type === "tn") || all.find(x => x.k.sol);
    const step = (n, t, body) => `<section class="step"><h2><i>${n}</i> ${t}</h2>${body}</section>`;
    main.innerHTML = `<p><a href="#/dang">Tất cả dạng</a></p><h1>${h(name)}</h1>
${step(1, "Xem phương pháp", `<div class="card" id="pp">${pp ? R(pp) : `<span class="mut">Dạng này chưa ghi phương pháp. Em xem ví dụ mẫu bên dưới.</span>`}</div>`)}
${step(2, "Đọc ví dụ mẫu", sample ? `<div id="vd">${qHtml(sample.q, 0, undefined, sample.k)}</div>` : `<p class="card mut">Chưa có ví dụ có lời giải.</p>`)}
${step(3, "Em làm, web chấm", `<div class="card"><button type="button" class="pri" id="tl">Bắt đầu làm</button></div>`)}`;
    const title = main.querySelector("#vd h3"); if (title) title.textContent = "Ví dụ mẫu";
    on("#tl", "click", () => {
      const rest = all.length > 1 ? all.filter(x => x !== sample) : all, some = shuffle(rest).slice(0, 10).sort((a, b) => w[a.q.type] - w[b.q.type]);
      pane({ title: "Luyện dạng: " + name }, some.map(x => x.q), some.map(x => x.k), {}, new Set()); scrollTo(0, 0);
    });
  }
  // ===== TRÒ CHƠI: CÚ VƯỢT SÔNG =====
  // Đúng thì cú nhảy sang hòn đá kế, sai thì mất một tim. Không cộng XP để xếp hạng vẫn công bằng.
  const STONES = 8;
  async function river() {
    const g = String(A.khoi() || "12"), [D, P] = await Promise.all([drills(), progress()]);
    const pool = D.filter(d => gr(d) === g).flatMap(d => d.questions.map((q, i) => ({ q, k: d.keys[i] }))).filter(x => x.k && x.q.type === "tn")
      .concat((QUIZ[g] || []).map(([text, opts, a, sol]) => ({ q: { type: "tn", text, opts }, k: { a, sol } })));
    let best = (P.done || {})._river || 0;
    const start = () => {
      const deck = shuffle(pool); let at = 0, hearts = 3, n = 0;
      main.innerHTML = `<h1>Cú vượt sông</h1><p class="mut">Trả lời đúng ${STONES} câu để đưa cú qua bờ. Sai 3 câu là cú rơi xuống nước.</p><div class="river"><div class="row sp"><b id="hp"></b><span id="pos"></span></div><div class="water">${Array.from({ length: STONES + 1 }, (_, i) => `<i style="left:${3 + i * 85 / STONES}%"></i>`).join("")}<span class="me">${OWL}</span></div></div><div id="rq"></div>`;
      const hud = () => { main.querySelector("#hp").textContent = "❤️".repeat(hearts) + "🖤".repeat(3 - hearts); main.querySelector("#pos").textContent = `Đá ${at}/${STONES} · Kỷ lục ${best}`; main.querySelector(".me").style.left = 3 + at * 85 / STONES + "%"; };
      const over = async () => {
        const win = at >= STONES;
        if (at > best) { best = at; if (A.stu()) { P.done = Object.assign({}, P.done, { _river: best }); S.set("progress", A.user().uid, { done: P.done, wrong: P.wrong || {} }).catch(() => toast("Chưa lưu được kỷ lục.")); } }
        hud();
        main.querySelector("#rq").innerHTML = `<div class="card hero2">${OWL}<div><b>${win ? "🎉 Cú qua sông rồi!" : `💦 Cú rơi ở hòn đá thứ ${at}.`}</b><p><button class="btn pri" id="again">Chơi lại</button> <a class="btn" href="#/onlai">Sổ tay lỗi sai</a></p></div></div>`;
        if (win) confetti();
        on("#again", "click", start);
      };
      const ask = () => {
        if (at >= STONES || !hearts) return over();
        const x = deck[n++ % deck.length];
        main.querySelector("#rq").innerHTML = qHtml(x.q, n - 1);
        on("#rq input", "change", el => {
          const a = +el.value, right = a === x.k.a;
          if (right) at++; else hearts--;
          beep(right); hud();
          main.querySelector("#rq").innerHTML = qHtml(x.q, n - 1, a, x.k, { ok: right }) + `<p><button class="btn pri" id="nx">${at >= STONES || !hearts ? "Xem kết quả" : "Câu tiếp theo"}</button></p>`;
          on("#nx", "click", ask);
        });
      };
      hud(); ask();
    };
    start();
  }

  // ===== TRÒ CHƠI: ĐẤU TRƯỜNG TOÁN =====
  // Đua với 3 bạn máy: đúng +1, đúng trong 10 giây +1 nữa. Bạn máy chỉ là mô phỏng, không phải học sinh thật. Không cộng XP.
  const ROUNDS = 6, LIMIT = 20, FAST = 10;
  const BOTS = [["🐿️", "Máy Sóc", .55, .7], ["🐱", "Máy Mèo", .7, .45], ["🐢", "Máy Rùa", .85, .15]]; // [hình, tên, xác suất đúng, xác suất nhanh]
  // ----- Thách đấu bạn cùng khối: mỗi trận một câu đã học, đúng thắng sai, cùng đúng thì ai nhanh hơn thắng -----
  // duels/{id} = { a, aName, b, bName, grade, drill, qi, aOk, aMs, at, bOk?, bMs? }
  const GIAY = 60;
  const ket = (d, me) => {
    if (d.bOk == null) return null;
    const mine = d.a === me ? [d.aOk, d.aMs] : [d.bOk, d.bMs], other = d.a === me ? [d.bOk, d.bMs] : [d.aOk, d.aMs];
    if (mine[0] !== other[0]) return mine[0] ? 1 : -1;
    return !mine[0] || mine[1] === other[1] ? 0 : mine[1] < other[1] ? 1 : -1;
  };
  const caiDat = async () => Object.assign({ off: false, stage: 3 }, await S.get("site", "duel").catch(() => null));
  const giay = ms => num((ms / 1000).toFixed(1)) + " giây";
  async function gvDuel() {
    const c = await caiDat(); let L = [], loi = false;
    try { L = (await S.list("duels")).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 30); } catch (e) { loi = true; }
    main.innerHTML = `<h1>Đấu trường toán</h1>${loi ? `<p class="card said">Chưa đọc được dữ liệu trận đấu. Thầy thêm luật “duels” vào Firebase rồi bấm Publish.</p>` : ""}
<form class="card" id="cd">${ck("on", "Mở đấu trường cho học sinh", !c.off)}<label class="f">Cú đạt cấp nào mới được thách đấu<select name="stage">${GROW.map(([n, t], i) => `<option value="${i}" ${i === c.stage ? "selected" : ""}>${t} (${n} điểm lớn)</option>`).join("")}</select></label><button class="pri">Lưu</button></form>
<h2 class="sec">Trận gần đây</h2>${L.length ? `<div class="card">${L.map(d => `<div class="row sp"><span>${h(d.aName)} ⚔️ ${h(d.bName)}</span><span class="mut">${d.bOk == null ? "đang chờ" : ket(d, d.a) === 0 ? "hòa" : h(ket(d, d.a) > 0 ? d.aName : d.bName) + " thắng"}</span></div>`).join("")}</div>` : `<p class="card mut">Chưa có trận nào.</p>`}`;
    on("#cd", "submit", async (f, e) => { e.preventDefault(); await S.set("site", "duel", { off: !f.on.checked, stage: +f.stage.value }); toast("Đã lưu."); });
  }
  // Hỏi một câu có bấm giờ. t0 nhớ trên máy để tải lại trang không được tính lại giờ
  function hoi(box, x, khoa, xong) {
    let t0; try { t0 = +localStorage.getItem(khoa) || Date.now(); localStorage.setItem(khoa, t0); } catch (e) { t0 = Date.now(); }
    let closed = false;
    box.innerHTML = `<div class="card row sp"><b>⚔️ Trả lời đúng và nhanh</b><b class="tm"></b></div>${qHtml(x.q, 0)}`;
    const el = box.querySelector(".tm");
    const close = async a => {
      if (closed) return; closed = true; clearInterval(t);
      const ms = Math.min(Date.now() - t0, GIAY * 1000), ok = a === x.k.a && Date.now() - t0 <= (GIAY + 1) * 1000;
      beep(ok);
      try { await xong(ok, Math.round(ms)); try { localStorage.removeItem(khoa); } catch (e) {} }
      catch (e) { toast("Chưa gửi được, em kiểm tra mạng nhé."); }
    };
    const show = () => { const con = Math.max(0, GIAY - Math.floor((Date.now() - t0) / 1000)); el.textContent = "⏱ " + con + " giây"; if (!con) close(undefined); };
    const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); show(); }, 250);
    box.querySelectorAll("input").forEach(i => i.addEventListener("change", () => close(+i.value)));
    show();
  }
  async function thachDau(box, D, P) {
    if (!A.stu()) return;
    const c = await caiDat();
    if (!box.isConnected) return;
    if (c.off) return void (box.innerHTML = `<p class="card mut">⚔️ Đấu trường bạn bè đang tạm đóng.</p>`);
    const lv = stageOf(petOf(P.done).fed);
    if (lv < c.stage) return void (box.innerHTML = `<div class="card nuoi"><b>⚔️ Thách đấu bạn cùng khối</b><p>Mở khóa khi cú của em thành <b>${GROW[c.stage][1]}</b>. Cú đang là ${GROW[lv][1]}.</p><div class="row"><a class="btn pri" href="#/nuoicu">Chăm cú</a><a class="btn" href="#/chang">Làm chặng luyện</a></div></div>`);
    const me = A.user().uid, g = String(A.khoi() || "12");
    let R = [], L = [];
    try {
      const [r, x, y] = await Promise.all([S.list("rank"), S.list("duels", [["a", me]]), S.list("duels", [["b", me]])]);
      R = r; L = x.concat(y).sort((a, b) => (b.at || 0) - (a.at || 0));
    } catch (e) { return void (box.innerHTML = `<p class="card mut">⚔️ Đấu trường bạn bè chưa mở.</p>`); }
    if (!box.isConnected) return;
    const cau = d => { const dr = D.find(z => z.id === d.drill); return dr && dr.questions[d.qi] && { q: dr.questions[d.qi], k: dr.keys[d.qi] }; };
    const cho = L.filter(d => d.b === me && d.bOk == null && cau(d)), ban = R.filter(r => r.id !== me && String(r.grade) === g).sort((a, b) => a.name.localeCompare(b.name, "vi"));
    const dangCho = new Set(L.filter(d => d.a === me && d.bOk == null).map(d => d.b));
    const tran = L.filter(d => d.bOk != null), thang = tran.filter(d => ket(d, me) > 0).length;
    box.innerHTML = `<div class="card"><h2>⚔️ Thách đấu bạn cùng khối</h2><p class="mut">Mỗi trận một câu đã học. Đúng thắng sai, cùng đúng thì ai nhanh hơn thắng. Em đã thắng ${thang}/${tran.length} trận.</p>
${cho.map(d => `<div class="row sp loi"><span>🔔 <b>${h(d.aName)}</b> đang thách em</span><button type="button" class="pri" data-nhan="${d.id}">Nhận lời</button></div>`).join("")}
${ban.length && ban.every(r => dangCho.has(r.id)) ? `<p class="mut">Em đã thách hết các bạn cùng khối, chờ các bạn trả lời nhé.</p>` : ban.length ? `<form class="row" id="td"><select name="b" aria-label="Chọn bạn">${ban.map(r => `<option value="${h(r.id)}" ${dangCho.has(r.id) ? "disabled" : ""}>${h(r.name)} · ${h(r.lop)}${dangCho.has(r.id) ? " (đang chờ)" : ""}</option>`).join("")}</select><button class="pri">Thách đấu</button></form>` : `<p class="mut">Chưa có bạn nào cùng khối trên bảng xếp hạng.</p>`}
${L.length ? `<details><summary>Các trận của em</summary>${L.slice(0, 20).map(d => { const k = ket(d, me), ten = d.a === me ? d.bName : d.aName; return `<div class="row sp"><span>${h(ten)}</span><span class="tag ${k > 0 ? "ok" : k < 0 ? "no" : ""}">${k === null ? (d.a === me ? "Chờ bạn trả lời" : "Chờ em") : k > 0 ? "Thắng" : k < 0 ? "Thua" : "Hòa"}</span></div>`; }).join("")}</details>` : ""}</div><div id="tran"></div>`;
    const san = box.querySelector("#tran"), lai = () => thachDau(box, D, P);
    const bao = (d, k) => { box.querySelector("#tran").innerHTML = `<div class="card hero2">${OWL}<div><b>${k > 0 ? "🏆 Em thắng!" : k < 0 ? "Bạn thắng rồi, em phục thù nhé!" : "Hòa!"}</b><p>Em ${d.bOk ? "đúng" : "chưa đúng"} sau ${giay(d.bMs)}. ${h(d.aName)} ${d.aOk ? "đúng" : "chưa đúng"} sau ${giay(d.aMs)}.</p></div></div>`; if (k > 0) confetti(); };
    on("[data-nhan]", "click", b => {
      const d = L.find(z => z.id === b.dataset.nhan); b.closest(".loi").remove();
      hoi(san, cau(d), "duel_" + d.id, async (ok, ms) => { await S.set("duels", d.id, { bOk: ok, bMs: ms }); Object.assign(d, { bOk: ok, bMs: ms }); await lai(); bao(d, ket(d, me)); });
    });
    on("#td", "submit", (f, e) => {
      e.preventDefault();
      const ai = ban.find(r => r.id === f.elements.b.value); if (!ai || dangCho.has(ai.id)) return;
      // ưu tiên câu ở chặng em đã làm qua
      const all = D.filter(d => gr(d) === g).flatMap(d => d.questions.map((q, i) => ({ q, k: d.keys[i], drill: d.id, qi: i }))).filter(z => z.q.type === "tn" && z.k);
      const hoc = all.filter(z => (P.done || {})[z.drill]), x = shuffle(hoc.length ? hoc : all)[0];
      if (!x) return toast("Khối này chưa có câu trắc nghiệm nào trong chặng.");
      f.querySelector("button").disabled = true;
      hoi(san, x, "duel_moi_" + ai.id, async (ok, ms) => {
        await S.set("duels", null, { a: me, aName: A.prof().name, b: ai.id, bName: ai.name, grade: g, drill: x.drill, qi: x.qi, aOk: ok, aMs: ms, at: S.SV });
        toast("Đã gửi lời thách tới " + ai.name + "."); await lai();
      });
    });
  }
  async function arena() {
    if (A.user() && A.user().teacher) return gvDuel();
    const g = String(A.khoi() || "12"), [D, P] = await Promise.all([drills(), progress()]);
    const pool = D.filter(d => gr(d) === g).flatMap(d => d.questions.map((q, i) => ({ q, k: d.keys[i] }))).filter(x => x.k && x.q.type === "tn")
      .concat((QUIZ[g] || []).map(([text, opts, a, sol]) => ({ q: { type: "tn", text, opts }, k: { a, sol } })));
    let best = (P.done || {})._arena || 0, timer = 0;
    const start = () => {
      const deck = shuffle(pool).slice(0, ROUNDS), score = [0, 0, 0, 0]; let at = 0;
      main.innerHTML = `<h1>Đấu trường toán</h1><div id="banbe"></div><h2 class="sec">Luyện tốc độ với bạn máy</h2><p class="mut">${deck.length} câu, mỗi câu ${LIMIT} giây. Đúng được 1 điểm, đúng trong ${FAST} giây được thêm 1 điểm. Ba đối thủ là bạn máy.</p><div class="arena" id="board"></div><div class="card row sp"><b id="pos"></b><span class="clock" id="tm"></span></div><div id="rq"></div>`;
      const who = [["🦉", "Em"], ...BOTS];
      const board = gain => { main.querySelector("#board").innerHTML = who.map(([ic, n], i) => `<div class="${i ? "" : "you"}">${gain && gain[i] ? `<em>+${gain[i]}</em>` : ""}<span>${ic}</span><small>${n}</small><b>${score[i]}</b></div>`).join(""); };
      const over = () => {
        const top = Math.max(...score), win = score[0] === top, rank = 1 + score.filter(x => x > score[0]).length;
        if (score[0] > best) { best = score[0]; if (A.stu()) { P.done = Object.assign({}, P.done, { _arena: best }); S.set("progress", A.user().uid, { done: P.done, wrong: P.wrong || {} }).catch(() => toast("Chưa lưu được kỷ lục.")); } }
        main.querySelector("#pos").textContent = `Kỷ lục của em: ${best} điểm`; main.querySelector("#tm").textContent = "";
        main.querySelector("#rq").innerHTML = `<div class="card hero2">${OWL}<div><b>${win ? "🏆 Em đứng đầu đấu trường!" : `Em về thứ ${rank}.`}</b><p>Em được ${score[0]} điểm.</p><p><button class="btn pri" id="again">Đấu lại</button> <a class="btn" href="#/onlai">Sổ tay lỗi sai</a></p></div></div>`;
        if (win && score[0]) confetti();
        on("#again", "click", start);
      };
      // trận bạn bè nằm trên; bắt đầu chơi với bạn máy khi em bấm
      thachDau(main.querySelector("#banbe"), D, P).catch(() => {});
      const ask = () => {
        if (at >= deck.length) return over();
        const x = deck[at], t0 = Date.now(), n = at; let closed = false;
        main.querySelector("#pos").textContent = `Câu ${n + 1}/${deck.length}`; board();
        main.querySelector("#rq").innerHTML = qHtml(x.q, n);
        const left = () => Math.max(0, LIMIT - Math.floor((Date.now() - t0) / 1000));
        const show = () => { main.querySelector("#tm").textContent = "⏱ " + left() + " giây"; };
        const close = a => {
          if (closed) return; closed = true; clearInterval(timer);
          const right = a === x.k.a, fast = Date.now() - t0 <= FAST * 1000;
          const gain = [right ? 1 + (fast ? 1 : 0) : 0].concat(BOTS.map(([, , p, f]) => Math.random() < p ? 1 + (Math.random() < f ? 1 : 0) : 0));
          gain.forEach((v, i) => score[i] += v); at++; beep(right); board(gain);
          main.querySelector("#rq").innerHTML = qHtml(x.q, n, a, x.k, { ok: right }) + `<p><button class="btn pri" id="nx">${at >= deck.length ? "Xem kết quả" : "Câu tiếp theo"}</button></p>`;
          on("#nx", "click", ask);
        };
        show();
        clearInterval(timer);
        const el = main.querySelector("#tm");
        timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); show(); if (!left()) close(undefined); }, 250);
        on("#rq input", "change", input => close(+input.value));
      };
      board(); main.querySelector("#rq").innerHTML = `<p><button class="btn" id="bd">▶ Bắt đầu đua với bạn máy</button></p>`;
      on("#bd", "click", ask);
    };
    start();
  }

  // ===== NUÔI CÚ =====
  // Vàng kiếm từ việc học: 1 XP = 1 vàng, mỗi câu sai đã nắm lại +5, mỗi thẻ đã thuộc +2. Cú không đói, không chết.
  // Lưu ở progress.done._pet = { name, fed: điểm lớn, spent: vàng đã tiêu, own: {đồ đã mua}, wear: {đồ đang đeo} }
  const GROW = [[0, "Cú mới nở"], [100, "Cú con"], [300, "Cú tập bay"], [700, "Cú cử nhân"], [1500, "Cú thông thái"]];
  const FOOD = [["lua", "🌾", "Hạt lúa", 10, 10], ["banh", "🍪", "Bánh công thức", 30, 35], ["sua", "🥛", "Sữa thông minh", 60, 75]];
  const GEAR = [["no", "🎀", "Nơ đỏ", 80], ["kinh", "👓", "Kính tròn", 120], ["khan", "🧣", "Khăn ấm", 160]];
  const petOf = done => Object.assign({ name: "", fed: 0, spent: 0, own: {}, wear: {} }, (done || {})._pet);
  const goldOf = (P, D) => { const d = P.done || {}; return xpOf(P, D) + 5 * Object.values(d._nb || {}).filter(x => x.ok >= 2).length + 2 * Object.values(d._cards || {}).filter(Boolean).length - petOf(d).spent; };
  const stageOf = fed => { let i = 0; while (GROW[i + 1] && fed >= GROW[i + 1][0]) i++; return i; };
  function petSvg(stage, wear) {
    const cap = stage >= 3 ? `<path d="M60 12 100 28 60 44 20 28z" fill="#14224a"/><path d="M96 30v18" stroke="#f6b91a" stroke-width="3"/><circle cx="96" cy="50" r="4" fill="#f6b91a"/>` : `<path d="M30 46 34 20 52 36zM90 46 86 20 68 36z" fill="#2c6a59"/>`;
    const shell = stage === 0 ? `<path d="M22 92l10 8 9-9 10 10 9-10 10 10 9-10 10 9 9-8c0 20-17 30-38 30S22 112 22 92z" fill="#fff7e0" stroke="#e0cf9c" stroke-width="2"/>` : "";
    return `<svg class="owl pet${stage}" viewBox="0 0 120 124" role="img" aria-label="${GROW[stage][1]}">${stage === 4 ? `<circle cx="60" cy="66" r="56" fill="#ffe9a8" opacity=".6"/>` : ""}${stage >= 2 ? `<ellipse cx="20" cy="76" rx="11" ry="22" fill="#24574a" transform="rotate(18 20 76)"/><ellipse cx="100" cy="76" rx="11" ry="22" fill="#24574a" transform="rotate(-18 100 76)"/>` : ""}<ellipse cx="60" cy="72" rx="38" ry="40" fill="#2c6a59"/><ellipse cx="60" cy="86" rx="24" ry="22" fill="#f7e7c1"/><circle cx="45" cy="56" r="15" fill="#fff"/><circle cx="75" cy="56" r="15" fill="#fff"/><circle cx="47" cy="58" r="6" fill="#18302a"/><circle cx="73" cy="58" r="6" fill="#18302a"/><path d="M53 69h14l-7 10z" fill="#f6b91a"/>${cap}${wear.khan ? `<path d="M29 82q31 16 62 0l2 9q-33 17-66 0z" fill="#e4572e"/><path d="M76 92l10 22-11 3-7-22z" fill="#e4572e"/>` : ""}${wear.no ? `<path d="M60 92 44 84v18zM60 92l16-8v18z" fill="#c62828"/><circle cx="60" cy="92" r="5" fill="#8e1b1b"/>` : ""}${wear.kinh ? `<g fill="none" stroke="#14224a" stroke-width="3"><circle cx="45" cy="56" r="17"/><circle cx="75" cy="56" r="17"/></g>` : ""}${shell}</svg>`;
  }
  function pet(P, D) {
    const p = petOf(P.done), i = stageOf(p.fed), next = GROW[i + 1];
    return `<a class="card pet plain" href="#/nuoicu">${petSvg(i, p.wear)}<div><b>${h(p.name || GROW[i][1])}</b>${next ? meter(p.fed - GROW[i][0], next[0] - GROW[i][0]) : ""}<small class="mut">🪙 ${goldOf(P, D)} vàng · Bấm để chăm cú</small></div></a>`;
  }
  async function petPage() {
    const [P, D] = await Promise.all([progress(), drills()]);
    let saving = Promise.resolve();
    const save = val => {
      P.done = Object.assign({}, P.done, { _pet: val }); const done = P.done;
      saving = saving.then(() => S.set("progress", A.user().uid, { done, wrong: P.wrong || {} })).catch(() => toast("Chưa lưu được, em kiểm tra mạng nhé."));
    };
    const draw = say => {
      const p = petOf(P.done), gold = goldOf(P, D), i = stageOf(p.fed), next = GROW[i + 1], name = p.name || "Cú của em";
      const today = game(P).day === day(0);
      main.innerHTML = `<h1>Nuôi cú</h1>
<div class="card petroom"><p class="gold">🪙 <b id="gold">${gold}</b> vàng</p><div class="stagebox${say ? " hop" : ""}">${petSvg(i, p.wear)}</div><p class="say" aria-live="polite">${h(say || (today ? name + " vui lắm vì hôm nay em đã học." : name + " đang đợi em học một chặng."))}</p><h2>${h(name)}</h2><p class="mut">${GROW[i][1]}</p>${next ? meter(p.fed - GROW[i][0], next[0] - GROW[i][0]) + `<small class="mut">Còn ${next[0] - p.fed} điểm lớn nữa thành ${next[1]}</small>` : `<small class="mut">Cú đã lớn hết cỡ!</small>`}</div>
<h2>Cho cú ăn</h2><div class="shop">${FOOD.map(([id, ic, t, cost, up]) => `<button type="button" data-food="${id}" ${gold < cost ? "disabled" : ""}><span>${ic}</span><b>${t}</b><small>+${up} điểm lớn</small><em>🪙 ${cost}</em></button>`).join("")}</div>
<h2>Phụ kiện</h2><div class="shop">${GEAR.map(([id, ic, t, cost]) => `<button type="button" data-gear="${id}" ${!p.own[id] && gold < cost ? "disabled" : ""}><span>${ic}</span><b>${t}</b><em>${p.own[id] ? (p.wear[id] ? "Đang đeo · bấm để cất" : "Bấm để đeo") : "🪙 " + cost}</em></button>`).join("")}</div>
<h2>Đặt tên</h2><form class="card row" id="pn"><input name="n" maxlength="20" placeholder="Tên của cú" value="${h(p.name)}" aria-label="Tên của cú"><button class="pri">Lưu tên</button></form>
<div class="card"><b>Kiếm vàng bằng cách học</b><p class="mut">Mỗi XP ở chặng luyện được 1 vàng. Mỗi câu sai đã nắm lại được 5 vàng. Mỗi thẻ công thức đã thuộc được 2 vàng.</p><div class="row"><a class="btn pri" href="#/chang">Chơi chặng</a><a class="btn" href="#/onlai">Sửa câu sai</a><a class="btn" href="#/the">Lật thẻ</a></div></div>`;
      on("[data-food]", "click", b => {
        const [, , t, cost, up] = FOOD.find(f => f[0] === b.dataset.food), now = petOf(P.done);
        if (goldOf(P, D) < cost) return;
        save(Object.assign({}, now, { fed: now.fed + up, spent: now.spent + cost }));
        const grew = stageOf(now.fed + up) > stageOf(now.fed);
        draw(grew ? "🎉 Cú lớn rồi, thành " + GROW[stageOf(now.fed + up)][1] + "!" : "Ngon quá! Cảm ơn em về " + t.toLowerCase() + ".");
        if (grew) confetti();
      });
      on("[data-gear]", "click", b => {
        const id = b.dataset.gear, [, , t, cost] = GEAR.find(x => x[0] === id), now = petOf(P.done), had = now.own[id];
        if (!had && goldOf(P, D) < cost) return;
        save(Object.assign({}, now, { spent: now.spent + (had ? 0 : cost), own: Object.assign({}, now.own, { [id]: true }), wear: Object.assign({}, now.wear, { [id]: had ? !now.wear[id] : true }) }));
        draw(had ? "" : "Đẹp quá! Em vừa tặng cú " + t.toLowerCase() + ".");
      });
      on("#pn", "submit", (f, e) => { e.preventDefault(); save(Object.assign({}, petOf(P.done), { name: f.n.value.trim() })); draw("Từ nay tên mình là " + (f.n.value.trim() || "Cú") + " nhé!"); });
    };
    draw();
  }

  return { presetDang, openDang, missions, lessonDang, lessonsDone, markLesson, arena, petPage, dangBox, dangPage, river, notebook, roadmap, gvMap, noteOf, gvHome, gvStats, sample, gvSample, practice, planBox, bindPlan, cards, gvCards, overview, works, xpOf, board, landing, gvSite, path, drill, gvDrills, skillMap };
};
