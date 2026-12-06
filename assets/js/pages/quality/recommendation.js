IDDP.page({ ws: "quality", nav: "recommendation", title: "Disposition Recommendation" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const eligible = () => I.store.all("ncrs").filter((n) => n.investigation && n.investigation.completedAt && ["RCA Complete", "Recommendation Ready", "Rejected"].includes(n.stage));
  let id = I.qs("id");
  const draw = () => {
    const list = eligible(), n = id && I.wf.get(id);
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Generate disposition recommendation", subtitle: "A rule-based engine scores Rework, Repair and Scrap using the RCA, product cost, warranty, recurrence and similar historical cases." })}
    <div class="card"><div class="flex gap-3 wrap items-center"><div class="field" style="flex:1;min-width:260px"><label for="pick">NCR with completed RCA</label><select class="select" id="pick"><option value="">Select an NCR…</option>${list.map((x) => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${x.id} · ${esc(x.title)} (${x.stage})</option>`).join("")}</select></div>${n ? `<button class="btn btn-lg" id="genBtn" style="align-self:flex-end">${icon("cpu")} ${n.recommendation ? "Regenerate" : "Generate"} recommendation</button>` : ""}</div>${!list.length ? `<div class="alert info mt-4">${icon("info")}<div>No NCRs are ready. Complete an RCA on the <a href="investigation.html">Investigation</a> page first.</div></div>` : ""}</div>
    ${n ? `<div class="grid g-main mt-4"><div class="card" id="recBox"><div class="card-head"><h3>${icon("cpu")} Recommendation</h3>${U.stage(n.stage)}</div>${I.recPanel(n)}</div>
      <div class="grid" style="align-content:start"><div class="card"><div class="card-head"><h3>${icon("clipboard")} NCR</h3></div>${U.dl([["NCR", `<span class="mono">${esc(n.id)}</span>`], ["Product", esc(n.productName)], ["Severity", U.sev(n.severity)], ["Defect", esc(n.defectCategory)], ["Root cause", esc(n.investigation.rootCauseCategory)], ["Est. repair", I.money(n.investigation.estRepairCost)]])}</div>
      ${n.recommendation ? `<a class="btn btn-lg btn-block" href="review.html?id=${n.id}">${icon("clipboard")} Review &amp; approve</a>` : `<div class="card"><p class="muted mb-0">Click <strong>Generate</strong> to run the engine.</p></div>`}</div></div>` : ""}`;
    const pk = I.$("#pick", el); pk.onchange = () => { id = pk.value; history.replaceState(null, "", id ? "?id=" + id : "recommendation.html"); draw(); };
    const g = I.$("#genBtn", el); if (g) g.onclick = () => { g.classList.add("loading"); g.disabled = true; setTimeout(() => { I.wf.recommend(id, user); U.toast("Recommendation generated.", "ok"); draw(); I.runBars(el); }, 700); };
    I.runBars(el);
  };
  draw();
});
