IDDP.page({ ws: "operator", nav: "create-ncr", title: "Create NCR" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const products = I.store.all("products");
  el.innerHTML = `${U.pageHead({ eyebrow: "NCR management", title: "Create Non-Conformance Report", subtitle: "Report a manufacturing defect or a customer return. An NCR starts in Initialized status and can be edited until investigation begins.", crumbs: [{ label: "Dashboard", href: "dashboard.html" }, { label: "Create NCR" }] })}
  <form id="ncrForm" novalidate>
    <div class="grid g-main">
      <div class="grid">
        <section class="card"><div class="card-head"><h3>${icon("clipboard")} 1 · Report details</h3></div>
          <div class="form-grid">
            ${F({ name: "type", label: "Report type", type: "select", required: true, options: lk.ncrTypes, value: lk.ncrTypes[0], placeholderOption: "Select type" })}
            ${F({ name: "severity", label: "Severity", type: "select", required: true, options: lk.severities })}
            ${F({ name: "title", label: "Defect title", required: true, placeholder: "e.g. Unit overheating under load", full: true, max: 120 })}
            ${F({ name: "defectCategory", label: "Defect category", type: "select", required: true, options: lk.defectCategories })}
            ${F({ name: "failureType", label: "Failure type", type: "select", required: true, options: lk.failureTypes })}
            ${F({ name: "description", label: "Description", type: "textarea", required: true, full: true, hint: "Describe what was observed, where and when (min 10 characters).", max: 1000 })}
            <div class="field full" id="customerBlock" hidden><div class="form-grid">${F({ name: "customer", label: "Customer", type: "select", options: lk.customers })}${F({ name: "complaint", label: "Customer complaint", required: false })}</div></div>
          </div></section>
        <section class="card"><div class="card-head"><h3>${icon("cube")} 2 · Product traceability</h3></div>
          <div class="form-grid">
            <div class="field"><label for="f_serial">Product serial number <span class="req">*</span></label><input class="input" id="f_serial" name="serial" list="serials" placeholder="Type or pick a serial" autocomplete="off"><datalist id="serials">${products.map((p) => `<option value="${esc(p.serial)}">${esc(p.name)}</option>`).join("")}</datalist><span class="hint" id="serialHint">Known serials auto-fill the product details.</span><span class="err"></span></div>
            ${F({ name: "batch", label: "Batch number", required: true, placeholder: "e.g. B25-IM-07" })}
            ${F({ name: "productName", label: "Product name", required: true })}
            ${F({ name: "model", label: "Product model", required: true })}
            ${F({ name: "quantity", label: "Quantity affected", type: "number", required: true, value: 1, attrs: 'min="1" max="9999"' })}
            ${F({ name: "line", label: "Production line", type: "select", options: lk.lines })}
            ${F({ name: "machine", label: "Machine / station", type: "select", options: lk.machines })}
            ${F({ name: "vendor", label: "Vendor", type: "select", options: lk.vendors })}
          </div></section>
        <section class="card"><div class="card-head"><h3>${icon("paperclip")} 3 · Evidence</h3></div><div id="files"></div></section>
      </div>
      <aside class="grid" style="align-content:start">
        <div class="card"><h3>${icon("info")} What happens next</h3><ol class="muted" style="padding-left:18px;line-height:1.9"><li>NCR is created as <strong>Initialized</strong></li><li>Quality Engineers are notified</li><li>Investigation &amp; RCA begin</li><li>You are notified at every stage</li><li>You can view the final disposition</li></ol></div>
        <div class="card" id="prodPreview"><h3>${icon("box")} Matched product</h3><p class="muted mb-0">Enter a known serial number to preview its warranty and history.</p></div>
        <div class="card"><button class="btn btn-lg btn-block" type="submit" id="submitBtn">${icon("send")} Submit NCR</button><button class="btn btn-secondary btn-block mt-2" type="reset" id="resetBtn">Reset form</button></div>
      </aside>
    </div></form>`;

  const form = I.$("#ncrForm", el), picker = U.filePicker(I.$("#files", el), { accept: "image/*,.pdf,.doc,.docx,.xlsx", max: 5 });
  const syncType = () => { I.$("#customerBlock", el).hidden = form.elements.type.value !== "Customer Return"; }; form.elements.type.addEventListener("change", syncType); syncType();

  form.elements.serial.addEventListener("input", () => {
    const p = products.find((x) => x.serial.toLowerCase() === form.elements.serial.value.trim().toLowerCase());
    const box = I.$("#prodPreview", el);
    if (!p) { box.innerHTML = `<h3>${icon("box")} Matched product</h3><p class="muted mb-0">Enter a known serial number to preview its warranty and history.</p>`; return; }
    form.elements.productName.value = p.name; form.elements.model.value = p.model; form.elements.batch.value = p.batch; form.elements.vendor.value = p.vendor; form.elements.line.value = p.line;
    box.innerHTML = `<h3>${icon("check-circle")} Matched product</h3>${U.dl([["Product", esc(p.name)], ["Model", esc(p.model)], ["Batch", esc(p.batch)], ["Warranty", `<span class="badge ${p.warrantyStatus === "In warranty" ? "b-ok" : "b-danger"}">${esc(p.warrantyStatus)}</span>`], ["Manufactured", I.fmtDate(p.mfgDate)], ["Past repairs", p.repairHistory.length]])}`;
  });

  const rules = {
    type: V.required("Report type"), severity: V.required("Severity"), title: (v) => (!v ? "Defect title is required." : v.length < 5 ? "Title must be at least 5 characters." : null),
    defectCategory: V.required("Defect category"), failureType: V.required("Failure type"), description: (v) => (!v ? "Description is required." : v.length < 10 ? "Please describe the defect in at least 10 characters." : null),
    serial: (v) => (!v ? "Serial number is required." : !/^[A-Za-z0-9-]{5,30}$/.test(v) ? "Serial must be 5-30 alphanumeric characters." : null), batch: V.required("Batch number"), productName: V.required("Product name"), model: V.required("Model"),
    quantity: (v) => (!v || +v < 1 || +v > 9999 || !Number.isInteger(+v) ? "Enter a whole number between 1 and 9999." : null),
    complaint: (v, f) => (f.elements.type.value === "Customer Return" && !v ? "Describe the customer complaint." : null)
  };
  V.live(form, rules);

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!V.run(form, rules)) { U.toast("Please fix the highlighted fields.", "err", "Validation failed"); form.querySelector(".field.error")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (!(await U.confirm("Submit this NCR?", "A new non-conformance report will be created and Quality Engineers will be notified.", { ok: "Submit NCR" }))) return;
    const v = I.fieldVals(form); const btn = I.$("#submitBtn"); btn.classList.add("loading"); btn.disabled = true;
    setTimeout(() => {
      const n = I.wf.create({ ...v, attachments: picker.files.slice() }, user);
      btn.classList.remove("loading"); btn.disabled = false; U.toast(`${n.id} created successfully.`);
      U.modal({ title: "NCR created", body: `<div class="center"><div class="kpi-icon" style="margin:0 auto 12px;width:68px;height:68px;font-size:1.9rem;--kpi-c:var(--ok)">${icon("check-circle")}</div><h2 class="mono">${esc(n.id)}</h2><p class="muted">Status: ${U.status(n.status)} · Quality Engineers have been notified.</p></div>`, buttons: [{ label: "Create another", onClick: () => { form.reset(); picker.set([]); syncType(); } }, { label: "View NCR", cls: "", onClick: () => { location.href = "ncr-details.html?id=" + n.id; } }] });
    }, 500);
  });
  I.$("#resetBtn", el).addEventListener("click", () => setTimeout(() => { picker.set([]); syncType(); }, 0));
});
