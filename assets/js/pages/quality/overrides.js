IDDP.page({ ws: "quality", nav: "overrides", title: "Override Management" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I;
  const draw = () => {
    const all = I.store.all("ncrs");
    const qeOv = all.filter((n) => n.disposition && n.disposition.qeOverride);
    const phOv = all.filter((n) => n.disposition && n.disposition.overridden);
    const candidates = all.filter((n) => n.recommendation && ["Recommendation Ready", "Rejected"].includes(n.stage) && (!n.assignedTo || n.assignedTo === user.id));
    const agree = all.filter((n) => n.disposition && n.recommendation).length;
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Recommendation override management", subtitle: "Override the system's recommendation when field knowledge says otherwise. Every override needs a justification and is audited.", actions: `<button class="btn" id="newOv" ${candidates.length ? "" : "disabled"}>${icon("sliders")} New override</button>` })}
    <div class="grid g-4 stagger">${U.kpi({ label: "My overrides", value: qeOv.filter((n) => n.disposition.submittedById === user.id).length, icon: "sliders", color: "violet" })}${U.kpi({ label: "All QE overrides", value: qeOv.length, icon: "users", color: "info" })}${U.kpi({ label: "Plant Head overrides", value: phOv.length, icon: "scale", color: "warn" })}${U.kpi({ label: "Override rate", value: I.pct(qeOv.length, agree || 1), suffix: "%", icon: "chart", color: "danger", sub: "of submitted recommendations" })}</div>
    <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("history")} Override log</h3></div><div id="tbl"></div></div>`;
    const rows = [...qeOv.map((n) => ({ ncr: n, kind: "QE", from: n.disposition.systemRecommended, to: n.disposition.decision, reason: n.disposition.qeOverrideReason || n.disposition.justification, by: n.disposition.submittedBy, at: n.disposition.submittedAt })), ...phOv.map((n) => ({ ncr: n, kind: "Plant Head", from: n.disposition.originalDecision, to: n.disposition.finalDecision, reason: n.disposition.overrideReason, by: n.disposition.overrideBy, at: n.disposition.overrideDate }))].sort((a, b) => b.at.localeCompare(a.at));
    U.table(I.$("#tbl", el), { rows, pageSize: 8, empty: { title: "No overrides recorded", icon: "sliders" }, columns: [
      { key: "ncr", label: "NCR", value: (r) => r.ncr.id, render: (r) => `<a class="mono" href="investigation.html?id=${r.ncr.id}"><strong>${esc(r.ncr.id)}</strong></a><br><small class="muted">${esc(r.ncr.title)}</small>` },
      { key: "kind", label: "By", render: (r) => `<span class="badge ${r.kind === "QE" ? "b-violet" : "b-warn"} plain">${r.kind}</span><br><small>${esc(r.by)}</small>` },
      { key: "from", label: "Change", render: (r) => `${U.status(r.from)} → ${U.status(r.to)}` }, { key: "reason", label: "Justification", render: (r) => `<span class="muted">${esc(r.reason)}</span>` }, { key: "at", label: "Date", render: (r) => I.fmtDate(r.at) }] });
    I.$("#newOv", el).onclick = () => {
      const ncrOpts = candidates.map((n) => ({ value: n.id, label: `${n.id} · ${n.title} (recommended: ${n.recommendation.decision})` }));
      U.ask({ title: "Override system recommendation", message: "Choose an NCR and the disposition you want to propose instead.", ok: "Submit override for approval", size: "lg", fields: [
        { name: "ncr", label: "NCR", type: "select", options: ncrOpts, required: true }, { name: "decision", label: "Proposed disposition", type: "select", options: I.wf.DISPOSITIONS, required: true },
        { name: "reason", label: "Override justification", type: "textarea", required: true, validate: V.remarks("Justification", 5, 500), max: 500 }] }).then((v) => {
        if (!v) return; const n = I.wf.get(v.ncr);
        if (v.decision === n.recommendation.decision) { U.toast("That is the same as the system recommendation. Pick a different disposition.", "warn"); return; }
        I.wf.submit(n.id, v.decision, v.reason, user); U.toast(`${n.id}: override submitted to Plant Head.`); draw();
      });
    };
  };
  draw();
});
