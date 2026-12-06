/* UI building blocks: badges, KPI tiles, tables, modals, toasts, tabs, form fields. */
(function (I) {
  const { $, $$, esc, icon } = { $: I.$, $$: I.$$, esc: I.esc, icon: I.icon };
  const U = I.ui = {};

  /* ---------- badges ---------- */
  const MAP = {
    status: { Initialized: "b-info", Rework: "b-warn", Repair: "b-violet", Scrap: "b-danger", Closed: "b-ok" },
    sev: { Low: "b-ok", Medium: "b-info", High: "b-warn", Critical: "b-danger" },
    stage: { "Reported": "b-info", "Under Investigation": "b-violet", "RCA Complete": "b-accent", "Recommendation Ready": "b-accent", "Pending Approval": "b-warn", "Approved": "b-ok", "Rejected": "b-danger", "Executing": "b-violet", "Closed": "b-ok" },
    user: { Approved: "b-ok", Pending: "b-warn", Rejected: "b-danger", Suspended: "b-danger" },
    act: { Pending: "b-warn", "In Progress": "b-info", Completed: "b-ok", Closed: "b-ok", Delayed: "b-danger" },
    prio: { Low: "b-ok", Normal: "b-info", High: "b-warn", Urgent: "b-danger" },
    gen: { Active: "b-ok", Expired: "b-danger", Revoked: "b-danger", Planned: "b-info", Validated: "b-ok", Rejected: "b-danger", Pending: "b-warn", "Pending Approval": "b-warn", Approved: "b-ok", Open: "b-warn", Done: "b-ok", Reusable: "b-ok", "Not Reusable": "b-danger", Draft: "b-info" }
  };
  U.badge = (text, kind = "gen", pulse) => `<span class="badge ${MAP[kind]?.[text] || ""} ${pulse ? "pulse" : ""}">${esc(text)}</span>`;
  U.status = (s) => U.badge(s, "status");
  U.sev = (s) => U.badge(s, "sev");
  U.stage = (s) => U.badge(s, "stage", s === "Pending Approval");

  /* ---------- KPI tile ---------- */
  U.kpi = ({ label, value, icon: ic, color = "", sub = "", prefix = "", suffix = "", dec = 0, href }) => {
    const num = typeof value === "number";
    const body = `<div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon">${icon(ic || "chart")}</span></div>
      <div class="kpi-value" ${num ? `data-count="${value}" data-pre="${esc(prefix)}" data-suf="${esc(suffix)}" data-dec="${dec}"` : ""}>${num ? "0" : esc(value)}</div>
      <div class="kpi-sub">${sub}</div>`;
    return href ? `<a class="card kpi hover c-${color}" href="${href}" style="text-decoration:none;color:inherit">${body}</a>` : `<div class="card kpi c-${color}">${body}</div>`;
  };

  U.empty = (title = "Nothing to show", text = "", ic = "inbox", action = "") => `<div class="empty">${icon(ic)}<h4>${esc(title)}</h4><p>${text}</p>${action}</div>`;
  U.pageHead = ({ eyebrow, title, subtitle, actions = "", crumbs = [] }) => `
    <div class="page-head page-in"><div>
      ${crumbs.length ? `<div class="crumbs">${crumbs.map((c) => c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : `<span>${esc(c.label)}</span>`).join(" / ")}</div>` : ""}
      ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ""}<h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ""}</div>
      <div class="flex gap-2 wrap">${actions}</div></div>`;

  /* ---------- form fields ---------- */
  U.field = (f) => {
    const id = "f_" + f.name, req = f.required ? '<span class="req">*</span>' : "";
    const attrs = `name="${f.name}" id="${id}" ${f.required ? "required" : ""} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ""} ${f.attrs || ""}`;
    let ctrl;
    if (f.type === "select") {
      ctrl = `<select class="select" ${attrs}><option value="">${esc(f.placeholderOption || "Select " + (f.label || "").toLowerCase())}</option>${(f.options || []).map((o) => { const v = typeof o === "object" ? o.value : o, l = typeof o === "object" ? o.label : o; return `<option value="${esc(v)}" ${String(f.value) === String(v) ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>`;
    } else if (f.type === "textarea") {
      ctrl = `<textarea class="textarea" ${attrs} ${f.max ? `maxlength="${f.max}"` : ""}>${esc(f.value || "")}</textarea>`;
    } else {
      ctrl = `<input class="input" type="${f.type || "text"}" ${attrs} value="${esc(f.value ?? "")}" ${f.max ? `maxlength="${f.max}"` : ""}>`;
    }
    return `<div class="field ${f.full ? "full" : ""}"><label for="${id}">${esc(f.label)} ${req}</label>${ctrl}${f.hint ? `<span class="hint">${f.hint}</span>` : ""}<span class="err" role="alert"></span></div>`;
  };
  U.fields = (arr) => arr.map(U.field).join("");
  U.options = (arr, sel) => arr.map((o) => `<option ${o === sel ? "selected" : ""}>${esc(o)}</option>`).join("");

  /* ---------- toast ---------- */
  U.toast = (msg, type = "ok", title) => {
    let box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const t = document.createElement("div"); t.className = "toast " + type;
    const ic = { ok: "check-circle", err: "x-circle", warn: "alert", info: "info" }[type] || "info";
    t.setAttribute("role", type === "err" ? "alert" : "status");
    t.innerHTML = `<span class="toast-ic text-${type === "err" ? "danger" : type === "warn" ? "warn" : type === "info" ? "info" : "ok"}">${icon(ic)}</span><div class="toast-body"><strong>${esc(title || { ok: "Success", err: "Error", warn: "Attention", info: "Notice" }[type] || "")}</strong><small>${esc(msg)}</small></div><button class="toast-x" aria-label="Dismiss">${icon("x")}</button><i class="toast-bar"></i>`;
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    let timer; const kill = () => { clearTimeout(timer); t.classList.add("out"); setTimeout(() => t.remove(), 300); };
    const dur = type === "err" ? 6000 : 4200; t.style.setProperty("--dur", dur + "ms"); timer = setTimeout(kill, dur);
    t.querySelector(".toast-x").addEventListener("click", kill);
    t.addEventListener("mouseenter", () => { clearTimeout(timer); t.classList.add("hold"); }); t.addEventListener("mouseleave", () => { t.classList.remove("hold"); timer = setTimeout(kill, 1800); });
  };

  /* ---------- modal ---------- */
  U.modal = ({ title, body, buttons = [], size = "", onOpen }) => {
    const ov = document.createElement("div"); ov.className = "overlay"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `<div class="modal ${size}"><div class="modal-head"><h3>${title}</h3><button class="btn btn-ghost btn-icon" data-x aria-label="Close">${icon("x")}</button></div><div class="modal-body"></div>${buttons.length ? '<div class="modal-foot"></div>' : ""}</div>`;
    const bodyEl = $(".modal-body", ov); if (typeof body === "string") bodyEl.innerHTML = body; else bodyEl.appendChild(body);
    const api = { el: ov, body: bodyEl, close() { ov.remove(); document.removeEventListener("keydown", esc_); document.body.style.overflow = ""; } };
    const esc_ = (e) => { if (e.key === "Escape") api.close(); };
    document.addEventListener("keydown", esc_);
    $("[data-x]", ov).onclick = api.close;
    ov.addEventListener("mousedown", (e) => { if (e.target === ov) api.close(); });
    const foot = $(".modal-foot", ov);
    buttons.forEach((b) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn " + (b.cls || "btn-secondary"); btn.innerHTML = b.label;
      btn.onclick = async () => { const r = b.onClick ? await b.onClick(api, btn) : undefined; if (r !== false) api.close(); };
      foot.appendChild(btn);
    });
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const first = $("input,select,textarea", bodyEl); if (first) first.focus({ preventScroll: true }); else { const b = $(".modal-foot .btn:last-child", ov); b && b.focus({ preventScroll: true }); }
    onOpen && onOpen(api);
    return api;
  };

  U.confirm = (title, message, { ok = "Confirm", danger = false } = {}) => new Promise((res) => {
    let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    const m = U.modal({ title, body: `<p>${message}</p>`, buttons: [{ label: "Cancel", onClick: () => fin(false) }, { label: ok, cls: danger ? "btn-danger" : "", onClick: () => fin(true) }] });
    const obs = new MutationObserver(() => { if (!document.body.contains(m.el)) { fin(false); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
  });

  /* Sign-out with confirmation (used by the app shell and the landing page). */
  I.confirmLogout = async () => {
    const u = I.auth && I.auth.current();
    if (await U.confirm("Sign out?", `${u ? `<strong>${esc(u.fullName)}</strong>, you` : "You"} will be signed out of IDDP. Any unsaved changes on this page will be lost.`, { ok: "Sign out", danger: true })) { U.toast("You have been signed out.", "info", "Goodbye"); setTimeout(() => I.auth.logout(), 450); }
  };

  /* Form-in-a-modal: fields = [{name,label,type,options,required,validate(fn)}] -> Promise<values|null> */
  U.ask = ({ title, message = "", fields, ok = "Submit", danger = false, size = "" }) => new Promise((res) => {
    let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    const form = document.createElement("form"); form.className = "form-grid"; form.noValidate = true;
    form.innerHTML = (message ? `<div class="field full"><p class="mb-0">${message}</p></div>` : "") + fields.map((f) => U.field({ full: true, ...f })).join("");
    const rules = {}; fields.forEach((f) => { rules[f.name] = f.validate || (f.required ? I.validate.required(f.label) : () => null); });
    const m = U.modal({ title, body: form, size, buttons: [
      { label: "Cancel", onClick: () => fin(null) },
      { label: ok, cls: danger ? "btn-danger" : "", onClick: () => {
        if (!I.validate.run(form, rules)) return false;
        const v = {}; fields.forEach((f) => { v[f.name] = form.elements[f.name].value.trim(); }); fin(v);
      } }] });
    form.addEventListener("submit", (e) => { e.preventDefault(); $(".modal-foot .btn:last-child", m.el).click(); });
    const obs = new MutationObserver(() => { if (!document.body.contains(m.el)) { fin(null); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
  });

  /* ---------- tabs ---------- */
  U.tabs = (root) => {
    const tabs = $$(".tab", root), panels = $$(".tab-panel", root);
    const go = (id) => { tabs.forEach((t) => t.classList.toggle("on", t.dataset.tab === id)); panels.forEach((p) => p.classList.toggle("on", p.id === id)); };
    tabs.forEach((t) => t.addEventListener("click", () => go(t.dataset.tab))); if (tabs[0]) go(tabs[0].dataset.tab);
    return go;
  };

  /* ---------- data table: sort + paginate (+ stacked cards on phones) ---------- */
  U.table = (host, { columns, rows = [], pageSize = 8, empty = {}, onRender, rowKey }) => {
    let data = rows, page = 1, sort = { key: null, dir: 1 };
    const val = (r, c) => (c.value ? c.value(r) : r[c.key]);
    const draw = () => {
      let list = data.slice();
      if (sort.key) { const c = columns.find((x) => x.key === sort.key); list.sort((a, b) => { const x = val(a, c), y = val(b, c); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; }); }
      const total = list.length, pages = Math.max(1, Math.ceil(total / pageSize)); page = Math.min(page, pages);
      const slice = list.slice((page - 1) * pageSize, page * pageSize);
      if (!total) { host.innerHTML = U.empty(empty.title || "No records found", empty.text || "Try adjusting your search or filters.", empty.icon || "search"); return; }
      host.innerHTML = `<div class="table-wrap"><table class="table stack"><thead><tr>${columns.map((c) => `<th class="${c.sortable === false ? "" : "sortable"} ${c.cls || ""}" data-k="${c.key}">${esc(c.label)}${sort.key === c.key ? (sort.dir > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead>
        <tbody>${slice.map((r) => `<tr ${rowKey ? `data-id="${esc(r[rowKey])}"` : ""}>${columns.map((c) => `<td data-label="${esc(c.label)}" class="${c.cls || ""} ${c.key === "_actions" ? "actions-cell" : ""}">${c.render ? c.render(r) : esc(r[c.key] ?? "-")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="table-foot"><span>Showing ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, total)} of ${total}</span>
        <div class="pager">${pages > 1 ? `<button data-p="${page - 1}" ${page === 1 ? "disabled" : ""} aria-label="Previous">‹</button>${Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1).map((p, i, a) => (i && p - a[i - 1] > 1 ? "<button disabled>…</button>" : "") + `<button data-p="${p}" class="${p === page ? "on" : ""}">${p}</button>`).join("")}<button data-p="${page + 1}" ${page === pages ? "disabled" : ""} aria-label="Next">›</button>` : ""}</div></div>`;
      $$("th.sortable", host).forEach((th) => th.onclick = () => { const k = th.dataset.k; sort = { key: k, dir: sort.key === k ? -sort.dir : 1 }; draw(); });
      $$("[data-p]", host).forEach((b) => b.onclick = () => { page = +b.dataset.p; draw(); });
      onRender && onRender(host);
    };
    draw();
    return { set(r) { data = r; page = 1; draw(); }, redraw: draw };
  };

  /* Quick helper to render a simple key/value list */
  U.dl = (pairs) => `<div class="dl">${pairs.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${v ?? "-"}</strong></div>`).join("")}</div>`;
  U.loading = (n = 3) => `<div class="grid g-3">${Array.from({ length: n }, () => '<div class="card"><div class="skeleton" style="height:90px"></div></div>').join("")}</div>`;

  /* Lifecycle stepper for an NCR */
  const STEPS = ["Reported", "Investigation", "RCA", "Recommendation", "Approval", "Execution", "Closed"];
  const STAGE_IDX = { "Reported": 0, "Under Investigation": 1, "RCA Complete": 2, "Recommendation Ready": 3, "Pending Approval": 4, "Rejected": 4, "Approved": 5, "Executing": 5, "Closed": 6 };
  U.stepper = (stage) => {
    const i = STAGE_IDX[stage] ?? 0; const bad = stage === "Rejected";
    return `<div class="stepper">${STEPS.map((s, n) => `<div class="step ${bad && n === i ? "bad" : n < i || stage === "Closed" ? "done" : n === i ? "now" : ""}"><i>${bad && n === i ? icon("x") : n < i || stage === "Closed" ? icon("check") : n + 1}</i>${s}</div>`).join("")}</div>`;
  };

  /* File input pills (metadata only, nothing is uploaded anywhere) */
  U.filePicker = (host, { accept = "", max = 5 } = {}) => {
    const files = []; host.innerHTML = `<div class="dropzone" tabindex="0">${icon("upload")}<p class="mb-0"><strong>Click to browse</strong> or drag files here</p><small>Images and documents · up to ${max} files · metadata only (demo)</small></div><div class="pills"></div><input type="file" multiple hidden accept="${accept}">`;
    const dz = $(".dropzone", host), inp = $("input", host), pills = $(".pills", host);
    const draw = () => { pills.innerHTML = files.map((f, i) => `<span class="file-pill">${icon("paperclip")}${esc(f.name)} <small>${(f.size / 1024).toFixed(0)} KB</small><button type="button" data-i="${i}" aria-label="Remove">${icon("x")}</button></span>`).join(""); $$("button", pills).forEach((b) => b.onclick = () => { files.splice(+b.dataset.i, 1); draw(); }); };
    const add = (list) => { Array.from(list).forEach((f) => { if (files.length < max) files.push({ name: f.name, size: f.size, type: f.type }); }); draw(); };
    dz.onclick = () => inp.click(); dz.onkeydown = (e) => { if (e.key === "Enter") inp.click(); };
    inp.onchange = () => add(inp.files);
    ["dragover", "dragenter"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
    dz.addEventListener("drop", (e) => add(e.dataTransfer.files));
    return { files, set(arr) { files.length = 0; (arr || []).forEach((f) => files.push(f)); draw(); } };
  };
})(window.IDDP);
