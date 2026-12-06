IDDP.page({ ws: "quality", nav: "execution", title: "Disposition Execution Tracking" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk();
  let focused = false;
  const draw = () => {
    const all = I.store.all("ncrs").filter((n) => n.execution && n.disposition && n.disposition.status === "Approved");
    const open = all.filter((n) => n.stage !== "Closed"), late = open.filter((n) => n.execution.target && n.execution.target < I.today());
    el.innerHTML = `${U.pageHead({ eyebrow: "Disposition", title: "Execution tracking", subtitle: "Track approved dispositions from initiation to closure, record outcomes and feed the knowledge base." })}
    <div class="grid g-4 stagger">${U.kpi({ label: "Awaiting start", value: open.filter((n) => n.execution.status === "Pending").length, icon: "clock", color: "warn" })}${U.kpi({ label: "In progress", value: open.filter((n) => n.execution.status === "In Progress").length, icon: "refresh", color: "info" })}${U.kpi({ label: "Overdue", value: late.length, icon: "alert", color: "danger" })}${U.kpi({ label: "Closed", value: all.length - open.length, icon: "archive", color: "ok" })}</div>
    <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("target")} Approved dispositions</h3></div><div id="tbl"></div></div>`;
    const focus = I.qs("id");
    U.table(I.$("#tbl", el), { rows: all.sort((a, b) => (a.stage === "Closed") - (b.stage === "Closed")), pageSize: 8, empty: { title: "No approved dispositions yet", icon: "target" }, columns: [
      { key: "id", label: "NCR", render: (n) => `<a class="mono" href="investigation.html?id=${n.id}"><strong>${esc(n.id)}</strong></a>${focus === n.id ? ' <span class="badge b-accent plain">focus</span>' : ""}<br><small class="muted">${esc(n.title)}</small>` },
      { key: "dec", label: "Disposition", value: (n) => n.disposition.finalDecision, render: (n) => U.status(n.disposition.finalDecision) },
      { key: "owner", label: "Owner", value: (n) => n.execution.owner || "", render: (n) => esc(n.execution.owner || "Not assigned") },
      { key: "target", label: "Target", value: (n) => n.execution.target || "", render: (n) => `${I.fmtDate(n.execution.target)}${n.stage !== "Closed" && n.execution.target && n.execution.target < I.today() ? ' <span class="badge b-danger plain">overdue</span>' : ""}` },
      { key: "st", label: "Execution", value: (n) => n.execution.status, render: (n) => U.badge(n.execution.status, "act") },
      { key: "_a", label: "", sortable: false, cls: "right", render: (n) => n.stage === "Closed" ? `<button class="btn btn-ghost btn-sm" data-v="${n.id}">${icon("eye")} Outcome</button>` : `<button class="btn btn-secondary btn-sm" data-u="${n.id}">${icon("edit")} Update</button>${n.execution.status === "Completed" ? ` <button class="btn btn-ok btn-sm" data-o="${n.id}">${icon("archive")} Close</button>` : ""}` }],
      onRender: (h) => { I.$$("[data-u]", h).forEach((b) => (b.onclick = () => update(b.dataset.u))); I.$$("[data-o]", h).forEach((b) => (b.onclick = () => outcome(b.dataset.o))); I.$$("[data-v]", h).forEach((b) => (b.onclick = () => { const n = I.wf.get(b.dataset.v); U.modal({ title: `${n.id} · outcome`, body: I.executionCard(n), buttons: [{ label: "Close" }] }); })); } });
    if (focus && !focused && I.wf.get(focus)) { focused = true; const n = I.wf.get(focus); if (n.disposition && n.disposition.status === "Approved" && n.stage !== "Closed") update(focus); }
  };
  const update = async (id) => {
    const n = I.wf.get(id), e = n.execution;
    const v = await U.ask({ title: `Update execution · ${id}`, ok: "Save update", size: "lg", message: `Disposition: <strong>${esc(n.disposition.finalDecision)}</strong>`, fields: [
      { name: "owner", label: "Action owner", required: true, value: e.owner }, { name: "target", label: "Target completion date", type: "date", required: true, value: e.target },
      { name: "status", label: "Status", type: "select", options: lk.executionStatuses, required: true, value: e.status },
      { name: "notes", label: "Progress notes / completion notes", type: "textarea", required: true, validate: V.remarks("Notes", 5, 500), value: "" }] });
    if (!v) return; I.wf.updateExecution(id, v, user); U.toast("Execution updated."); draw();
  };
  const outcome = async (id) => {
    const v = await U.ask({ title: `Record outcome · ${id}`, ok: "Record & close case", size: "lg", message: "Closing the case adds it to the knowledge repository.", fields: [
      { name: "result", label: "Outcome", type: "select", options: lk.outcomes, required: true }, { name: "actualCost", label: "Actual cost (₹)", type: "number", required: true, validate: (x) => (x === "" || +x < 0 ? "Enter the actual cost (0 or more)." : null) },
      { name: "recoveryValue", label: "Recovery value (₹)", type: "number", value: "0" }, { name: "notes", label: "Outcome / lessons learned", type: "textarea", required: true, validate: V.remarks("Outcome notes", 5, 500) }] });
    if (!v) return; I.wf.recordOutcome(id, v, user); U.toast(`${id} closed and added to the knowledge repository.`); draw();
  };
  draw();
});
