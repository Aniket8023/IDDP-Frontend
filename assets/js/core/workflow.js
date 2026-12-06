/* NCR lifecycle: Report > Investigate > RCA > Recommend > Approve/Override > Execute > Outcome > Knowledge base. */
(function (I) {
  const S = I.store, A = I.auth;
  const W = I.wf = {};
  const DISPOSITIONS = ["Rework", "Repair", "Scrap"];
  W.DISPOSITIONS = DISPOSITIONS;

  const log = (n, action, note, user) => { (n.timeline = n.timeline || []).push({ at: I.now(), by: user ? user.fullName : "System", action, note: note || "" }); n.updatedAt = I.now(); };
  const put = (n) => S.update("ncrs", n.id, () => n);
  const usersOf = (key) => S.all("users").filter((u) => A.roleKey(u.role) === key && u.status === "Approved");
  const ncrUrl = (user, id) => {
    const k = A.roleKey(user.role);
    return I.url({ operator: "pages/operator/ncr-details.html", quality: "pages/quality/investigation.html", admin: "pages/admin/disposition-approval.html", recovery: "pages/recovery/inspections.html", sustainability: "pages/sustainability/recovery-metrics.html" }[k]) + "?id=" + encodeURIComponent(id);
  };
  I.ncrLink = ncrUrl;

  W.get = (id) => S.get("ncrs", id);

  /* ---- 1. Report ---- */
  W.create = (d, user) => {
    const products = S.all("products"); const p = products.find((x) => x.serial === d.serial);
    const n = {
      id: S.nextNcrId(), title: d.title, type: d.type, productId: p ? p.id : null, productName: d.productName || (p && p.name) || "", model: d.model || (p && p.model) || "", serial: d.serial, batch: d.batch || (p && p.batch) || "",
      defectCategory: d.defectCategory, failureType: d.failureType, severity: d.severity, quantity: +d.quantity || 1, line: d.line || "", machine: d.machine || "", vendor: d.vendor || (p && p.vendor) || "",
      description: d.description, customer: d.customer || "", complaint: d.complaint || "", status: "Initialized", stage: "Reported", priority: d.severity === "Critical" ? "Urgent" : d.severity === "High" ? "High" : "Normal",
      reportedBy: user.id, reporter: user.fullName, assignedTo: null, attachments: d.attachments || [], createdAt: I.now(), updatedAt: I.now(),
      investigation: null, recommendation: null, disposition: null, execution: null, timeline: []
    };
    log(n, "NCR created", `${d.type} reported with ${d.severity} severity`, user);
    S.insert("ncrs", n);
    I.audit("Create NCR", "NCR", n.id, `${n.title} (${n.model} / ${n.serial})`, user);
    usersOf("quality").forEach((q) => I.notify({ userId: q.id }, "New NCR in queue", `${n.id}: ${n.title} (${n.severity})`, "pages/quality/investigation.html?id=" + n.id, "alert"));
    return n;
  };

  W.update = (id, patch, user) => {
    const n = W.get(id); if (!n) return { ok: false, msg: "NCR not found." };
    if (n.status !== "Initialized" || n.stage !== "Reported") return { ok: false, msg: "Only NCRs in Initialized status (not yet under investigation) can be edited." };
    Object.assign(n, patch); log(n, "NCR edited", "Details updated by operator", user); put(n);
    I.audit("Edit NCR", "NCR", id, "Fields updated: " + Object.keys(patch).join(", "), user);
    return { ok: true, ncr: n };
  };

  /* ---- 2. Investigation & RCA ---- */
  W.assign = (id, user) => { const n = W.get(id); n.assignedTo = user.id; n.assignee = user.fullName; if (n.stage === "Reported") { n.stage = "Under Investigation"; } log(n, "Investigation started", `Assigned to ${user.fullName}`, user); put(n); I.audit("Assign NCR", "NCR", id, "Investigation started", user); I.notify({ userId: n.reportedBy }, "Investigation started", `${n.id} is now under investigation.`, "pages/operator/ncr-details.html?id=" + id, "flask"); return n; };

  W.saveInvestigation = (id, inv, user, complete) => {
    const n = W.get(id); n.investigation = Object.assign(n.investigation || {}, inv, { updatedAt: I.now(), by: user.fullName });
    if (!n.assignedTo) { n.assignedTo = user.id; n.assignee = user.fullName; }
    if (complete) { n.stage = "RCA Complete"; n.investigation.completedAt = I.now(); log(n, "RCA completed", `Root cause: ${inv.rootCause}`, user); I.audit("Complete RCA", "NCR", id, inv.rootCause, user); I.notify({ userId: n.reportedBy }, "Investigation complete", `Root cause identified for ${n.id}.`, "pages/operator/ncr-details.html?id=" + id, "check-circle"); }
    else { if (n.stage === "Reported") n.stage = "Under Investigation"; log(n, "Investigation saved", "Draft findings saved", user); I.audit("Save investigation", "NCR", id, "Draft saved", user); }
    put(n); return n;
  };

  /* ---- 3. Recommendation engine (rule based + historical cases) ---- */
  W.similarCases = (n) => S.all("cases").filter((c) => c.defectCategory === n.defectCategory || (c.model === n.model && c.failureType === n.failureType))
    .map((c) => ({ ...c, score: (c.defectCategory === n.defectCategory ? 2 : 0) + (c.model === n.model ? 2 : 0) + (c.failureType === n.failureType ? 1 : 0) + (c.rootCauseCategory && n.investigation && c.rootCauseCategory === n.investigation.rootCauseCategory ? 2 : 0) }))
    .sort((a, b) => b.score - a.score);

  W.recommend = (id, user) => {
    const n = W.get(id), p = S.get("products", n.productId) || {}, inv = n.investigation || {};
    const unit = p.unitCost || 10000, repairCost = inv.estRepairCost ?? p.avgRepairCost ?? unit * .3, ratio = repairCost / unit;
    const similar = W.similarCases(n), recurrence = similar.filter((c) => c.model === n.model && c.defectCategory === n.defectCategory).length + S.all("ncrs").filter((x) => x.id !== n.id && x.model === n.model && x.defectCategory === n.defectCategory).length;
    const warranty = p.warrantyEnd ? p.warrantyEnd >= I.today() : false;
    const scores = { Rework: 0, Repair: 0, Scrap: 0 }, matched = [];
    S.all("rules").filter((r) => r.active).forEach((r) => {
      const w = r.when || {}; let ok = true;
      if (w.severity && !w.severity.includes(n.severity)) ok = false;
      if (w.defectCategory && !w.defectCategory.includes(n.defectCategory)) ok = false;
      if (w.rootCauseCategory && !w.rootCauseCategory.includes(inv.rootCauseCategory)) ok = false;
      if (w.minRecurrence != null && recurrence < w.minRecurrence) ok = false;
      if (w.minRepairCostRatio != null && ratio < w.minRepairCostRatio) ok = false;
      if (w.maxRepairCostRatio != null && ratio > w.maxRepairCostRatio) ok = false;
      if (w.warranty != null && warranty !== w.warranty) ok = false;
      if (ok) { scores[r.disposition] += r.weight; matched.push({ id: r.id, name: r.name, disposition: r.disposition, weight: r.weight, rationale: r.rationale }); }
    });
    similar.slice(0, 6).forEach((c) => { if (scores[c.disposition] !== undefined) scores[c.disposition] += 4; });
    let top = Object.entries(scores).sort((a, b) => b[1] - a[1]); const total = top.reduce((s, x) => s + x[1], 0);
    let decision = top[0][1] === 0 ? "Repair" : top[0][0];
    const confidence = total ? Math.max(52, Math.min(97, Math.round((top[0][1] / total) * 100 + 8))) : 55;
    const reasons = matched.map((m) => m.rationale || m.name);
    if (similar.length) reasons.push(`${similar.filter((c) => c.disposition === decision).length} of ${Math.min(similar.length, 6)} closest historical cases were resolved by ${decision}.`);
    reasons.push(`Estimated repair cost is ${(ratio * 100).toFixed(0)}% of unit cost (${I.money(unit)}).`);
    const rec = { decision, confidence, scores, matched, similar: similar.slice(0, 5).map((c) => c.id), recurrence, warranty, repairCostRatio: +ratio.toFixed(2), reasons,
      costs: { Rework: Math.round(unit * .15), Repair: Math.round(repairCost), Scrap: Math.round(unit * .82) }, generatedAt: I.now(), generatedBy: user ? user.fullName : "System", qeValidated: false };
    n.recommendation = rec; if (["Reported", "Under Investigation", "RCA Complete"].includes(n.stage)) n.stage = "Recommendation Ready";
    log(n, "Recommendation generated", `${decision} (${confidence}% confidence)`, user); put(n);
    I.audit("Generate recommendation", "NCR", id, `${decision} @ ${confidence}%`, user);
    return rec;
  };

  /* ---- 4. QE validation + submission (override of the system recommendation allowed with justification) ---- */
  W.submit = (id, decision, justification, user) => {
    const n = W.get(id), rec = n.recommendation || {}; const overridden = rec.decision && rec.decision !== decision;
    const prevSub = n.disposition ? n.disposition.resubmissions || 0 : 0;
    n.disposition = { decision, systemRecommended: rec.decision || null, qeOverride: !!overridden, qeOverrideReason: overridden ? justification : "", justification, status: "Pending Approval", submittedBy: user.fullName, submittedById: user.id, submittedAt: I.now(), resubmissions: n.disposition && n.disposition.status === "Rejected" ? prevSub + 1 : prevSub, history: (n.disposition && n.disposition.history) || [] };
    if (rec) rec.qeValidated = true; n.stage = "Pending Approval";
    log(n, n.disposition.resubmissions ? "Disposition resubmitted" : "Submitted for approval", `${decision}${overridden ? " (QE override of " + rec.decision + ")" : ""}`, user); put(n);
    I.audit(overridden ? "QE override + submit" : "Submit disposition", "NCR", id, `${decision}: ${justification}`, user);
    usersOf("admin").forEach((a) => I.notify({ userId: a.id }, "Disposition awaiting approval", `${n.id}: ${decision} proposed by ${user.fullName}`, "pages/admin/disposition-approval.html?id=" + id, "scale"));
    return n;
  };

  /* ---- 5. Plant Head decision ---- */
  const decide = (n, user, status, extra) => {
    n.disposition.history = n.disposition.history || []; n.disposition.history.push({ at: I.now(), by: user.fullName, status, ...extra });
    Object.assign(n.disposition, { status, decidedBy: user.fullName, decidedAt: I.now() }, extra);
  };
  W.approve = (id, remarks, user) => {
    const n = W.get(id); decide(n, user, "Approved", { remarks }); n.status = n.disposition.decision; n.stage = "Approved"; n.disposition.finalDecision = n.disposition.decision;
    n.execution = n.execution || { status: "Pending", owner: "", target: "", notes: "", updates: [] };
    log(n, "Disposition approved", `${n.disposition.decision} approved. ${remarks || ""}`, user); put(n); I.audit("Approve disposition", "NCR", id, `${n.disposition.decision}. ${remarks || ""}`, user);
    I.notify({ userId: n.reportedBy }, "Disposition decided", `${n.id}: ${n.disposition.decision} approved.`, "pages/operator/ncr-details.html?id=" + id, "check-circle");
    if (n.assignedTo) I.notify({ userId: n.assignedTo }, "Disposition approved", `${n.id}: ${n.disposition.decision}. Start execution.`, "pages/quality/execution.html?id=" + id, "check-circle");
    return n;
  };
  W.reject = (id, remarks, user) => {
    const n = W.get(id); decide(n, user, "Rejected", { remarks, rejectedAt: I.now() }); n.stage = "Rejected";
    log(n, "Disposition rejected", remarks, user); put(n); I.audit("Reject disposition", "NCR", id, remarks, user);
    if (n.assignedTo) I.notify({ userId: n.assignedTo }, "Disposition rejected", `${n.id}: ${remarks}`, "pages/quality/feedback.html?id=" + id, "x-circle");
    return n;
  };
  W.override = (id, newDecision, reason, user) => {
    const n = W.get(id), original = n.disposition.decision; decide(n, user, "Approved", { overridden: true, originalDecision: original, finalDecision: newDecision, overrideReason: reason, overrideBy: user.fullName, overrideDate: I.now(), remarks: "Overridden by Plant Head" });
    n.status = newDecision; n.stage = "Approved"; n.execution = n.execution || { status: "Pending", owner: "", target: "", notes: "", updates: [] };
    log(n, "Disposition overridden", `${original} → ${newDecision}. ${reason}`, user); put(n); I.audit("Override disposition", "NCR", id, `${original} → ${newDecision}: ${reason}`, user);
    I.notify({ userId: n.reportedBy }, "Disposition decided", `${n.id}: ${newDecision} approved.`, "pages/operator/ncr-details.html?id=" + id, "check-circle");
    if (n.assignedTo) I.notify({ userId: n.assignedTo }, "Your recommendation was overridden", `${n.id}: ${original} → ${newDecision}. ${reason}`, "pages/quality/feedback.html?id=" + id, "alert");
    return n;
  };
  W.setPriority = (id, priority, user) => { const n = W.get(id); const old = n.priority; n.priority = priority; log(n, "Priority changed", `${old} → ${priority}`, user); put(n); I.audit("Change priority", "NCR", id, `${old} → ${priority}`, user); return n; };

  /* ---- 6. Execution & outcome ---- */
  W.updateExecution = (id, d, user) => {
    const n = W.get(id); n.execution = Object.assign(n.execution || { updates: [] }, d); n.execution.updates = n.execution.updates || [];
    n.execution.updates.push({ at: I.now(), by: user.fullName, status: d.status, note: d.notes || "" });
    if (["Pending", "In Progress"].includes(d.status)) n.stage = "Executing"; if (d.status === "In Progress" && !n.execution.startedAt) n.execution.startedAt = I.now();
    if (d.status === "Completed") { n.execution.actualDate = d.actualDate || I.today(); }
    log(n, "Execution update", `${d.status}${d.notes ? ": " + d.notes : ""}`, user); put(n); I.audit("Execution update", "NCR", id, d.status, user); return n;
  };
  W.recordOutcome = (id, o, user) => {
    const n = W.get(id); n.execution = n.execution || { updates: [] }; n.execution.status = "Closed"; n.execution.outcome = o; n.execution.closedAt = I.now(); n.stage = "Closed"; n.status = "Closed"; n.closedAt = I.now();
    log(n, "Outcome recorded & case closed", `${o.result}. ${o.notes || ""}`, user); put(n); I.audit("Record outcome", "NCR", id, `${o.result}. Cost ${o.actualCost}`, user);
    const inv = n.investigation || {}, finalD = n.disposition ? n.disposition.finalDecision || n.disposition.decision : "";
    S.insert("cases", { id: "KB-" + n.id.replace("NCR-", ""), fromNcr: n.id, title: n.title, model: n.model, productName: n.productName, defectCategory: n.defectCategory, failureType: n.failureType, severity: n.severity, rootCause: inv.rootCause || "-", rootCauseCategory: inv.rootCauseCategory || "-", disposition: finalD, outcome: o.result, correctiveAction: o.notes || inv.correctiveAction || "-", cost: +o.actualCost || 0, recoveryValue: +o.recoveryValue || 0, resolvedAt: I.today(), vendor: n.vendor, line: n.line });
    I.notify({ userId: n.reportedBy }, "NCR closed", `${n.id} has been closed. Outcome: ${o.result}.`, "pages/operator/ncr-details.html?id=" + id, "archive");
    if (finalD === "Scrap") usersOf("recovery").forEach((r) => I.notify({ userId: r.id }, "Scrapped unit available for recovery", `${n.id} (${n.productName}) was scrapped. Assess recovery options.`, "pages/recovery/inspections.html", "recycle"));
    return n;
  };

  /* helpers for dashboards */
  W.scope = (user) => { const all = S.all("ncrs"); const k = A.roleKey(user.role); return k === "operator" ? all.filter((n) => n.reportedBy === user.id) : all; };
  W.stats = (list) => ({
    total: list.length, open: list.filter((n) => n.status !== "Closed").length, closed: list.filter((n) => n.status === "Closed").length,
    byStatus: I.groupCount(list, (n) => n.status), bySeverity: I.groupCount(list, (n) => n.severity), byStage: I.groupCount(list, (n) => n.stage),
    pendingApproval: list.filter((n) => n.stage === "Pending Approval").length, critical: list.filter((n) => n.severity === "Critical" && n.status !== "Closed").length
  });
  W.monthly = (list, field = "createdAt", months = 6) => {
    const out = []; const d = new Date(); d.setDate(1);
    for (let i = months - 1; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push({ key: m.getFullYear() * 12 + m.getMonth(), label: m.toLocaleString("en", { month: "short" }), n: 0 }); }
    list.forEach((x) => { const t = new Date(x[field]); const k = t.getFullYear() * 12 + t.getMonth(); const b = out.find((o) => o.key === k); if (b) b.n++; });
    return out;
  };
})(window.IDDP);
