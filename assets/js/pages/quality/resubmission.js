IDDP.page({ ws: "quality", nav: "resubmission", title: "Disposition Resubmission" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I;
  const rejected = () => I.store.all("ncrs").filter((n) => n.stage === "Rejected" && (!n.assignedTo || n.assignedTo === user.id));
  let id = I.qs("id");
  const draw = () => {
    const list = rejected(), n = id && list.find((x) => x.id === id);
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Disposition resubmission", subtitle: "Address the Plant Head's remarks, revise the recommendation and resubmit for approval." })}
    <div class="card"><div class="field"><label for="pick">Rejected dispositions (${list.length})</label><select class="select" id="pick"><option value="">Select an NCR…</option>${list.map((x) => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${x.id} · ${esc(x.title)}</option>`).join("")}</select></div>${!list.length ? `<div class="alert ok mt-4">${icon("check-circle")}<div>No rejected dispositions. Nice work.</div></div>` : ""}</div>
    ${n ? `<div class="grid g-main mt-4"><form class="card" id="rf" novalidate><div class="card-head"><h3>${icon("rotate-ccw")} Revised disposition</h3><span class="badge b-warn plain">Resubmission #${(n.disposition.resubmissions || 0) + 1}</span></div>
      <div class="alert danger">${icon("x-circle")}<div><strong>Plant Head rejected (${I.fmtDate(n.disposition.decidedAt)}):</strong> ${esc(n.disposition.remarks)}</div></div>
      <div class="form-grid mt-4">${U.field({ name: "decision", label: "Disposition", type: "select", required: true, options: I.wf.DISPOSITIONS, value: n.disposition.decision })}${U.field({ name: "cost", label: "Revised repair cost estimate (₹)", type: "number", value: n.investigation.estRepairCost, attrs: 'min="0"' })}
      ${U.field({ name: "justification", label: "Updated justification", type: "textarea", required: true, full: true, hint: "Explain how you addressed the remarks (5-500 chars)", max: 500 })}
      <div class="field full flex gap-2 wrap"><button class="btn" type="submit">${icon("send")} Resubmit for approval</button><a class="btn btn-secondary" href="investigation.html?id=${n.id}">Re-open investigation</a></div></div></form>
      <div class="grid" style="align-content:start"><div class="card"><div class="card-head"><h3>${icon("history")} Decision history</h3></div>${(n.disposition.history || []).slice().reverse().map((h) => `<div class="stat-line"><span><strong>${esc(h.status)}</strong><br><small class="muted">${esc(h.remarks || "")}</small></span><small>${I.fmtDate(h.at)}</small></div>`).join("") || "<p class='muted'>None</p>"}</div><div class="card"><div class="card-head"><h3>${icon("cpu")} System recommendation</h3></div>${n.recommendation ? `<p>${U.status(n.recommendation.decision)} <small class="muted">${n.recommendation.confidence}% confidence</small></p>` : "-"}</div></div></div>` : ""}`;
    I.$("#pick", el).onchange = (e) => { id = e.target.value; draw(); };
    const f = I.$("#rf", el); if (!f) return; const rules = { justification: V.remarks("Justification", 5, 500), decision: V.required("Disposition") }; V.live(f, rules);
    f.addEventListener("submit", async (e) => { e.preventDefault(); if (!V.run(f, rules)) return; if (!(await U.confirm("Resubmit for approval?", `${esc(n.id)} will go back to the Plant Head with your revised disposition.`, { ok: "Resubmit" }))) return; const v = I.fieldVals(f); if (v.cost !== "") I.wf.saveInvestigation(n.id, { estRepairCost: +v.cost }, user, false); I.wf.submit(n.id, v.decision, v.justification, user); U.toast(`${n.id} resubmitted.`); id = null; history.replaceState(null, "", "resubmission.html"); draw(); });
  };
  draw();
});
