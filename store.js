// Kho dữ liệu: Firebase khi đã cấu hình, nếu chưa thì lưu tạm trên máy (chạy thử)
(function () {
  const C = window.CONFIG, demo = !C.firebase.apiKey;
  const SV = "__server_time__";
  if (demo) {
    let mem = {}, me = null, cb;
    try { mem = JSON.parse(localStorage.getItem("lms-demo2") || "null") || window.SEED(); } catch (e) { mem = window.SEED(); }
    const save = () => { try { localStorage.setItem("lms-demo2", JSON.stringify(mem)); } catch (e) {} };
    const cp = o => JSON.parse(JSON.stringify(o));
    const fix = d => { d = cp(d); for (const k in d) if (d[k] === SV) d[k] = Date.now(); return d; };
    const U = { gv: { uid: "gv", email: C.emailGiaoVien, name: "Giáo viên", teacher: true }, hs: { uid: "hs1", email: "an@example.com", name: "Học sinh An", teacher: false } };
    window.Store = {
      demo, SV, now: () => Date.now(),
      onUser(f) { cb = f; f(me); },
      login(r) { me = U[r === "gv" ? "gv" : "hs"]; cb(me); }, logout() { me = null; cb(null); },
      async list(c, w) { return Object.entries(mem[c] || {}).map(([id, d]) => Object.assign({ id }, cp(d))).filter(d => (w || []).every(([k, v]) => d[k] === v)); },
      async get(c, id) { const d = (mem[c] || {})[id]; return d ? Object.assign({ id }, cp(d)) : null; },
      async set(c, id, d) { mem[c] = mem[c] || {}; id = id || "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); mem[c][id] = Object.assign(mem[c][id] || {}, fix(d)); save(); return id; },
      async del(c, id) { if (mem[c]) delete mem[c][id]; save(); }
    };
    return;
  }
  firebase.initializeApp(C.firebase);
  const db = firebase.firestore(), au = firebase.auth();
  const inn = d => { d = Object.assign({}, d); for (const k in d) if (d[k] === SV) d[k] = firebase.firestore.FieldValue.serverTimestamp(); return d; };
  const out = s => { const d = Object.assign({ id: s.id }, s.data({ serverTimestamps: "estimate" })); for (const k in d) if (d[k] && d[k].toMillis) d[k] = d[k].toMillis(); return d; };
  window.Store = {
    demo, SV, now: () => Date.now(),
    onUser(f) { au.onAuthStateChanged(u => f(u ? { uid: u.uid, email: u.email, name: u.displayName || "", teacher: (u.email || "").toLowerCase() === C.emailGiaoVien.toLowerCase() } : null)); },
    async login() { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); await au.signInWithPopup(p); },
    logout: () => au.signOut(),
    async list(c, w) { let q = db.collection(c); (w || []).forEach(([k, v]) => q = q.where(k, "==", v)); return (await q.get()).docs.map(out); },
    async get(c, id) { const s = await db.collection(c).doc(id).get(); return s.exists ? out(s) : null; },
    async set(c, id, d) { const r = id ? db.collection(c).doc(id) : db.collection(c).doc(); await r.set(inn(d), { merge: true }); return r.id; },
    del: (c, id) => db.collection(c).doc(id).delete()
  };
})();
