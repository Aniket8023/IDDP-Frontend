IDDP.page({ ws: "recovery", nav: "inspections", title: "Inspection Reports & Recovery Scores" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I;
  const W = { Good: 100, Fair: 60, Poor: 20 };
  const draw = () => {
    const R = I.store.doc("recovery"), ncrs = I.store.all("ncrs");
    const candidates = ncrs.filter((n) => n.disposition && (n.disposition.finalDecision || n.disposition.decision) === "Scrap" && (n.disposition.status === "Approved") && !R.inspections.some((i) => i.ncrId === n.id));
    el.innerHTML = `${U.pageHead({ eyebrow: "Recovery", title: "Inspection reports & recovery scores", subtitle: "Review inspections of scrapped units and generate a recovery score (0-100) to guide dismantling and reuse.", actions: `<button class="btn" id="newIns" ${candidates.length ? "" : "disabled"}>${icon("plus-circle")} New inspection (${candidates.length})</button>` })}
    <div class="card card-flush"><div id="tbl"></div></div>`;
    U.table(I.$("#tbl", el), { rows: R.inspections, pageSize: 8, empty: { title: "No inspections", icon: "clipboard" }, columns: [
      { key: "id", label: "Report", render: (i) => `<strong class="mono">${esc(i.id)}</strong><br><small class="muted">${I.fmtDate(i.date)}</small>` }, { key: "ncrId", label: "NCR / product", render: (i) => `<span class="mono">${esc(i.ncrId)}</span><br>${esc(i.product)}` },
      { key: "recoveryScore", label: "Recovery score", render: (i) => `<div style="min-width:130px" class="flex gap-2 items-center"><div class="progress" style="flex:1"><i data-w="${i.recoveryScore}" style="background:${i.recoveryScore >= 75 ? "var(--ok)" : i.recoveryScore >= 55 ? "var(--warn)" : "var(--danger)"}"></i></div><strong>${i.recoveryScore}</strong></div>` },
      { key: "grade", label: "Grade", render: (i) => `<span class="badge ${i.grade === "A" ? "b-ok" : i.grade === "B" ? "b-warn" : "b-danger"} plain">Grade ${i.grade}</span>` }, { key: "status", label: "Review", render: (i) => `<span class="badge ${i.status === "Reviewed" ? "b-ok" : "b-warn"}">${esc(i.status)}</span>` },
      { key: "_a", label: "", sortable: false, cls: "right", render: (i) => `<button class="btn btn-secondary btn-sm" data-v="${i.id}">${icon("eye")} Review</button>` }],
      onRender: (h) => { I.runBars(h); I.$$("[data-v]", h).forEach((b) => (b.onclick = () => view(b.dataset.v))); } });
    I.$("#newIns", el).onclick = () => create(candidates);
  };
  const view = (id) => {
    const R = I.store.doc("recovery"), i = R.inspections.find((x) => x.id === id);
    U.modal({ title: `${esc(i.id)} · ${esc(i.product)}`, size: "lg", body: `${U.dl([["NCR", `<span class="mono">${esc(i.ncrId)}</span>`], ["Serial", `<span class="mono">${esc(i.serial)}</span>`], ["Inspected by", esc(i.inspectedBy)], ["Date", I.fmtDate(i.date)], ["Score", `<strong>${i.recoveryScore}/100</strong>`], ["Grade", i.grade]])}<hr><h4>Component condition</h4>${i.conditions.map((c) => `<div class="stat-line"><span>${esc(c.part)}</span><span class="badge ${c.condition === "Good" ? "b-ok" : c.condition === "Fair" ? "b-warn" : "b-danger"}">${esc(c.condition)}</span></div>`).join("")}<hr><p class="mb-0"><strong>Notes:</strong> ${esc(i.notes)}</p>`,
      buttons: [{ label: "Close" }, ...(i.status !== "Reviewed" ? [{ label: `${icon("check")} Mark reviewed`, cls: "btn-ok", onClick: () => { R.inspections.find((x) => x.id === id).status = "Reviewed"; I.store.saveDoc("recovery", R); I.audit("Review inspection", "Inspection", id, `Score ${i.recoveryScore}`, user); U.toast("Inspection reviewed."); draw(); } }] : [])] });
  };
  const create = async (candidates) => {
    const parts = ["Stator winding", "Rotor assembly", "Bearing set", "PCB main board", "Heat sink", "Housing casting"];
    const v = await U.ask({ title: "New inspection & recovery score", size: "lg", ok: "Generate score", message: "Rate the condition of each component. The recovery score is the average (Good 100 · Fair 60 · Poor 20).", fields: [
      { name: "ncr", label: "Scrapped NCR", type: "select", required: true, options: candidates.map((n) => ({ value: n.id, label: `${n.id} · ${n.productName}` })) },
      ...parts.map((p, k) => ({ name: "p" + k, label: p, type: "select", options: ["Good", "Fair", "Poor"], required: true })),
      { name: "notes", label: "Inspection notes", type: "textarea", required: true, validate: V.remarks("Notes", 5, 300) }] });
    if (!v) return; const n = I.wf.get(v.ncr), R = I.store.doc("recovery"), cond = parts.map((p, k) => ({ part: p, condition: v["p" + k] }));
    const score = Math.round(I.sum(cond, (c) => W[c.condition]) / cond.length), grade = score >= 80 ? "A" : score >= 60 ? "B" : "C";
    R.inspections.unshift({ id: "INS-" + String(R.inspections.length + 1).padStart(3, "0"), ncrId: n.id, product: n.productName, serial: n.serial, inspectedBy: user.fullName, date: I.today(), recoveryScore: score, grade, status: "Pending Review", notes: v.notes, conditions: cond });
    I.store.saveDoc("recovery", R); I.audit("Create inspection", "Inspection", n.id, `Recovery score ${score}`, user); U.toast(`Recovery score ${score}/100 (Grade ${grade}).`); draw();
  };
  draw();
});
