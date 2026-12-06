IDDP.page({ ws: "quality", nav: "review", title: "Recommendation Review & Approval" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I;
  const ready = () => I.store.all("ncrs").filter((n) => n.recommendation && n.stage === "Recommendation Ready");
  const submitted = () => I.store.all("ncrs").filter((n) => n.disposition && n.assignedTo === user.id && ["Pending Approval", "Approved"].includes(n.disposition.status));
  const draw = () => {
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Recommendation review & approval", subtitle: "Validate the system recommendation, record your justification and submit it to the Plant Head for approval." })}
    <div class="card card-flush"><div class="tabs" style="padding:0 16px;margin:0" id="tabs"><button class="tab on" data-tab="a">${icon("clipboard")} Awaiting my review <span class="badge b-accent plain">${ready().length}</span></button><button class="tab" data-tab="b">${icon("send")} Submitted <span class="badge b-info plain">${submitted().length}</span></button></div>
      <div class="tab-panel on" id="a"><div id="t1"></div></div><div class="tab-panel" id="b"><div id="t2"></div></div></div>`;
    U.tabs(I.$("#tabs", el).parentElement);
    U.table(I.$("#t1", el), { rows: ready(), pageSize: 6, empty: { title: "Nothing to review", text: "Generate a recommendation first.", icon: "clipboard" }, columns: [
      { key: "id", label: "NCR", render: (n) => `<strong class="mono">${esc(n.id)}</strong>` }, { key: "title", label: "Defect", render: (n) => `<strong>${esc(n.title)}</strong><br><small class="muted">${esc(n.productName)}</small>` },
      { key: "severity", label: "Severity", render: (n) => U.sev(n.severity) }, { key: "rec", label: "Recommended", value: (n) => n.recommendation.decision, render: (n) => `${U.status(n.recommendation.decision)} <small class="muted">${n.recommendation.confidence}%</small>` },
      { key: "_a", label: "", sortable: false, cls: "right", render: (n) => `<button class="btn btn-sm" data-r="${n.id}">${icon("check-circle")} Review</button>` }], onRender: (h) => I.$$("[data-r]", h).forEach((b) => (b.onclick = () => review(b.dataset.r))) });
    U.table(I.$("#t2", el), { rows: submitted(), pageSize: 6, empty: { title: "Nothing submitted yet", icon: "send" }, columns: [
      { key: "id", label: "NCR", render: (n) => `<strong class="mono">${esc(n.id)}</strong>` }, { key: "title", label: "Defect" }, { key: "d", label: "Proposed", value: (n) => n.disposition.decision, render: (n) => U.status(n.disposition.decision) },
      { key: "s", label: "Approval", value: (n) => n.disposition.status, render: (n) => U.badge(n.disposition.status, "gen", n.disposition.status === "Pending Approval") }, { key: "submittedAt", label: "Submitted", value: (n) => n.disposition.submittedAt, render: (n) => I.fmtDate(n.disposition.submittedAt) }] });
    const focus = I.qs("id"); if (focus && ready().some((n) => n.id === focus)) { history.replaceState(null, "", "review.html"); review(focus); }
  };
  const review = (id) => {
    const n = I.wf.get(id), rec = n.recommendation; let choice = rec.decision;
    const body = document.createElement("div");
    body.innerHTML = `<div class="card" style="box-shadow:none">${I.recPanel(n)}</div><hr><h4>Your validation</h4><div class="grid g-3" id="opts">${I.wf.DISPOSITIONS.map((d) => `<div class="decision-card ${d === choice ? "on" : ""}" data-d="${d}"><strong>${d}</strong><br><small class="muted">${d === rec.decision ? "System recommended" : "Override option"} · ${I.money(rec.costs[d])}</small></div>`).join("")}</div>
      <div class="alert warn mt-2" id="ovr" hidden>${icon("alert")}<div>You are overriding the system recommendation. A justification is mandatory and will be audited.</div></div>
      <div class="field mt-4"><label for="just">Justification <span class="req">*</span></label><textarea class="textarea" id="just" maxlength="500" placeholder="Why is this disposition appropriate? (5-500 characters)"></textarea><span class="hint">Visible to the Plant Head.</span><span class="err"></span></div>`;
    const m = U.modal({ title: `Review ${esc(n.id)}`, size: "lg", body, buttons: [{ label: "Cancel" }, { label: `${icon("send")} Submit for approval`, onClick: () => {
      const f = I.$("#just", body).closest(".field"), msg = V.remarks("Justification", 5, 500)(I.$("#just", body).value);
      f.classList.toggle("error", !!msg); I.$(".err", f).textContent = msg || ""; if (msg) return false;
      I.wf.submit(id, choice, I.$("#just", body).value.trim(), user); U.toast(`${id} submitted to the Plant Head.`, "ok"); setTimeout(draw, 50); } }] });
    I.runBars(body);
    I.$$("[data-d]", body).forEach((c) => (c.onclick = () => { choice = c.dataset.d; I.$$("[data-d]", body).forEach((x) => x.classList.toggle("on", x === c)); I.$("#ovr", body).hidden = choice === rec.decision; }));
  };
  draw();
});
