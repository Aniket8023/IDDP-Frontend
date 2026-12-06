IDDP.page({ ws: "quality", nav: "feedback", title: "Plant Head Feedback" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const ack = JSON.parse(localStorage.getItem("iddp.ack." + user.id) || "[]");
  const draw = () => {
    const rows = I.store.all("ncrs").filter((n) => n.disposition && n.disposition.decidedAt && (n.assignedTo === user.id || n.disposition.submittedById === user.id)).sort((a, b) => b.disposition.decidedAt.localeCompare(a.disposition.decidedAt));
    const focus = I.qs("id");
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Plant Head feedback", subtitle: "Decisions, remarks and overrides on the dispositions you submitted." })}
    <div class="grid g-4 stagger">${U.kpi({ label: "Approved", value: rows.filter((n) => n.disposition.status === "Approved" && !n.disposition.overridden).length, icon: "check-circle", color: "ok" })}${U.kpi({ label: "Overridden", value: rows.filter((n) => n.disposition.overridden).length, icon: "scale", color: "warn" })}${U.kpi({ label: "Rejected", value: rows.filter((n) => n.disposition.status === "Rejected").length, icon: "x-circle", color: "danger" })}${U.kpi({ label: "Unacknowledged", value: rows.filter((n) => !ack.includes(n.id + n.disposition.decidedAt)).length, icon: "bell", color: "info" })}</div>
    <div class="grid mt-4">${rows.length ? rows.map((n) => { const d = n.disposition, key = n.id + d.decidedAt, seen = ack.includes(key); return `<div class="card ${focus === n.id ? "hover" : ""}" ${focus === n.id ? 'style="border-color:var(--accent)"' : ""}>
      <div class="flex between wrap gap-2"><div><a class="mono" href="investigation.html?id=${n.id}"><strong>${esc(n.id)}</strong></a> · <strong>${esc(n.title)}</strong><br><small class="muted">Decided ${I.fmtDate(d.decidedAt, true)} by ${esc(d.decidedBy)}</small></div><div>${d.overridden ? '<span class="badge b-warn">Overridden</span>' : U.badge(d.status, "gen")} ${seen ? "" : '<span class="badge b-accent plain">New</span>'}</div></div>
      <div class="alert ${d.status === "Rejected" ? "danger" : d.overridden ? "warn" : "ok"} mt-2">${icon(d.status === "Rejected" ? "x-circle" : d.overridden ? "scale" : "check-circle")}<div>${d.overridden ? `<strong>${esc(d.originalDecision)} → ${esc(d.finalDecision)}.</strong> ${esc(d.overrideReason)}` : `<strong>${esc(d.status)}:</strong> ${esc(d.remarks || "No remarks")}`}</div></div>
      <div class="flex gap-2 wrap mt-2">${seen ? "" : `<button class="btn btn-secondary btn-sm" data-ack="${esc(key)}">${icon("check")} Acknowledge</button>`}${d.status === "Rejected" ? `<a class="btn btn-sm" href="resubmission.html?id=${n.id}">${icon("rotate-ccw")} Update &amp; resubmit</a>` : ""}${d.status === "Approved" ? `<a class="btn btn-sm" href="execution.html?id=${n.id}">${icon("target")} Execution</a>` : ""}</div></div>`; }).join("") : `<div class="card">${U.empty("No feedback yet", "Plant Head decisions on your submissions will appear here.", "message")}</div>`}</div>`;
    I.$$("[data-ack]", el).forEach((b) => (b.onclick = () => { ack.push(b.dataset.ack); localStorage.setItem("iddp.ack." + user.id, JSON.stringify(ack)); draw(); }));
  };
  draw();
});
