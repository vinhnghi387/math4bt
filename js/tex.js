// Đọc đề TeX (kiểu ex_test) thành câu hỏi, và hiển thị chữ + công thức
(function (g) {
  function group(s, i) { // s[i] == '{' -> [nội dung, vị trí sau '}']
    let d = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "\\") { j++; continue; }
      if (s[j] === "{") d++;
      else if (s[j] === "}" && --d === 0) return [s.slice(i + 1, j), j + 1];
    }
    throw new Error("Thiếu dấu } gần: " + s.slice(i, i + 40));
  }
  const ws = (s, i) => { while (i < s.length && /\s/.test(s[i])) i++; return i; };
  function args(s, i, max) {
    const out = [];
    i = ws(s, i);
    while (s[i] === "[") { i = s.indexOf("]", i) + 1; if (!i) throw new Error("Thiếu dấu ]"); i = ws(s, i); }
    while (out.length < max) { const k = ws(s, i); if (s[k] !== "{") break; const r = group(s, k); out.push(r[0]); i = r[1]; }
    return [out, i];
  }
  function cut(s, re, n) { // lấy lệnh đầu tiên khớp re ra khỏi s
    const m = re.exec(s); if (!m) return [s, null];
    const [a, e] = args(s, m.index + m[0].length, n);
    return [s.slice(0, m.index) + s.slice(e), a];
  }
  const stripTrue = o => ({ t: o.replace(/\\True\b\s*/g, "").trim(), ok: /\\True\b/.test(o) });
  const normAns = s => String(s == null ? "" : s).replace(/\$|\\,|\s/g, "").replace(/\{,\}/g, ",").replace(/,/g, ".").replace(/^\{(.*)\}$/, "$1").replace(/−/g, "-").replace(/^\+/, "");

  function parse(src) {
    src = src.replace(/\r/g, "").replace(/(^|[^\\])%.*$/gm, "$1");
    // \phuongphap{...}: phương pháp giải của dạng ghi gần nhất phía trên
    const pp = {};
    for (let p; (p = /\\phuongphap(?![a-zA-Z])\s*(?=\{)/.exec(src));) {
      const d = /[\s\S]*\\dang\s*\{([^{}]*)\}/.exec(src.slice(0, p.index)), [text, end] = group(src, p.index + p[0].length);
      if (d && d[1].trim()) pp[d[1].trim()] = text.trim();
      src = src.slice(0, p.index) + src.slice(end);
    }
    const re = /\\begin\{(?:ex|bt)\}(?:\[[^\]]*\])?|\\cau(?:tn|ds|tln)(?![a-zA-Z])/g;
    const marks = []; let m;
    while ((m = re.exec(src))) marks.push([m.index, re.lastIndex]);
    const qs = [], keys = [], warn = [];
    // \dang{Tên dạng}: ghi trong câu hoặc trên đầu một nhóm câu, các câu sau giữ dạng đó cho đến khi có \dang mới
    const dangIn = t => { let m, last = null; const r = /\\dang\s*\{([^{}]*)\}/g; while ((m = r.exec(t))) last = m[1].trim(); return last; };
    let dang = marks.length ? dangIn(src.slice(0, marks[0][0])) || "" : "";
    marks.forEach((mk, i) => {
      const n = i + 1;
      let s = src.slice(mk[1], i + 1 < marks.length ? marks[i + 1][0] : src.length);
      const parts = s.split(/\\end\{(?:ex|bt)\}|\\end\{document\}/);
      s = parts[0];
      let after = parts.length > 1 ? dangIn(parts.slice(1).join(" ")) : null;
      // \cautn không có \end: dòng \dang đứng cuối đoạn là của nhóm câu phía sau
      const tail = parts.length > 1 ? null : /\\dang\s*\{([^{}]*)\}\s*$/.exec(s);
      if (tail) { after = tail[1].trim(); s = s.slice(0, tail.index); }
      const own = dangIn(s); if (own !== null) dang = own;
      s = s.replace(/\\dang\s*\{[^{}]*\}/g, "");
      const mine = dang; if (after !== null) dang = after;
      try {
        let a, sol = "", q, k;
        [s, a] = cut(s, /\\loigiai(?![a-zA-Z])/, 1); if (a) sol = (a[0] || "").trim();
        [s, a] = cut(s, /\\choiceTF[a-zA-Z]*/, 4);
        if (a) { const o = a.map(stripTrue); if (o.length !== 4) throw new Error("cần đủ 4 ý"); q = { type: "ds", opts: o.map(x => x.t) }; k = { a: o.map(x => x.ok) }; }
        if (!q) { [s, a] = cut(s, /\\choice(?![a-zA-Z])/, 4);
          if (a) { const o = a.map(stripTrue); if (o.length !== 4) throw new Error("cần đủ 4 phương án"); const r = o.filter(x => x.ok).length; if (r !== 1) throw new Error("phải có đúng 1 phương án \\True (đang có " + r + ")"); q = { type: "tn", opts: o.map(x => x.t) }; k = { a: o.findIndex(x => x.ok) }; } }
        if (!q) { [s, a] = cut(s, /\\shortans(?![a-zA-Z])/, 1);
          if (a) { const v = normAns(a[0]); if (!v) throw new Error("đáp án trả lời ngắn đang trống"); q = { type: "tln" }; k = { a: v }; } }
        if (!q) throw new Error("không thấy \\choice, \\choiceTF hay \\shortans");
        s = s.trim();
        if (s[0] === "{") { const r = group(s, 0); s = r[0] + " " + s.slice(r[1]); } // dạng \cautn{...}
        if (/\\includegraphics|\\begin\{tabvar\}/.test(s + q.opts + sol)) warn.push("Câu " + n + ": web không vẽ được \\includegraphics và tabvar. Dùng \\anh{đường dẫn ảnh} hoặc tkz-tab.");
        q.text = s.trim(); if (mine) q.dang = mine; k.sol = sol; qs.push(q); keys.push(k);
      } catch (e) { warn.push("Câu " + n + " bị bỏ qua: " + e.message); }
    });
    if (!marks.length) warn.push("Không tìm thấy câu nào. Mỗi câu bắt đầu bằng \\begin{ex} (hoặc \\cautn, \\cauds, \\cautln).");
    qs.forEach(q => { if (pp[q.dang]) { q.pp = pp[q.dang]; delete pp[q.dang]; } });
    // Xếp theo 3 phần của đề thi
    const idx = qs.map((_, i) => i), w = { tn: 0, ds: 1, tln: 2 };
    idx.sort((x, y) => w[qs[x].type] - w[qs[y].type] || x - y);
    return { questions: idx.map(i => qs[i]), keys: idx.map(i => keys[i]), warn };
  }

  // Thang điểm đề tốt nghiệp môn Toán: TN 0,25; Đ/S 0,1-0,25-0,5-1; TLN 0,5. Quy về thang 10.
  function grade(qs, keys, ans) {
    let got = 0, max = 0; const per = [];
    qs.forEach((q, i) => {
      const k = keys[i].a, a = (ans || {})[i]; let p = 0, full;
      if (q.type === "tn") { full = .25; if (a === k) p = full; }
      else if (q.type === "ds") { full = 1; const c = k.filter((v, j) => a && a[j] === v).length; p = [0, .1, .25, .5, 1][c]; }
      else { full = .5; const v = normAns(a); if (v !== "" && (v === k || (isFinite(v) && isFinite(k) && Number(v) === Number(k)))) p = full; }
      got += p; max += full; per.push({ p, full, ok: p === full });
    });
    return { score: max ? Math.round(got / max * 1000) / 100 : 0, per, right: per.filter(x => x.ok).length };
  }

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MACROS = { "\\heva": "\\begin{cases}#1\\end{cases}", "\\hoac": "\\left[\\begin{aligned}#1\\end{aligned}\\right.", "\\True": "", "\\break": "" };
  function math(t, d) {
    if (!g.katex) return "<code>" + esc(t) + "</code>";
    try { return g.katex.renderToString(t, { displayMode: d, throwOnError: false, macros: Object.assign({}, MACROS) }); }
    catch (e) { return "<code>" + esc(t) + "</code>"; }
  }
  // Chỉ giữ các thẻ vẽ hình, bỏ mọi thứ có thể chạy mã
  const OK = /^(svg|g|path|text|tspan|defs|clippath|use|line|rect|circle|ellipse|polygon|polyline|pattern|lineargradient|radialgradient|stop|marker|mask|title|symbol)$/i;
  function safeSvg(b64) {
    try {
      const doc = new DOMParser().parseFromString(decodeURIComponent(escape(atob(b64))), "image/svg+xml"), root = doc.documentElement;
      if (root.localName !== "svg") return "";
      [root, ...root.querySelectorAll("*")].forEach(el => {
        if (!OK.test(el.localName)) return el.remove();
        [...el.attributes].forEach(a => { if (/^on/i.test(a.name) || (/href$/i.test(a.name) && a.value[0] !== "#") || /javascript:|url\((?!['"]?#)/i.test(a.value)) el.removeAttributeNode(a); });
      });
      root.setAttribute("class", "fig"); root.setAttribute("role", "img"); root.setAttribute("aria-label", "Hình vẽ");
      root.style.overflow = "visible";
      return '<div class="draw">' + new XMLSerializer().serializeToString(root) + "</div>";
    } catch (e) { return ""; }
  }
  function render(s) {
    s = String(s || ""); const keep = [], put = h => "\u0001" + (keep.push(h) - 1) + "\u0002";
    s = s.replace(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g, () => put('<span class="nofig">[Hình TikZ chưa vẽ]</span>'));
    s = s.replace(/\\svg\{([A-Za-z0-9+\/=]+)\}/g, (_, b) => put(safeSvg(b)));
    s = s.replace(/\\(?:begin|end)\{center\}/g, "");
    s = s.replace(/\\anh\{([^{}]+)\}/g, (_, u) => /^(https:\/\/|[\w.\-\/]+$)/.test(u.trim()) ? put('<img class="fig" loading="lazy" alt="Hình minh họa" src="' + esc(u.trim()) + '">') : "");
    s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a, b) => put(math(a || b, true)));
    s = s.replace(/\$((?:\\\$|[^$])+?)\$|\\\(([\s\S]+?)\\\)/g, (_, a, b) => put(math(a || b, false)));
    s = esc(s);
    s = s.replace(/\\(?:immini|centerline)(?:\[[^\]]*\])?/g, "");
    s = s.replace(/\\(?:textbf|bf)\{([^{}]*)\}/g, "<b>$1</b>").replace(/\\(?:textit|emph)\{([^{}]*)\}/g, "<i>$1</i>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    s = s.replace(/\\begin\{(itemize|enumerate|listEX|enumEX)\}(?:\[[^\]]*\])?(?:\{[^}]*\})?/g, "<ul>").replace(/\\end\{(itemize|enumerate|listEX|enumEX)\}/g, "</ul>").replace(/\\item\b/g, "<li>");
    s = s.replace(/\\\\|\\par\b|\n\s*\n/g, "<br>").replace(/\\(?:noindent|allowdisplaybreaks|centering)\b/g, "").replace(/[{}]/g, "").replace(/\n(?=[^<])/g, "\n");
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[+i]);
  }
  g.TeX = { parse, grade, render, esc, normAns };
  if (typeof module !== "undefined") module.exports = g.TeX;
})(typeof window !== "undefined" ? window : globalThis);
