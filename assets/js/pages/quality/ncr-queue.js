IDDP.page({ ws: "quality", nav: "ncr-queue", title: "NCR Queue" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, lk = I.lk(), F = U.field;
  const all = I.store.all("ncrs"); let tab = I.qs("tab") || "unassigned";
  const sets = { unassigned: () => all.filter((n) => !n.assignedTo && n.stage === "Reported"), mine: () => all.filter((n) => n.assignedTo === user.id && n.stage !== "Closed"), all: () => all, closed: () => all.filter((n) => n.stage === "Closed") };

  el.innerHTML = `${U.pageHead({ eyebrow: "Quality Engineer workspace", title: "NCR queue", subtitle: "Pick up new NCRs, track your active cases and review history." })}
  <div class="card"><div class="toolbar">${F({ name: "q", label: "Search", placeholder: "ID, title, serial, batch…" })}${F({ name: "severity", label: "Severity", type: "select", options: lk.severities, placeholderOption: "Any" })}${F({ name: "stage", label: "Stage", type: "select", options: ["Reported", "Under Investigation", "RCA Complete", "Recommendation Ready", "Pending Approval", "Rejected", "Approved", "Executing", "Closed"], placeholderOption: "Any" })}${F({ name: "model", label: "Model", type: "select", options: [...new Set(all.map((n) => n.model))].sort(), placeholderOption: "Any" })}</div></div>
  <div class="card card-flush mt-4"><div class="tabs" style="padding:0 16px;margin:0" id="tabs">${[["unassigned", "Unassigned", "inbox"], ["mine", "My cases", "user"], ["all", "All NCRs", "list"], ["closed", "Closed", "archive"]].map(([k, l, ic]) => `<button class="tab ${tab === k ? "on" : ""}" data-t="${k}">${icon(ic)} ${l} <span class="badge plain b-accent" data-c="${k}">${sets[k]().length}</span></button>`).join("")}</div><div id="tbl"></div></div>`;

  const cols = I.ncrCols(user, { actions: (n) => !n.assignedTo && n.stage === "Reported" ? `<button class="btn btn-sm" data-take="${n.id}">${icon("flask")} Take &amp; investigate</button>` : `<a class="btn btn-secondary btn-sm" href="investigation.html?id=${n.id}">${icon("eye")} Open</a>` });
  const filters = () => ({ q: I.$("[name=q]", el).value, severity: I.$("[name=severity]", el).value, stage: I.$("[name=stage]", el).value, model: I.$("[name=model]", el).value });
  const bind = () => I.$$("[data-take]", el).forEach((b) => (b.onclick = () => { I.wf.assign(b.dataset.take, user); U.toast(`${b.dataset.take} assigned to you.`); setTimeout(() => (location.href = "investigation.html?id=" + b.dataset.take), 500); }));
  const t = U.table(I.$("#tbl", el), { columns: cols, rows: [], pageSize: 8, empty: { title: "Queue is empty", text: "No NCRs match this view.", icon: "inbox" }, onRender: bind });
  const refresh = () => t.set(I.ncrFilter(sets[tab]().sort((a, b) => ({ Critical: 0, High: 1, Medium: 2, Low: 3 }[a.severity] - { Critical: 0, High: 1, Medium: 2, Low: 3 }[b.severity]) || b.createdAt.localeCompare(a.createdAt)), filters()));
  refresh();
  I.$$("[data-t]", el).forEach((b) => (b.onclick = () => { tab = b.dataset.t; I.$$("[data-t]", el).forEach((x) => x.classList.toggle("on", x === b)); refresh(); }));
  I.$$("input,select", I.$(".toolbar", el)).forEach((c) => c.addEventListener(c.tagName === "INPUT" ? "input" : "change", I.debounce(refresh, 200)));
});
