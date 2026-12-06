IDDP.page({ ws: "operator", nav: "dashboard", title: "Operator Dashboard" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const mine = I.wf.scope(user), st = I.wf.stats(mine);
  const inProg = mine.filter((n) => !["Reported", "Closed"].includes(n.stage)).length;
  const decided = mine.filter((n) => n.disposition && n.disposition.status === "Approved" && n.stage !== "Closed");
  const editable = mine.filter((n) => n.stage === "Reported");
  const monthly = I.wf.monthly(mine, "createdAt", 6);

  el.innerHTML = `
  ${U.pageHead({ eyebrow: "Operator workspace", title: `Hello, ${esc(user.fullName.split(" ")[0])} 👋`, subtitle: "Your NCRs, pending actions and the latest decisions at a glance.", actions: `<a class="btn" href="create-ncr.html">${icon("plus-circle")} Create NCR</a><a class="btn btn-secondary" href="ncr-list.html">${icon("search")} Search NCRs</a>` })}
  <div class="grid g-4 stagger">
    ${U.kpi({ label: "My NCRs", value: st.total, icon: "clipboard", sub: `<span>${st.open} open</span>` })}
    ${U.kpi({ label: "Initialized", value: editable.length, icon: "edit", color: "info", sub: "Editable until investigation starts" })}
    ${U.kpi({ label: "In progress", value: inProg, icon: "flask", color: "violet", sub: "Investigation to execution" })}
    ${U.kpi({ label: "Closed", value: st.closed, icon: "check-circle", color: "ok", sub: `${I.pct(st.closed, st.total)}% closure rate` })}
  </div>
  <div class="grid g-main mt-4">
    <div class="card"><div class="card-head"><h3>${icon("trend")} NCRs reported · last 6 months</h3></div>${I.charts.bar(monthly.map((m) => m.label), [{ name: "NCRs", data: monthly.map((m) => m.n), color: "var(--accent)" }], { height: 230 })}</div>
    <div class="card"><div class="card-head"><h3>${icon("pie")} By status</h3></div>${I.charts.donut(["Initialized", "Rework", "Repair", "Scrap", "Closed"].map((s, i) => ({ label: s, value: st.byStatus[s] || 0, color: ["#0ea5e9", "#f59e0b", "#8b5cf6", "#ef4444", "#22c55e"][i] })), { center: st.total, sub: "NCRs" })}</div>
  </div>
  <div class="grid g-2 mt-4">
    <div class="card"><div class="card-head"><h3>${icon("alert")} Pending actions</h3></div>
      ${editable.length || decided.length ? `<div class="link-list">${editable.slice(0, 4).map((n) => `<a href="edit-ncr.html?id=${n.id}">${icon("edit")}<span><strong>${esc(n.id)}</strong> · awaiting investigation<br><small class="muted">${esc(n.title)} · you can still edit</small></span></a>`).join("")}${decided.slice(0, 4).map((n) => `<a href="ncr-details.html?id=${n.id}">${icon("scale")}<span><strong>${esc(n.id)}</strong> · ${esc(n.disposition.finalDecision)} approved<br><small class="muted">Disposition decision available to view</small></span></a>`).join("")}</div>` : U.empty("No pending actions", "You are all caught up.", "check-circle")}
    </div>
    <div class="card"><div class="card-head"><h3>${icon("bell")} Latest notifications</h3><a href="../shared/notifications.html" class="btn btn-ghost btn-sm">View all</a></div>
      ${I.myNotifications(user).slice(0, 5).map((n) => `<a class="pm-item ${(n.readBy || []).includes(user.id) ? "" : "unread"}" style="padding:10px 4px" href="${n.link ? I.url(n.link) : "#"}"><span class="kpi-icon" style="width:36px;height:36px">${icon(n.icon || "bell")}</span><span><strong>${esc(n.title)}</strong><br><small>${esc(n.message)}</small> <small class="muted">· ${I.ago(n.at)}</small></span></a>`).join("") || U.empty("No notifications", "", "bell")}
    </div>
  </div>
  <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("list")} Recent NCRs</h3><a href="ncr-list.html" class="btn btn-secondary btn-sm">View all</a></div><div id="recent"></div></div>`;

  U.table(I.$("#recent", el), { columns: I.ncrCols(user), rows: mine.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)), pageSize: 5, empty: { title: "No NCRs yet", text: "Create your first NCR to get started." } });
});
