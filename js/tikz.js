// Vẽ TikZ ngay trên máy giáo viên lúc Xem trước / Lưu (TikZJax). Học sinh chỉ xem hình SVG đã vẽ sẵn.
(function () {
  const RE = /\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g;
  const LIBS = "calc,angles,quotes,intersections,arrows.meta,patterns,decorations.markings,decorations.pathreplacing,positioning,through,backgrounds,shapes.geometric";
  const cache = {}; let ready = null, chain = Promise.resolve();
  function load() {
    if (location.protocol === "file:") return Promise.reject(new Error("Chỉ vẽ được hình khi web đã lên mạng (hoặc chạy qua máy chủ), không vẽ được khi mở thẳng file."));
    return ready || (ready = new Promise((ok, bad) => {
      const s = document.createElement("script"); s.src = "tikz/tikzjax.js"; s.onload = ok; s.onerror = () => { ready = null; bad(new Error("Không tải được thư mục tikz.")); }; document.head.appendChild(s);
    }));
  }
  function packages(c) {
    const p = { amsmath: "", amssymb: "" };
    if (/\\tkzTab/.test(c)) p["tkz-tab"] = "";
    if (/\\tkz(?!Tab)/.test(c)) p["tkz-euclide"] = "";
    if (/\{(semilog[xy]?|loglog)?axis\}/.test(c)) p.pgfplots = "";
    if (/tdplot/.test(c)) p["tikz-3dplot"] = "";
    return p;
  }
  async function draw(code) {
    await load();
    const box = document.createElement("div"); box.style.cssText = "position:absolute;left:-9999px;top:0";
    const s = document.createElement("script"); s.type = "text/tikz";
    s.dataset.texPackages = JSON.stringify(packages(code)); s.dataset.tikzLibraries = LIBS;
    s.dataset.addToPreamble = "\\def\\heva#1{\\left\\{\\begin{aligned}#1\\end{aligned}\\right.}\\def\\hoac#1{\\left[\\begin{aligned}#1\\end{aligned}\\right.}" + (window.CONFIG.tikzPreamble || "");
    s.textContent = code; box.appendChild(s); document.body.appendChild(box);
    try {
      for (let i = 0; i < 240; i++) {
        await new Promise(r => setTimeout(r, 250));
        const svg = box.querySelector("svg");
        if (svg && !svg.querySelector("animate, animateTransform")) return svg.outerHTML;
        if (box.querySelector("img")) break;
      }
      throw new Error(/[^\x00-\x7f]/.test(code) ? "hình có chữ tiếng Việt có dấu. Đổi thành không dấu, hoặc chèn hình bằng \\anh{…}." : "mã TikZ lỗi hoặc dùng gói chưa có.");
    } finally { box.remove(); }
  }
  // Vẽ lần lượt, mỗi mã chỉ vẽ một lần
  const one = code => cache[code] || (cache[code] = chain = chain.catch(() => {}).then(() => draw(code)).catch(e => { delete cache[code]; throw e; }));
  async function text(str, errors, label) {
    let out = String(str || "");
    for (const code of out.match(RE) || []) {
      try { const svg = await one(code); out = out.split(code).join("\\svg{" + btoa(unescape(encodeURIComponent(svg))) + "}"); }
      catch (e) { errors.push(label + ": " + e.message); }
    }
    return out;
  }
  async function apply(p) {
    const errors = [];
    for (let i = 0; i < p.questions.length; i++) {
      const q = p.questions[i], label = "Câu " + (i + 1);
      q.text = await text(q.text, errors, label);
      if (q.opts) for (let j = 0; j < q.opts.length; j++) q.opts[j] = await text(q.opts[j], errors, label);
      p.keys[i].sol = await text(p.keys[i].sol, errors, label);
    }
    return errors;
  }
  window.TikZ = { apply, text };
})();
