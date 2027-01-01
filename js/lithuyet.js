// Trình bày lí thuyết: chữ gõ thường hoặc dán từ TeX đều thành các khung theo từng phần, từng dạng
(function (g) {
  const KIND = [
    ["dang", /^Dạng(\s+(toán\s*)?\d+)?\s*[.:]/i, "🎯"],
    ["dn", /^Định nghĩa/i, "📘"], ["dl", /^(Định lí|Định lý|Tính chất|Hệ quả|Bổ đề)/i, "📐"],
    ["ct", /^Công thức/i, "🧮"], ["pp", /^(Phương pháp|Cách giải|Các bước)/i, "🧭"],
    ["vd", /^(Ví dụ|VD\s*\d)/i, "✏️"], ["lg", /^(Lời giải|Giải\s*[.:])/i, "✅"], ["cy", /^(Chú ý|Lưu ý|Nhận xét|Ghi nhớ)/i, "💡"]
  ];
  const ENV = { dn: "Định nghĩa", dinhnghia: "Định nghĩa", dl: "Định lí", dinhli: "Định lí", tc: "Tính chất", tinhchat: "Tính chất", hq: "Hệ quả", bode: "Bổ đề", vd: "Ví dụ", vidu: "Ví dụ", note: "Chú ý", chuy: "Chú ý", nx: "Nhận xét", nhanxet: "Nhận xét", pp: "Phương pháp", phuongphap: "Phương pháp" };
  const envRe = new RegExp("\\\\begin\\{(" + Object.keys(ENV).join("|") + ")\\}(?:\\[([^\\]]*)\\])?", "g");
  const endRe = new RegExp("\\\\end\\{(" + Object.keys(ENV).join("|") + ")\\}", "g");
  // Đưa các lệnh TeX hay dùng về dạng "mỗi tiêu đề một dòng"
  const plain = s => String(s || "").replace(/\r/g, "").replace(/(^|[^\\])%.*$/gm, "$1")
    .replace(/\\(?:sub)*section\*?\{([^{}]*)\}/g, "\n## $1\n")
    .replace(/\\dang\s*\{([^{}]*)\}/g, "\nDạng: $1\n")
    .replace(envRe, (_, e, t) => "\n" + ENV[e] + "." + (t ? " " + t : "") + "\n")
    .replace(endRe, "\n@@het\n")
    .replace(/\\loigiai\s*\{/g, "\nLời giải.\n{");
  function parts(src) {
    const out = []; let cur = { k: "", head: "", body: [] };
    const push = () => { if (cur.head || cur.body.join("").trim()) out.push(cur); };
    let math = false; // đang ở giữa $$…$$ hoặc \[…\] thì không cắt
    plain(src).split("\n").forEach(line => {
      const t = line.trim().replace(/^\*\*(.+?)\*\*/, "$1").replace(/^\\(?:textbf|bf)\{([^{}]*)\}/, "$1");
      let hit = null;
      if (!math) {
        if (t === "@@het") { push(); cur = { k: "", head: "", body: [] }; return; }
        if (/^##\s+/.test(t)) { push(); cur = { k: "muc", head: t.replace(/^##\s+/, ""), body: [] }; return; }
        hit = KIND.find(x => x[1].test(t));
      }
      if (hit) {
        push();
        // "Định nghĩa. Nội dung…": phần trước dấu chấm/hai chấm đầu tiên (ngoài công thức) làm tiêu đề
        const m = /^([^.:$\\]{2,40})[.:]\s*(.*)$/.exec(t), head = m ? m[1] : t, rest = m ? m[2] : "";
        cur = hit[0] === "dang" ? { k: "dang", icon: hit[2], head: t.replace(/[.:]\s*$/, ""), body: [] } : { k: hit[0], icon: hit[2], head: head.trim(), body: rest ? [rest] : [] };
      } else cur.body.push(line);
      if (((line.match(/\$\$/g) || []).length) % 2) math = !math;
      if (/\\\[/.test(line) && !/\\\]/.test(line)) math = true; else if (/\\\]/.test(line)) math = false;
    });
    push();
    return out;
  }
  function html(src) {
    if (!String(src || "").trim()) return "";
    const R = g.TeX.render, E = g.TeX.esc, P = parts(src);
    let n = 0;
    const dang = P.filter(p => p.k === "dang");
    const toc = dang.length > 1 ? `<div class="lt-toc" role="navigation" aria-label="Các dạng trong bài">${dang.map((p, i) => `<button type="button" data-den="dang${i + 1}">${R(p.head)}</button>`).join("")}</div>` : "";
    return toc + P.map(p => {
      const body = R(p.body.join("\n").replace(/^\s*\{|\}\s*$/g, m => p.k === "lg" ? "" : m).trim());
      if (p.k === "muc") return `<h2 class="lt-muc">${R(p.head)}</h2>${body ? `<div class="lt-txt">${body}</div>` : ""}`;
      if (!p.k) return `<div class="lt-txt">${body}</div>`;
      const id = p.k === "dang" ? ` id="dang${++n}"` : "";
      return `<section class="lt-box lt-${E(p.k)}"${id}><h3><i aria-hidden="true">${p.icon}</i>${R(p.head)}</h3>${body ? `<div class="lt-txt">${body}</div>` : ""}</section>`;
    }).join("");
  }
  g.LiThuyet = { parts, html };
  if (typeof module !== "undefined") module.exports = g.LiThuyet;
})(typeof window !== "undefined" ? window : globalThis);
