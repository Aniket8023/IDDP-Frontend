/* IDDP core utilities. Everything hangs off window.IDDP (no modules, works with any static server). */
window.IDDP = window.IDDP || {};
(function (I) {
  I.$ = (s, r = document) => r.querySelector(s);
  I.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  I.esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  I.qs = (k) => new URLSearchParams(location.search).get(k);

  I.debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  I.uid = (p = "ID") => p + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

  I.now = () => new Date().toISOString();

  I.fmtDate = (d, withTime) => {
    if (!d) return "-";
    const x = new Date(d); if (isNaN(x)) return "-";
    const o = { day: "2-digit", month: "short", year: "numeric" };
    if (withTime) { o.hour = "2-digit"; o.minute = "2-digit"; }
    return x.toLocaleString("en-IN", o);
  };
  I.ago = (d) => {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago"; if (s < 2592000) return Math.floor(s / 86400) + " d ago";
    return I.fmtDate(d);
  };
  I.money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  I.num = (n) => Number(n || 0).toLocaleString("en-IN");
  I.pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  I.initials = (n) => String(n || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  I.sum = (arr, f) => arr.reduce((s, x) => s + (f ? f(x) : x), 0);
  I.groupCount = (arr, f) => arr.reduce((m, x) => { const k = f(x) ?? "Unknown"; m[k] = (m[k] || 0) + 1; return m; }, {});
  I.today = () => new Date().toISOString().slice(0, 10);
  I.fieldVals = (form) => Object.fromEntries(Array.from(new FormData(form).entries()).map(([k, v]) => [k, String(v).trim()]));

  I.download = (name, content, type = "text/plain") => {
    const b = new Blob([content], { type });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  I.csv = (rows) => rows.map((r) => r.map((c) => { const s = String(c ?? ""); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\n");
  I.parseCsv = (text) => {
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x !== "")) rows.push(row); row = []; }
      else cur += c;
    }
    row.push(cur); if (row.some((x) => x !== "")) rows.push(row);
    return rows;
  };

  /* Animated counters: any element with data-count="1234" */
  I.runCounters = (root = document) => {
    I.$$("[data-count]:not([data-done])", root).forEach((el) => {
      el.dataset.done = "1";
      const target = parseFloat(el.dataset.count) || 0, dec = parseInt(el.dataset.dec || 0, 10);
      const pre = el.dataset.pre || "", suf = el.dataset.suf || "", dur = 900, t0 = performance.now();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fmt = (v) => pre + v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (reduce) { el.textContent = fmt(target); return; }
      const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  };
  /* Animate progress bars: <i data-w="60"> */
  I.runBars = (root = document) => { requestAnimationFrame(() => requestAnimationFrame(() => I.$$("[data-w]:not([data-done])", root).forEach((el) => { el.dataset.done = "1"; el.style.width = el.dataset.w + "%"; }))); };
  /* Animate any counters / bars that appear later (tab switches, re-renders, modals). */
  I.autoAnimate = (root = document.body) => {
    let queued = false;
    new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; I.runCounters(document); I.runBars(document); }); }).observe(root, { childList: true, subtree: true });
  };
  /* Scroll reveal */
  I.reveal = () => {
    const els = I.$$(".reveal"); if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    els.forEach((e) => io.observe(e));
  };

  /* Theme */
  I.theme = {
    get() { return localStorage.getItem("iddp.theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); },
    set(t) { localStorage.setItem("iddp.theme", t); document.documentElement.dataset.theme = t; },
    toggle() { const n = I.theme.get() === "dark" ? "light" : "dark"; I.theme.set(n); return n; },
    init() { document.documentElement.dataset.theme = I.theme.get(); }
  };
  I.theme.init();
})(window.IDDP);
