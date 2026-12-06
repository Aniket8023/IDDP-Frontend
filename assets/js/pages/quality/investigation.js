IDDP.page({ ws: "quality", nav: "investigation", title: "Investigation & RCA" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const id = I.qs("id"); const n = id && I.wf.get(id);

  /* ------- list mode ------- */
  if (!n) {
    const rows = I.store.all("ncrs").filter((x) => ["Reported", "Under Investigation", "RCA Complete", "Recommendation Ready"].includes(x.stage) && (!x.assignedTo || x.assignedTo === user.id));
    el.innerHTML = `${U.pageHead({ eyebrow: "Quality Engineer workspace", title: "Investigation & RCA management", subtitle: id ? `<span class="text-danger">NCR ${esc(id)} was not found.</span>` : "NCRs that are unassigned or assigned to you and still being investigated." })}<div class="card card-flush"><div id="tbl"></div></div>`;
    U.table(I.$("#tbl", el), { columns: I.ncrCols(user, { actions: (x) => `<a class="btn btn-sm" href="investigation.html?id=${x.id}">${icon("flask")} Investigate</a>` }), rows, pageSize: 8, empty: { title: "No active investigations", text: "Pick up an NCR from the queue.", icon: "flask" } });
    return;
  }

  /* ------- detail mode ------- */
  const prod = I.store.get("products", n.productId) || {}; const inv = n.investigation || {};
  const locked = ["Pending Approval", "Approved", "Executing", "Closed"].includes(n.stage);
  const mineOrFree = !n.assignedTo || n.assignedTo === user.id;
  const sim = I.wf.similarCases(n).slice(0, 3);
  el.innerHTML = `${U.pageHead({ eyebrow: "Investigation & RCA", title: `<span class="mono">${esc(n.id)}</span> · ${esc(n.title)}`, subtitle: `${esc(n.productName)} · serial <span class="mono">${esc(n.serial)}</span>`, crumbs: [{ label: "NCR queue", href: "ncr-queue.html" }, { label: n.id }],
    actions: `${prod.id ? `<a class="btn btn-secondary" href="product-360.html?id=${prod.id}">${icon("cube")} Product 360°</a>` : ""}<a class="btn btn-secondary" href="case-search.html?ncr=${n.id}">${icon("history")} Similar cases</a>` })}
  <div class="card"><div class="card-head"><h3>${icon("flag")} Lifecycle</h3>${U.stage(n.stage)}</div>${U.stepper(n.stage)}</div>
  ${!n.assignedTo ? `<div class="alert warn mt-4">${icon("inbox")}<div style="flex:1"><strong>This NCR is unassigned.</strong> Take ownership to begin the investigation.</div><button class="btn btn-sm" id="takeBtn">Take ownership</button></div>` : !mineOrFree ? `<div class="alert info mt-4">${icon("info")}<div>Assigned to <strong>${esc(n.assignee)}</strong>. You can view but not change this investigation.</div></div>` : ""}
  <div class="grid g-main mt-4">
    <div class="grid" style="align-content:start">
      <div class="card"><div class="card-head"><h3>${icon("clipboard")} NCR details</h3></div>${I.ncrInfo(n)}<hr><p class="mb-0"><strong>Description:</strong> ${esc(n.description)}</p><div class="mt-2">${I.attachmentsHtml(n)}</div></div>
      ${locked || !mineOrFree || !n.assignedTo ? `<div class="card"><div class="card-head"><h3>${icon("flask")} Investigation findings</h3></div>${I.investigationCard(n)}</div>` : `
      <form class="card" id="rcaForm" novalidate><div class="card-head"><h3>${icon("flask")} Root cause analysis</h3><span class="badge b-info plain">${n.investigation && n.investigation.completedAt ? "RCA completed · editable" : "Draft"}</span></div>
        <div class="form-grid">
          ${F({ name: "findings", label: "Investigation findings", type: "textarea", required: true, full: true, value: inv.findings, hint: "What did you inspect and test?" })}
          ${F({ name: "observations", label: "Observations", type: "textarea", full: true, value: inv.observations })}
          ${F({ name: "failureCause", label: "Failure cause", required: true, value: inv.failureCause, full: true })}
          ${F({ name: "method", label: "RCA method", type: "select", options: ["5-Why", "Fishbone (Ishikawa)", "8D", "Fault tree"], value: inv.method || "5-Why" })}
          ${F({ name: "rootCauseCategory", label: "Root cause category", type: "select", required: true, options: lk.rootCauseCategories, value: inv.rootCauseCategory })}
          <div class="field full"><label>5-Why analysis</label><div class="grid" id="whys">${[0, 1, 2, 3, 4].map((i) => `<div class="input-icon">${icon("chevron-right")}<input class="input" name="why${i}" placeholder="Why ${i + 1}?" value="${esc((inv.whys || [])[i] || "")}"></div>`).join("")}</div></div>
          ${F({ name: "rootCause", label: "Root cause statement", required: true, full: true, value: inv.rootCause })}
          ${F({ name: "estRepairCost", label: "Estimated repair cost (₹)", type: "number", required: true, value: inv.estRepairCost ?? Math.round(prod.avgRepairCost || 0), hint: `Unit cost ${I.money(prod.unitCost)}`, attrs: 'min="0"' })}
          <div></div>
          ${F({ name: "correctiveAction", label: "Corrective action", type: "textarea", required: true, value: inv.correctiveAction })}
          ${F({ name: "preventiveAction", label: "Preventive action", type: "textarea", required: true, value: inv.preventiveAction })}
          <div class="field full flex gap-2 wrap"><button type="button" class="btn btn-secondary" id="draftBtn">${icon("check")} Save draft</button><button type="submit" class="btn">${icon("check-circle")} Complete RCA</button></div>
        </div></form>`}
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><div class="card-head"><h3>${icon("cube")} Product snapshot</h3></div>${prod.id ? U.dl([["Unit cost", I.money(prod.unitCost)], ["Warranty", `<span class="badge ${prod.warrantyStatus === "In warranty" ? "b-ok" : "b-danger"}">${esc(prod.warrantyStatus)}</span>`], ["Warranty ends", I.fmtDate(prod.warrantyEnd)], ["Past repairs", prod.repairHistory.length], ["Claims", prod.warrantyClaims.length], ["Failure rate", prod.failureRate + "%"]]) : "<p class='muted'>No product master record found for this serial.</p>"}</div>
      <div class="card"><div class="card-head"><h3>${icon("history")} Similar past cases</h3></div>${sim.length ? sim.map((c) => `<div class="stat-line"><span><strong>${esc(c.title)}</strong><br><small class="muted">${esc(c.rootCause)}</small></span>${U.status(c.disposition)}</div>`).join("") : "<p class='muted mb-0'>No similar cases found.</p>"}</div>
      <div class="card"><div class="card-head"><h3>${icon("clock")} Timeline</h3></div>${I.timelineHtml(n.timeline)}</div>
      ${n.investigation && n.investigation.completedAt && ["RCA Complete", "Recommendation Ready", "Rejected"].includes(n.stage) ? `<a class="btn btn-lg btn-block" href="recommendation.html?id=${n.id}">${icon("cpu")} Generate recommendation</a>` : ""}
    </div>
  </div>`;

  const take = I.$("#takeBtn", el); if (take) take.onclick = () => { I.wf.assign(n.id, user); U.toast("You now own this investigation."); setTimeout(() => location.reload(), 500); };
  const form = I.$("#rcaForm", el); if (!form) return;
  const collect = () => { const v = I.fieldVals(form); return { findings: v.findings, observations: v.observations, failureCause: v.failureCause, method: v.method, rootCauseCategory: v.rootCauseCategory, rootCause: v.rootCause, whys: [0, 1, 2, 3, 4].map((i) => v["why" + i] || ""), estRepairCost: +v.estRepairCost || 0, correctiveAction: v.correctiveAction, preventiveAction: v.preventiveAction }; };
  const rules = { findings: V.remarks("Findings", 10), failureCause: V.required("Failure cause"), rootCauseCategory: V.required("Root cause category"), rootCause: V.remarks("Root cause", 10), estRepairCost: (v) => (v === "" || +v < 0 ? "Enter an estimated cost (0 or more)." : null), correctiveAction: V.remarks("Corrective action", 5), preventiveAction: V.remarks("Preventive action", 5) };
  V.live(form, rules);
  I.$("#draftBtn", el).onclick = () => { I.wf.saveInvestigation(n.id, collect(), user, false); U.toast("Draft saved."); };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!V.run(form, rules)) { U.toast("Complete the required RCA fields.", "err", "Validation failed"); return; }
    if (collect().whys.filter(Boolean).length < 3) { U.toast("Provide at least three “why” levels (policy POL-04 asks for five).", "warn", "RCA depth"); return; }
    if (!(await U.confirm("Complete the RCA?", "The root cause analysis will be marked complete and you can generate the recommendation next.", { ok: "Complete RCA" }))) return;
    I.wf.saveInvestigation(n.id, collect(), user, true); U.toast("RCA completed. Generate the recommendation next."); setTimeout(() => (location.href = "recommendation.html?id=" + n.id), 800);
  });
});
