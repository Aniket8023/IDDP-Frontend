IDDP.page({ ws: "operator", nav: "ncr-list", title: "Edit NCR" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const n = I.wf.get(I.qs("id"));
  if (!n || n.reportedBy !== user.id) { el.innerHTML = `<div class="card">${U.empty("NCR not found", "This NCR does not exist or you are not authorized to edit it.", "alert", '<a class="btn" href="ncr-list.html">Back</a>')}</div>`; return; }
  if (n.status !== "Initialized" || n.stage !== "Reported") { el.innerHTML = `<div class="card">${U.empty("Editing locked", `NCRs can only be edited in <strong>Initialized</strong> status before investigation starts. This one is <strong>${esc(n.stage)}</strong>.`, "lock", `<a class="btn" href="ncr-details.html?id=${n.id}">View NCR</a>`)}</div>`; return; }
  el.innerHTML = `${U.pageHead({ eyebrow: "NCR management", title: `Edit <span class="mono">${esc(n.id)}</span>`, subtitle: "Update the details below. Changes are recorded in the audit trail.", crumbs: [{ label: "My NCRs", href: "ncr-list.html" }, { label: n.id, href: "ncr-details.html?id=" + n.id }, { label: "Edit" }] })}
  <form id="editForm" class="card" novalidate><div class="form-grid">
    ${F({ name: "title", label: "Defect title", required: true, value: n.title, full: true })}
    ${F({ name: "severity", label: "Severity", type: "select", required: true, options: lk.severities, value: n.severity })}
    ${F({ name: "defectCategory", label: "Defect category", type: "select", required: true, options: lk.defectCategories, value: n.defectCategory })}
    ${F({ name: "failureType", label: "Failure type", type: "select", required: true, options: lk.failureTypes, value: n.failureType })}
    ${F({ name: "quantity", label: "Quantity affected", type: "number", required: true, value: n.quantity })}
    ${F({ name: "batch", label: "Batch number", required: true, value: n.batch })}
    ${F({ name: "machine", label: "Machine / station", type: "select", options: lk.machines, value: n.machine })}
    ${F({ name: "description", label: "Description", type: "textarea", required: true, value: n.description, full: true })}
    <div class="field full"><small class="muted">Serial number <strong class="mono">${esc(n.serial)}</strong> and product <strong>${esc(n.productName)}</strong> cannot be changed. Create a new NCR for a different unit.</small></div>
    <div class="field full flex gap-2 wrap"><button class="btn" type="submit">${icon("check")} Save changes</button><a class="btn btn-secondary" href="ncr-details.html?id=${n.id}">Cancel</a></div>
  </div></form>`;
  const form = I.$("#editForm", el);
  const rules = { title: (v) => (!v || v.length < 5 ? "Title must be at least 5 characters." : null), severity: V.required("Severity"), defectCategory: V.required("Defect category"), failureType: V.required("Failure type"), batch: V.required("Batch"), quantity: (v) => (!v || +v < 1 || +v > 9999 ? "Enter a whole number between 1 and 9999." : null), description: (v) => (!v || v.length < 10 ? "Describe the defect in at least 10 characters." : null) };
  V.live(form, rules);
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!V.run(form, rules)) return;
    if (!(await U.confirm("Save changes to this NCR?", `The changes to <strong>${esc(n.id)}</strong> will be recorded in the audit trail.`, { ok: "Save changes" }))) return;
    const v = I.fieldVals(form); const r = I.wf.update(n.id, { ...v, quantity: +v.quantity, priority: v.severity === "Critical" ? "Urgent" : v.severity === "High" ? "High" : n.priority }, user);
    if (!r.ok) { U.toast(r.msg, "err"); return; }
    U.toast("NCR updated successfully."); setTimeout(() => (location.href = "ncr-details.html?id=" + n.id), 700);
  });
});
