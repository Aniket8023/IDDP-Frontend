IDDP.page({ ws: "quality", nav: "dashboard", title: "Quality Engineer Dashboard" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const all = I.store.all("ncrs"), mineA = all.filter((n) => n.assignedTo === user.id && n.stage !== "Closed");
  const unassigned = all.filter((n) => !n.assignedTo && n.stage === "Reported");
  const needRca = mineA.filter((n) => ["Under Investigation"].includes(n.stage));
  const toSubmit = mineA.filter((n) => ["RCA Complete", "Recommendation Ready"].includes(n.stage));
  const rejected = mineA.filter((n) => n.stage === "Rejected");
  const executing = mineA.filter((n) => ["Approved", "Executing"].includes(n.stage));
  const st = I.wf.stats(all), byCat = I.groupCount(all, (n) => n.defectCategory);
  const monthly = I.wf.monthly(all, "createdAt", 6);

  el.innerHTML = `${U.pageHead({ eyebrow: "Quality Engineer workspace", title: `Welcome, ${esc(user.fullName.split(" ")[0])}`, subtitle: "Your investigations, recommendations and execution follow-ups.", actions: `<a class="btn" href="ncr-queue.html">${icon("inbox")} Open NCR queue</a><a class="btn btn-secondary" href="traceability.html">${icon("search")} Product search</a>` })}
  <div class="grid g-4 stagger">
    ${U.kpi({ label: "Unassigned in queue", value: unassigned.length, icon: "inbox", color: "warn", href: "ncr-queue.html?tab=unassigned", sub: "Waiting for an engineer" })}
    ${U.kpi({ label: "My active cases", value: mineA.length, icon: "flask", color: "violet", href: "ncr-queue.html?tab=mine", sub: `${needRca.length} need RCA` })}
    ${U.kpi({ label: "Ready to submit", value: toSubmit.length, icon: "clipboard", color: "info", href: "review.html", sub: "RCA / recommendation done" })}
    ${U.kpi({ label: "Rejected - action", value: rejected.length, icon: "x-circle", color: "danger", href: "feedback.html", sub: "Plant Head feedback" })}
  </div>
  <div class="grid g-main mt-4">
    <div class="card"><div class="card-head"><h3>${icon("trend")} NCR inflow · last 6 months</h3></div>${I.charts.line(monthly.map((m) => m.label), [{ name: "NCRs", data: monthly.map((m) => m.n), color: "var(--accent)" }], { height: 240 })}</div>
    <div class="card"><div class="card-head"><h3>${icon("pie")} Open by severity</h3></div>${I.charts.donut(["Low", "Medium", "High", "Critical"].map((s, i) => ({ label: s, value: all.filter((n) => n.severity === s && n.status !== "Closed").length, color: ["#22c55e", "#0ea5e9", "#f59e0b", "#ef4444"][i] })), { center: st.open, sub: "open" })}</div>
  </div>
  <div class="grid g-2 mt-4">
    <div class="card"><div class="card-head"><h3>${icon("alert")} Needs your attention</h3></div>
      <div class="link-list">${[...rejected.map((n) => [n, "x-circle", "Rejected: revise and resubmit", "resubmission.html"]), ...needRca.map((n) => [n, "flask", "RCA in progress", "investigation.html"]), ...toSubmit.map((n) => [n, "clipboard", "Ready for review & submission", "review.html"]), ...executing.map((n) => [n, "target", "Execution to track", "execution.html"]), ...unassigned.slice(0, 3).map((n) => [n, "inbox", "Unassigned: take ownership", "investigation.html"])].slice(0, 8).map(([n, ic, t, p]) => `<a href="${p}?id=${n.id}">${icon(ic)}<span><strong class="mono">${esc(n.id)}</strong> · ${t}<br><small class="muted">${esc(n.title)} ${U.sev(n.severity)}</small></span></a>`).join("") || U.empty("Nothing pending", "", "check-circle")}</div></div>
    <div class="card"><div class="card-head"><h3>${icon("chart")} Defects by category</h3></div>${I.charts.meters(Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value })))}</div>
  </div>
  <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("history")} Pipeline by stage</h3></div><div style="padding:20px">${["Reported", "Under Investigation", "RCA Complete", "Recommendation Ready", "Pending Approval", "Rejected", "Approved", "Executing", "Closed"].map((s) => `<div class="meter-row" style="grid-template-columns:170px 1fr 36px"><span>${U.stage(s)}</span><div class="progress"><i data-w="${I.pct(st.byStage[s] || 0, st.total)}"></i></div><strong>${st.byStage[s] || 0}</strong></div>`).join("")}</div></div>`;
});
