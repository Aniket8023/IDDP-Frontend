IDDP.page({ ws: "quality", nav: "case-search", title: "Historical Case Search" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, lk = I.lk(), F = U.field;
  const cases = I.store.all("cases"), ncr = I.wf.get(I.qs("ncr"));
  const base = ncr ? I.wf.similarCases(ncr).filter((c) => c.score >= 2) : cases;
  el.innerHTML = `${U.pageHead({ eyebrow: "Knowledge", title: "Historical case search", subtitle: ncr ? `Cases similar to <strong class="mono">${esc(ncr.id)}</strong> (${esc(ncr.failureType)} · ${esc(ncr.defectCategory)}). <a href="case-search.html">Show all cases</a>` : "Search resolved cases by defect, failure, root cause, model or disposition." })}
  <div class="card"><div class="toolbar">${F({ name: "q", label: "Keyword", placeholder: "title, root cause, action…" })}${F({ name: "defectCategory", label: "Defect category", type: "select", options: lk.defectCategories, placeholderOption: "Any" })}${F({ name: "failureType", label: "Failure type", type: "select", options: lk.failureTypes, placeholderOption: "Any" })}${F({ name: "rootCauseCategory", label: "Root cause", type: "select", options: lk.rootCauseCategories, placeholderOption: "Any" })}${F({ name: "disposition", label: "Disposition", type: "select", options: lk.dispositions, placeholderOption: "Any" })}${F({ name: "model", label: "Model", type: "select", options: [...new Set(cases.map((c) => c.model))].sort(), placeholderOption: "Any" })}</div></div>
  <div class="grid g-3 mt-4" id="sum"></div>
  <div class="card card-flush mt-4"><div class="card-head"><h3 id="rt">${icon("history")} Cases</h3></div><div id="tbl"></div></div>`;
  const get = (n) => I.$(`[name=${n}]`, el).value;
  const t = U.table(I.$("#tbl", el), { rows: base, pageSize: 8, empty: { title: "No matching cases", text: "Try widening the filters.", icon: "history" }, columns: [
    { key: "id", label: "Case", render: (c) => `<strong class="mono">${esc(c.id)}</strong>` },
    { key: "title", label: "Summary", render: (c) => `<strong>${esc(c.title)}</strong><br><small class="muted">${esc(c.defectCategory)} · ${esc(c.model)}</small>` },
    { key: "rootCause", label: "Root cause", render: (c) => `${esc(c.rootCause)}<br><small class="muted">${esc(c.rootCauseCategory)}</small>` },
    { key: "disposition", label: "Disposition", render: (c) => U.status(c.disposition) },
    { key: "cost", label: "Cost", render: (c) => I.money(c.cost) },
    { key: "resolvedAt", label: "Resolved", render: (c) => I.fmtDate(c.resolvedAt) },
    { key: "_a", label: "", sortable: false, cls: "right", render: (c) => `<button class="btn btn-secondary btn-sm" data-c="${c.id}">${icon("eye")} View</button>` }],
    onRender: (h) => I.$$("[data-c]", h).forEach((b) => (b.onclick = () => { const c = cases.find((x) => x.id === b.dataset.c); U.modal({ title: esc(c.title), size: "lg", body: `${U.dl([["Case ID", esc(c.id)], ["Source NCR", esc(c.fromNcr)], ["Model", esc(c.model)], ["Severity", U.sev(c.severity)], ["Defect", esc(c.defectCategory)], ["Failure", esc(c.failureType)], ["Disposition", U.status(c.disposition)], ["Outcome", esc(c.outcome)], ["Cost", I.money(c.cost)], ["Recovery value", I.money(c.recoveryValue)], ["Vendor", esc(c.vendor)], ["Resolved", I.fmtDate(c.resolvedAt)]])}<hr><p><strong>Root cause:</strong> ${esc(c.rootCause)} (${esc(c.rootCauseCategory)})</p><p><strong>Corrective action:</strong> ${esc(c.correctiveAction)}</p><p class="mb-0"><strong>Preventive action:</strong> ${esc(c.preventiveAction || "-")}</p>`, buttons: [{ label: "Close" }] }); I.audit("View case", "Case", c.id, c.title, user); })) });
  const apply = () => {
    const list = base.filter((c) => (!get("q") || [c.title, c.rootCause, c.correctiveAction, c.productName].join(" ").toLowerCase().includes(get("q").toLowerCase())) && ["defectCategory", "failureType", "rootCauseCategory", "disposition", "model"].every((k) => !get(k) || c[k] === get(k)));
    t.set(list);
    const d = I.groupCount(list, (c) => c.disposition);
    I.$("#sum", el).innerHTML = U.kpi({ label: "Cases found", value: list.length, icon: "history" }) + U.kpi({ label: "Avg cost", value: Math.round(list.length ? I.sum(list, (c) => c.cost) / list.length : 0), prefix: "₹", icon: "dollar", color: "warn" }) + U.kpi({ label: "Most common", value: Object.entries(d).sort((a, b) => b[1] - a[1])[0]?.[0] || "-", icon: "scale", color: "violet", sub: Object.entries(d).map(([k, v]) => `${k} ${v}`).join(" · ") });
    I.runCounters(el);
  };
  apply(); I.$$("input,select", I.$(".toolbar", el)).forEach((c) => c.addEventListener(c.tagName === "INPUT" ? "input" : "change", I.debounce(apply, 200)));
});
