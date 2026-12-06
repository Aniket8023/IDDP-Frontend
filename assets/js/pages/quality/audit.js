IDDP.page({ ws: "quality", nav: "audit", title: "Audit History" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, F = U.field;
  const all = I.store.all("audit").filter((a) => a.entity === "NCR" || a.entity === "Case" || a.actorId === user.id);
  const actions = [...new Set(all.map((a) => a.action))].sort();
  el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Audit history", subtitle: "Recommendations, approvals, overrides and corrective actions, with who did what and when.", actions: `<button class="btn btn-secondary" id="csv">${icon("download")} Export CSV</button>` })}
  <div class="card"><div class="toolbar">${F({ name: "q", label: "Search", placeholder: "NCR, user, detail…" })}${F({ name: "action", label: "Action", type: "select", options: actions, placeholderOption: "All actions" })}${F({ name: "from", label: "From", type: "date" })}${F({ name: "to", label: "To", type: "date" })}</div></div>
  <div class="card card-flush mt-4"><div class="card-head"><h3 id="cnt">${icon("archive")} Events</h3></div><div id="tbl"></div></div>`;
  let cur = all; const g = (n) => I.$(`[name=${n}]`, el).value;
  const t = U.table(I.$("#tbl", el), { rows: all, pageSize: 12, empty: { title: "No audit events", icon: "archive" }, columns: [
    { key: "at", label: "When", render: (a) => `${I.fmtDate(a.at, true)}<br><small class="muted">${I.ago(a.at)}</small>` }, { key: "actor", label: "User", render: (a) => `<strong>${esc(a.actor)}</strong><br><small class="muted">${esc(a.role)}</small>` },
    { key: "action", label: "Action", render: (a) => `<span class="badge b-accent plain">${esc(a.action)}</span>` }, { key: "entityId", label: "Record", render: (a) => `<span class="mono">${esc(a.entityId)}</span>` }, { key: "detail", label: "Detail", render: (a) => `<span class="muted">${esc(a.detail)}</span>` }] });
  const apply = () => { cur = all.filter((a) => (!g("q") || [a.actor, a.action, a.entityId, a.detail].join(" ").toLowerCase().includes(g("q").toLowerCase())) && (!g("action") || a.action === g("action")) && (!g("from") || a.at.slice(0, 10) >= g("from")) && (!g("to") || a.at.slice(0, 10) <= g("to"))); t.set(cur); I.$("#cnt", el).innerHTML = `${icon("archive")} ${cur.length} events`; };
  apply(); I.$$("input,select", I.$(".toolbar", el)).forEach((c) => c.addEventListener(c.tagName === "INPUT" && c.type !== "date" ? "input" : "change", I.debounce(apply, 200)));
  I.$("#csv", el).onclick = () => { I.download("audit-history.csv", I.csv([["When", "User", "Role", "Action", "Record", "Detail"], ...cur.map((a) => [a.at, a.actor, a.role, a.action, a.entityId, a.detail])]), "text/csv"); U.toast(`${cur.length} events exported.`); };
});
