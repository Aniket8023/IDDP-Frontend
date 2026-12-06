IDDP.page({ ws: "quality", nav: "traceability", title: "Product Search & Traceability" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, F = U.field;
  const products = I.store.all("products"), ncrs = I.store.all("ncrs");
  el.innerHTML = `${U.pageHead({ eyebrow: "Product intelligence", title: "Product search & traceability", subtitle: "Search by serial number or batch number and trace a unit back to its manufacturing, repair and NCR history." })}
  <form class="card" id="sForm" novalidate><div class="toolbar">${F({ name: "serial", label: "Serial number", placeholder: "e.g. IM5K-25-0123" })}${F({ name: "batch", label: "Batch number", placeholder: "e.g. B25-IM-07" })}${F({ name: "model", label: "Model", type: "select", options: [...new Set(products.map((p) => p.model))].sort(), placeholderOption: "Any model" })}<div class="field" style="flex:none"><button class="btn" type="submit">${icon("search")} Search</button></div></div><div id="sErr" class="mt-2"></div></form>
  <div class="grid g-3 mt-4 stagger" id="kpis"></div>
  <div class="card card-flush mt-4"><div class="card-head"><h3 id="rt">${icon("cube")} All products</h3></div><div id="tbl"></div></div>`;

  const row = (p) => ({ ...p, ncrCount: ncrs.filter((n) => n.serial === p.serial).length, batchCount: products.filter((x) => x.batch === p.batch).length });
  const t = U.table(I.$("#tbl", el), { rows: products.map(row), pageSize: 8, empty: { title: "No matching products", text: "Check the serial or batch number and try again.", icon: "search" }, columns: [
    { key: "serial", label: "Serial", render: (p) => `<a href="product-360.html?id=${p.id}"><strong class="mono">${esc(p.serial)}</strong></a>` },
    { key: "name", label: "Product", render: (p) => `<strong>${esc(p.name)}</strong><br><small class="muted">${esc(p.model)}</small>` },
    { key: "batch", label: "Batch", render: (p) => `<span class="mono">${esc(p.batch)}</span><br><small class="muted">${p.batchCount} units</small>` },
    { key: "plant", label: "Plant / line", render: (p) => `${esc(p.plant)}<br><small class="muted">${esc(p.line)}</small>` },
    { key: "warrantyStatus", label: "Warranty", render: (p) => `<span class="badge ${p.warrantyStatus === "In warranty" ? "b-ok" : "b-danger"}">${esc(p.warrantyStatus)}</span>` },
    { key: "ncrCount", label: "NCRs", render: (p) => (p.ncrCount ? `<span class="badge b-warn plain">${p.ncrCount}</span>` : "0") },
    { key: "_a", label: "", sortable: false, cls: "right", render: (p) => `<a class="btn btn-secondary btn-sm" href="product-360.html?id=${p.id}">${icon("cube")} 360° view</a>` }] });

  const form = I.$("#sForm", el);
  const summary = (list) => { I.$("#kpis", el).innerHTML = `${U.kpi({ label: "Units found", value: list.length, icon: "cube" })}${U.kpi({ label: "With NCRs", value: list.filter((p) => p.ncrCount).length, icon: "alert", color: "warn" })}${U.kpi({ label: "Batches", value: new Set(list.map((p) => p.batch)).size, icon: "layers", color: "info" })}`; I.runCounters(el); };
  summary(products.map(row));
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const v = I.fieldVals(form), err = {};
    if (!v.serial && !v.batch && !v.model) err._ = "Enter a serial number, batch number or model to search.";
    if (v.serial && !/^[A-Za-z0-9-]{3,30}$/.test(v.serial)) err.serial = "Serial must be 3-30 alphanumeric characters.";
    if (v.batch && !/^[A-Za-z0-9-]{3,30}$/.test(v.batch)) err.batch = "Batch must be 3-30 alphanumeric characters.";
    ["serial", "batch"].forEach((k) => { const f = form.elements[k].closest(".field"); f.classList.toggle("error", !!err[k]); f.querySelector(".err").textContent = err[k] || ""; });
    I.$("#sErr", el).innerHTML = err._ ? `<div class="alert warn">${icon("alert")}<div>${err._}</div></div>` : ""; if (Object.keys(err).length) return;
    const list = products.filter((p) => (!v.serial || p.serial.toLowerCase().includes(v.serial.toLowerCase())) && (!v.batch || p.batch.toLowerCase().includes(v.batch.toLowerCase())) && (!v.model || p.model === v.model)).map(row);
    t.set(list); summary(list); I.$("#rt", el).innerHTML = `${icon("cube")} ${list.length} result${list.length === 1 ? "" : "s"}`; I.audit("Product search", "Product", "-", `serial=${v.serial} batch=${v.batch} model=${v.model}`, user);
    if (list.length === 1) U.toast("One matching unit found. Open its 360° view for the full picture.", "info");
  });
});
