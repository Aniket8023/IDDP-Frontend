IDDP.page({ ws: "admin", nav: "disposition-approval", title: "Disposition Approval & Override" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I;
  let tab = "Pending Approval";
  const withDisp = () => I.store.all("ncrs").filter((n) => n.disposition);
  const draw = () => {
    const all = withDisp(), pend = all.filter((n) => n.disposition.status === "Pending Approval"), ongoing = all.filter((n) => n.disposition.status === "Approved" && n.stage !== "Closed"), done = all.filter((n) => n.stage === "Closed"), rej = all.filter((n) => n.disposition.status === "Rejected");
    const sets = { "Pending Approval": pend, Ongoing: ongoing, Completed: done, Rejected: rej };
    el.innerHTML = `${U.pageHead({ eyebrow: "Decisions", title: "Disposition approval & override", subtitle: "Review proposals from Quality Engineers; approve, reject (with remarks) or override with a justification." })}
    <div class="grid g-4 stagger">${U.kpi({ label: "Pending", value: pend.length, icon: "clock", color: "warn" })}${U.kpi({ label: "Ongoing", value: ongoing.length, icon: "refresh", color: "info" })}${U.kpi({ label: "Completed", value: done.length, icon: "archive", color: "ok" })}${U.kpi({ label: "Rejected", value: rej.length, icon: "x-circle", color: "danger" })}</div>
    <div class="card card-flush mt-4"><div class="tabs" style="padding:0 16px;margin:0">${Object.keys(sets).map((k) => `<button class="tab ${tab === k ? "on" : ""}" data-t="${k}">${k} (${sets[k].length})</button>`).join("")}</div><div id="tbl"></div></div>`;
    I.$$("[data-t]", el).forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
    U.table(I.$("#tbl", el), { rows: sets[tab], pageSize: 8, empty: { title: `No ${tab.toLowerCase()} cases`, icon: "scale" }, columns: [
      { key: "id", label: "Case", render: (n) => `<strong class="mono">${esc(n.id)}</strong><br><small class="muted">${esc(n.productName)}</small>` }, { key: "title", label: "Defect", render: (n) => `${esc(n.title)}<br>${U.sev(n.severity)} <span class="tag">${esc(n.defectCategory)}</span>` },
      { key: "prop", label: "Proposed", value: (n) => n.disposition.decision, render: (n) => `${U.status(n.disposition.decision)}${n.disposition.qeOverride ? ' <span class="badge b-violet plain">QE override</span>' : ""}` }, { key: "by", label: "Submitted by", value: (n) => n.disposition.submittedBy, render: (n) => `${esc(n.disposition.submittedBy)}<br><small class="muted">${I.fmtDate(n.disposition.submittedAt)}</small>` },
      { key: "pr", label: "Priority", value: (n) => n.priority, render: (n) => U.badge(n.priority, "prio") }, { key: "_a", label: "", sortable: false, cls: "right", render: (n) => `<button class="btn btn-sm ${n.disposition.status === "Pending Approval" ? "" : "btn-secondary"}" data-o="${n.id}">${icon(n.disposition.status === "Pending Approval" ? "scale" : "eye")} ${n.disposition.status === "Pending Approval" ? "Review" : "View"}</button>` }],
      onRender: (h) => I.$$("[data-o]", h).forEach((b) => (b.onclick = () => open(b.dataset.o))) });
    const f = I.qs("id"); if (f && !draw.done) { draw.done = true; const n = I.wf.get(f); if (n && n.disposition) { if (n.disposition.status !== "Pending Approval") { tab = n.disposition.status === "Rejected" ? "Rejected" : n.stage === "Closed" ? "Completed" : "Ongoing"; draw(); } open(f); } }
  };
  const open = (id) => {
    const n = I.wf.get(id), d = n.disposition, pending = d.status === "Pending Approval", body = document.createElement("div");
    body.innerHTML = `${I.ncrInfo(n)}<hr><h4>${icon("flask")} Investigation</h4>${I.investigationCard(n)}<hr><h4>${icon("cpu")} Recommendation &amp; proposal</h4>${I.dispositionCard(n)}<details class="mt-4"><summary style="cursor:pointer;font-weight:600">Full recommendation analysis</summary><div class="mt-2">${I.recPanel(n)}</div></details>`;
    const btns = [{ label: "Close" }];
    if (pending) btns.push({ label: `${icon("x")} Reject`, cls: "btn-danger", onClick: async () => { const v = await U.ask({ title: `Reject ${esc(id)}`, ok: "Reject disposition", danger: true, fields: [{ name: "remarks", label: "Rejection remarks", type: "textarea", required: true, validate: V.remarks("Rejection remarks", 5, 500), max: 500 }] }); if (!v) return false; I.wf.reject(id, v.remarks, user); U.toast(`${id} rejected. The engineer has been notified.`, "warn"); draw(); } },
      { label: `${icon("sliders")} Override`, cls: "btn-secondary", onClick: async () => { const v = await U.ask({ title: `Override ${esc(id)}`, message: `Proposed: <strong>${esc(d.decision)}</strong>. Choose a different disposition and justify it.`, ok: "Override & approve", fields: [{ name: "decision", label: "Final disposition", type: "select", options: I.wf.DISPOSITIONS.filter((x) => x !== d.decision), required: true }, { name: "reason", label: "Override reason", type: "textarea", required: true, validate: V.remarks("Override reason", 5, 500), max: 500 }] }); if (!v) return false; I.wf.override(id, v.decision, v.reason, user); U.toast(`${id}: overridden to ${v.decision}.`); draw(); } },
      { label: `${icon("check")} Approve`, cls: "btn-ok", onClick: async () => { const v = await U.ask({ title: `Approve ${esc(id)}`, message: `Approve <strong>${esc(d.decision)}</strong>?`, ok: "Approve", fields: [{ name: "remarks", label: "Approval remarks (optional)", type: "textarea", validate: () => null }] }); if (!v) return false; I.wf.approve(id, v.remarks, user); U.toast(`${id}: ${d.decision} approved.`); draw(); } });
    U.modal({ title: `${esc(n.id)} · ${esc(n.title)}`, size: "lg", body, buttons: btns }); I.runBars(body);
  };
  draw();
});
