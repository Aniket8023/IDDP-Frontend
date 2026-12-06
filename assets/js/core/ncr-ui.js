/* Shared NCR rendering helpers used by every role workspace. */
(function (I) {
  const { esc, icon } = I; const U = I.ui;

  I.ncrCols = (user, { actions } = {}) => [
    { key: "id", label: "NCR ID", render: (n) => `<a href="${I.ncrLink(user, n.id)}"><strong class="mono">${esc(n.id)}</strong></a>` },
    { key: "title", label: "Defect", render: (n) => `<div><strong>${esc(n.title)}</strong><br><small class="muted">${esc(n.type)}</small></div>` },
    { key: "model", label: "Product / Serial", render: (n) => `${esc(n.productName || n.model)}<br><small class="mono muted">${esc(n.serial)}</small>` },
    { key: "severity", label: "Severity", render: (n) => U.sev(n.severity) },
    { key: "status", label: "Status", render: (n) => U.status(n.status) },
    { key: "stage", label: "Stage", render: (n) => U.stage(n.stage) },
    { key: "createdAt", label: "Created", render: (n) => I.fmtDate(n.createdAt) },
    ...(actions ? [{ key: "_actions", label: "", sortable: false, cls: "right", render: actions }] : [])
  ];
  I.viewBtn = (user, n, label = "View") => `<a class="btn btn-secondary btn-sm" href="${I.ncrLink(user, n.id)}">${icon("eye")}${label}</a>`;

  I.ncrInfo = (n) => U.dl([
    ["NCR ID", `<span class="mono">${esc(n.id)}</span>`], ["Type", esc(n.type)], ["Severity", U.sev(n.severity)], ["Status", U.status(n.status)], ["Stage", U.stage(n.stage)], ["Priority", U.badge(n.priority, "prio")],
    ["Product", esc(n.productName || "-")], ["Model", esc(n.model || "-")], ["Serial number", `<span class="mono">${esc(n.serial)}</span>`], ["Batch", `<span class="mono">${esc(n.batch || "-")}</span>`],
    ["Defect category", esc(n.defectCategory)], ["Failure type", esc(n.failureType)], ["Quantity", n.quantity], ["Production line", esc(n.line || "-")], ["Machine", esc(n.machine || "-")], ["Vendor", esc(n.vendor || "-")],
    ["Reported by", esc(n.reporter)], ["Created", I.fmtDate(n.createdAt, true)], ["Last updated", I.fmtDate(n.updatedAt, true)], ["Assigned QE", esc(n.assignee || "Unassigned")],
    ...(n.customer ? [["Customer", esc(n.customer)]] : [])
  ]);

  I.timelineHtml = (tl = []) => tl.length ? `<ul class="timeline">${tl.slice().reverse().map((t, i) => `<li class="${i === 0 ? "" : "done"}"><div class="t-title">${esc(t.action)}</div><div>${esc(t.note || "")}</div><div class="t-meta">${esc(t.by)} · ${I.fmtDate(t.at, true)}</div></li>`).join("")}</ul>` : U.empty("No activity yet", "", "clock");

  I.dispositionCard = (n) => {
    const d = n.disposition, r = n.recommendation;
    if (!d && !r) return U.empty("No disposition yet", "A disposition will appear here after the investigation is complete.", "scale");
    let h = "";
    if (r) h += `<div class="flex gap-4 items-center wrap" style="margin-bottom:16px"><div class="center">${I.charts.ring(r.confidence, "Confidence")}</div><div style="flex:1;min-width:220px"><small class="muted">SYSTEM RECOMMENDATION</small><h3 style="margin:2px 0 6px">${U.status(r.decision)}</h3><ul style="margin:0;padding-left:18px;color:var(--text-2);font-size:.88rem">${(r.reasons || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`;
    if (d) {
      const fin = d.finalDecision || d.decision;
      h += U.dl([["Proposed disposition", U.status(d.decision)], ["Approval status", U.badge(d.status, "gen", d.status === "Pending Approval")], ["Final decision", d.status === "Approved" ? U.status(fin) : "-"], ["Proposed by", esc(d.submittedBy)], ["Submitted", I.fmtDate(d.submittedAt, true)], ["Decided by", esc(d.decidedBy || "-")], ["Decision date", I.fmtDate(d.decidedAt, true)], ["Resubmissions", d.resubmissions || 0]]);
      h += `<hr><p class="mb-0"><strong>QE justification:</strong> ${esc(d.justification || "-")}</p>`;
      if (d.qeOverride) h += `<div class="alert warn mt-2">${icon("alert")}<div><strong>QE overrode the system recommendation (${esc(d.systemRecommended)}):</strong> ${esc(d.qeOverrideReason)}</div></div>`;
      if (d.remarks && d.status !== "Pending Approval") h += `<div class="alert ${d.status === "Rejected" ? "danger" : "info"} mt-2">${icon("message")}<div><strong>Plant Head remarks:</strong> ${esc(d.remarks)}</div></div>`;
      if (d.overridden) h += `<div class="alert warn mt-2">${icon("scale")}<div><strong>Plant Head override:</strong> ${esc(d.originalDecision)} → ${esc(d.finalDecision)}. ${esc(d.overrideReason)}<br><small>${esc(d.overrideBy)} · ${I.fmtDate(d.overrideDate)}</small></div></div>`;
    }
    return h;
  };

  I.investigationCard = (n) => {
    const v = n.investigation; if (!v) return U.empty("Not investigated yet", "Investigation findings will appear once a Quality Engineer starts the RCA.", "flask");
    return U.dl([["Failure cause", esc(v.failureCause || "-")], ["Root cause", esc(v.rootCause || "-")], ["Root cause category", esc(v.rootCauseCategory || "-")], ["RCA method", esc(v.method || "-")], ["Estimated repair cost", v.estRepairCost != null ? I.money(v.estRepairCost) : "-"], ["Investigator", esc(v.by || "-")]])
      + `<hr><p><strong>Findings:</strong> ${esc(v.findings || "-")}</p><p><strong>Observations:</strong> ${esc(v.observations || "-")}</p>`
      + (v.whys && v.whys.some(Boolean) ? `<p class="mb-0"><strong>5-Why analysis</strong></p><ol>${v.whys.filter(Boolean).map((w) => `<li>${esc(w)}</li>`).join("")}</ol>` : "")
      + (v.correctiveAction ? `<p><strong>Corrective action:</strong> ${esc(v.correctiveAction)}</p>` : "") + (v.preventiveAction ? `<p class="mb-0"><strong>Preventive action:</strong> ${esc(v.preventiveAction)}</p>` : "");
  };

  I.executionCard = (n) => {
    const e = n.execution; if (!e) return U.empty("Execution not started", "Execution begins after the disposition is approved.", "target");
    let h = U.dl([["Status", U.badge(e.status, "act")], ["Owner", esc(e.owner || "-")], ["Target date", I.fmtDate(e.target)], ["Actual completion", I.fmtDate(e.actualDate)]]);
    if (e.notes) h += `<p class="mt-2"><strong>Notes:</strong> ${esc(e.notes)}</p>`;
    if (e.outcome) h += `<div class="alert ok mt-2">${icon("check-circle")}<div><strong>${esc(e.outcome.result)}</strong><br>${esc(e.outcome.notes || "")}<br><small>Cost ${I.money(e.outcome.actualCost)} · Recovery value ${I.money(e.outcome.recoveryValue)}</small></div></div>`;
    return h;
  };

  I.attachmentsHtml = (n) => (n.attachments || []).length ? (n.attachments).map((f) => `<span class="file-pill">${icon("paperclip")}${esc(f.name)} <small>${Math.round((f.size || 0) / 1024)} KB</small></span>`).join("") : '<small class="muted">No attachments</small>';

  /* filter helper used by queue / lists */
  I.ncrFilter = (list, f) => list.filter((n) => (!f.q || [n.id, n.title, n.serial, n.batch, n.productName, n.model].join(" ").toLowerCase().includes(f.q.toLowerCase())) && (!f.severity || n.severity === f.severity) && (!f.status || n.status === f.status) && (!f.stage || n.stage === f.stage) && (!f.model || n.model === f.model) && (!f.ncrId || n.id.toLowerCase().includes(f.ncrId.toLowerCase())) && (!f.serial || n.serial.toLowerCase().includes(f.serial.toLowerCase())) && (!f.from || n.createdAt.slice(0, 10) >= f.from) && (!f.to || n.createdAt.slice(0, 10) <= f.to));

  /* Full recommendation breakdown: confidence, option scores, cost comparison, matched rules, similar cases */
  I.recPanel = (n) => {
    const r = n.recommendation; if (!r) return U.empty("No recommendation yet", "Generate a recommendation from the RCA findings.", "cpu");
    const tot = I.sum(Object.values(r.scores)) || 1, cases = I.store.all("cases"), sim = (r.similar || []).map((id) => cases.find((c) => c.id === id)).filter(Boolean);
    return `<div class="flex gap-4 wrap items-center"><div class="center">${I.charts.ring(r.confidence, "Confidence")}</div><div style="flex:1;min-width:240px"><small class="muted">RECOMMENDED DISPOSITION</small><h2 style="margin:2px 0 8px">${U.status(r.decision)}</h2><ul style="margin:0;padding-left:18px;color:var(--text-2)">${(r.reasons || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
    <div class="grid g-2 mt-4"><div><h4>Option scores</h4>${I.charts.meters(Object.entries(r.scores).map(([label, v]) => ({ label, value: Math.round((v / tot) * 100), color: label === r.decision ? "var(--accent)" : "var(--text-3)" })), { max: 100, suffix: "%" })}</div>
      <div><h4>Estimated cost by option</h4>${I.charts.bar(Object.keys(r.costs), [{ name: "Cost (₹)", data: Object.values(r.costs), color: "var(--accent-2)" }], { height: 190, width: 330 })}</div></div>
    <h4 class="mt-4">Rules that fired</h4>${(r.matched || []).length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Rule</th><th>Pushes toward</th><th>Weight</th></tr></thead><tbody>${r.matched.map((m) => `<tr><td><strong>${esc(m.id)}</strong> ${esc(m.name)}<br><small class="muted">${esc(m.rationale)}</small></td><td>${U.status(m.disposition)}</td><td>${m.weight}</td></tr>`).join("")}</tbody></table></div>` : "<p class='muted'>No business rule matched; the result is driven by historical cases.</p>"}
    <h4 class="mt-4">Closest historical cases</h4>${sim.length ? sim.map((c) => `<div class="stat-line"><span><strong>${esc(c.title)}</strong><br><small class="muted">${esc(c.rootCause)} · ${esc(c.outcome)}</small></span>${U.status(c.disposition)}</div>`).join("") : "<p class='muted'>No similar cases found.</p>"}
    <p class="muted mt-4 mb-0"><small>Generated ${I.fmtDate(r.generatedAt, true)} by ${esc(r.generatedBy)} · repair cost ratio ${(r.repairCostRatio * 100).toFixed(0)}% · recurrence ${r.recurrence} · ${r.warranty ? "in warranty" : "out of warranty"}</small></p>`;
  };

  I.lk = () => I.store.doc("lookups");
})(window.IDDP);
