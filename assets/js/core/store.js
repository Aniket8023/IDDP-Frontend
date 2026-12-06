/* IDDP data layer: seeds /data/*.json into localStorage on first run, then all reads/writes go through here. */
(function (I) {
  const DATA_VERSION = "2026.1";
  const PREFIX = "iddp.db.";
  const SEEDS = ["users", "ncrs", "products", "cases", "rules", "policies", "access-codes", "notifications", "audit", "recovery", "esg", "lookups", "imports"];

  // Site root, computed from this script's own URL (works from any page depth).
  const me = (document.currentScript && document.currentScript.src) || "";
  const ROOT = me.replace(/assets\/js\/core\/store\.js.*$/, "");
  I.ROOT = ROOT;
  I.url = (p) => ROOT + p;

  let ready = null;
  const key = (n) => PREFIX + n;
  const read = (n, fallback) => { try { const v = localStorage.getItem(key(n)); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
  const write = (n, v) => localStorage.setItem(key(n), JSON.stringify(v));

  const S = I.store = {
    ready() { return ready || (ready = S._init()); },

    async _init() {
      if (location.protocol === "file:") { S._fileBanner(); throw new Error("file:// protocol: JSON cannot be loaded"); }
      if (localStorage.getItem("iddp.version") === DATA_VERSION) return true;
      await S.seed();
      return true;
    },

    async seed() {
      const out = await Promise.all(SEEDS.map(async (n) => {
        const r = await fetch(ROOT + "data/" + n + ".json", { cache: "no-store" });
        if (!r.ok) throw new Error("Cannot load data/" + n + ".json (" + r.status + ")");
        return [n, await r.json()];
      }));
      out.forEach(([n, data]) => {
        if (n === "users" && Array.isArray(data)) data = data.map((u) => { if (u.password) { u.pwHash = I.auth ? I.auth.hash(u.password) : u.password; delete u.password; } return u; });
        write(n, data);
      });
      localStorage.setItem("iddp.version", DATA_VERSION);
    },

    async reset() {
      Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) || k === "iddp.version" || k === "iddp.session").forEach((k) => localStorage.removeItem(k));
      ready = null; await S.ready();
    },

    /* collections (arrays) */
    all(n) { return read(n, []); },
    get(n, id) { return S.all(n).find((x) => x.id === id) || null; },
    find(n, fn) { return S.all(n).filter(fn); },
    save(n, arr) { write(n, arr); return arr; },
    insert(n, item, atStart = true) { const a = S.all(n); atStart ? a.unshift(item) : a.push(item); write(n, a); return item; },
    update(n, id, patch) {
      const a = S.all(n); const i = a.findIndex((x) => x.id === id); if (i < 0) return null;
      a[i] = typeof patch === "function" ? patch(a[i]) || a[i] : Object.assign(a[i], patch); write(n, a); return a[i];
    },
    remove(n, id) { write(n, S.all(n).filter((x) => x.id !== id)); },

    /* single-object collections (lookups, recovery, esg) */
    doc(n) { return read(n, {}); },
    saveDoc(n, v) { write(n, v); return v; },

    nextNcrId() {
      const yr = new Date().getFullYear(); const max = S.all("ncrs").reduce((m, x) => Math.max(m, parseInt(String(x.id).split("-")[2], 10) || 0), 0);
      return `NCR-${yr}-${String(max + 1).padStart(4, "0")}`;
    },

    _fileBanner() {
      document.addEventListener("DOMContentLoaded", () => {
        const d = document.createElement("div");
        d.style.cssText = "position:fixed;inset:0;z-index:999;background:#071a2e;color:#fff;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif";
        d.innerHTML = '<div style="max-width:560px;line-height:1.6"><h2>Please serve this folder over HTTP</h2><p>IDDP loads its data from <code>/data/*.json</code>, and browsers block <code>fetch()</code> on <code>file://</code> pages.</p><p>Run one of these in the project folder, then open the printed address:</p><pre style="background:#0b2742;padding:14px;border-radius:10px;overflow:auto">python -m http.server 5500\n# then browse to http://localhost:5500</pre><p style="opacity:.7">Or use the VS Code &ldquo;Live Server&rdquo; extension.</p></div>';
        document.body.appendChild(d);
      });
    }
  };
})(window.IDDP);
