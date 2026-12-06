IDDP.page({ ws: "admin", nav: "dashboard", title: "Admin Dashboard" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const ncrs = I.store.all("ncrs"), users = I.store.all("users"), cases = I.store.all("cases"), st = I.wf.stats(ncrs);
  const pendingUsers = users.filter((u) => u.status === "Pending").length, pend = ncrs.filter((n) => n.stage === "Pending Approval");
  const closed = ncrs.filter((n) => n.stage === "Closed" && n.execution && n.execution.outcome);
  const cost = I.sum(closed, (n) => +n.execution.outcome.actualCost), rec = I.sum(closed, (n) => +n.execution.outcome.recoveryValue);
  const monthly = I.wf.monthly(ncrs, "createdAt", 8), byCat = I.groupCount(ncrs, (n) => n.defectCategory);
  const ovr = ncrs.filter((n) => n.disposition && n.disposition.overridden).length;

  el.innerHTML = `${U.pageHead({ eyebrow: "Admin / Plant Head workspace", title: `Plant overview`, subtitle: "Manufacturing, quality and disposition insights across the organization.", actions: `<a class="btn" href="disposition-approval.html">${icon("scale")} Approvals (${pend.length})</a><a class="btn btn-secondary" href="approvals.html">${icon("user-check")} Registrations (${pendingUsers})</a>` })}
  <div class="grid g-4 stagger">
    ${U.kpi({ label: "Total NCRs", value: st.total, icon: "clipboard", sub: `<span class="up">${st.open} open</span> · ${st.closed} closed` })}
    ${U.kpi({ label: "Awaiting approval", value: pend.length, icon: "scale", color: "warn", href: "disposition-approval.html", sub: "Disposition decisions" })}
    ${U.kpi({ label: "Critical open", value: st.critical, icon: "alert", color: "danger", sub: "Needs plant attention" })}
    ${U.kpi({ label: "Pending registrations", value: pendingUsers, icon: "user-check", color: "info", href: "approvals.html", sub: `${users.filter((u) => u.status === "Approved").length} active users` })}
  </div>
  <div class="grid g-4 mt-4 stagger">
    ${U.kpi({ label: "Disposition cost", value: cost, prefix: "₹", icon: "dollar", color: "violet", sub: `${closed.length} closed cases` })}
    ${U.kpi({ label: "Value recovered", value: rec, prefix: "₹", icon: "recycle", color: "ok", sub: `${I.pct(rec, cost)}% of cost` })}
    ${U.kpi({ label: "Knowledge cases", value: cases.length, icon: "book", color: "info" })}
    ${U.kpi({ label: "Overrides", value: ovr, icon: "sliders", color: "warn", sub: "Plant Head overrides" })}
  </div>
  <div class="grid g-main mt-4">
    <div class="card"><div class="card-head"><h3>${icon("trend")} Failure trend</h3><a class="btn btn-ghost btn-sm" href="failure-trends.html">Details →</a></div>${I.charts.line(monthly.map((m) => m.label), [{ name: "NCRs", data: monthly.map((m) => m.n), color: "var(--accent)" }], { height: 250 })}</div>
    <div class="card"><div class="card-head"><h3>${icon("pie")} Disposition status</h3></div>${I.charts.donut(["Initialized", "Rework", "Repair", "Scrap", "Closed"].map((s, i) => ({ label: s, value: st.byStatus[s] || 0, color: ["#0ea5e9", "#f59e0b", "#8b5cf6", "#ef4444", "#22c55e"][i] })), { center: st.total, sub: "NCRs" })}</div>
  </div>
  <div class="grid g-2 mt-4">
    <div class="card"><div class="card-head"><h3>${icon("scale")} Pending approvals</h3></div>${pend.length ? pend.slice(0, 5).map((n) => `<a class="pm-item" style="padding:10px 4px;text-decoration:none" href="disposition-approval.html?id=${n.id}"><span class="kpi-icon" style="width:38px;height:38px">${icon("scale")}</span><span style="flex:1"><strong class="mono">${esc(n.id)}</strong> · ${esc(n.title)}<br><small class="muted">${esc(n.disposition.submittedBy)} proposes</small> ${U.status(n.disposition.decision)}</span>${U.sev(n.severity)}</a>`).join("") : U.empty("No pending approvals", "", "check-circle")}</div>
    <div class="card"><div class="card-head"><h3>${icon("chart")} Defects by category</h3><a class="btn btn-ghost btn-sm" href="defect-analysis.html">Details →</a></div>${I.charts.meters(Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value })))}</div>
  </div>
  <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("history")} Recent activity</h3><a class="btn btn-ghost btn-sm" href="reports.html">Audit logs →</a></div><div style="padding:16px 24px"><ul class="timeline">${I.store.all("audit").slice(0, 6).map((a) => `<li class="done"><div class="t-title">${esc(a.action)} · <span class="mono">${esc(a.entityId)}</span></div><div class="t-meta">${esc(a.actor)} · ${I.ago(a.at)} · ${esc(a.detail)}</div></li>`).join("")}</ul></div></div>`;
});
