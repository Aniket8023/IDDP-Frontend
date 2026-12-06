IDDP.page({ ws: "admin", nav: "data-import", title: "Enterprise Data Import" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const TYPES = {
    "Product Master": { req: ["name", "model", "serial", "batch", "unitCost"], note: "Adds new products (duplicate serials are rejected)." },
    "Repair History": { req: ["serial", "date", "description", "cost"], note: "Appends repair records to products matched by serial." },
    "Warranty History": { req: ["serial", "claimId", "date", "description", "amount"], note: "Appends warranty claims to products matched by serial." },
    "Quality Records": { req: ["serial", "date", "test", "result"], note: "Appends quality test records to products matched by serial." }
  };
  let parsed = null, fileName = "";
  const draw = () => {
    const logs = I.store.all("imports");
    el.innerHTML = `${U.pageHead({ eyebrow: "Governance", title: "Enterprise data import", subtitle: "Upload CSV or JSON exports from ERP / MES / service systems. Rows are validated before anything is imported." })}
    <div class="grid g-main"><div class="grid" style="align-content:start">
      <div class="card"><div class="card-head"><h3>${icon("upload")} 1 · Choose data type &amp; file</h3></div>
        <div class="form-grid"><div class="field"><label for="type">Data type</label><select class="select" id="type">${Object.keys(TYPES).map((t) => `<option>${t}</option>`).join("")}</select><span class="hint" id="note"></span></div><div class="field"><label>Template</label><button class="btn btn-secondary" id="tpl" type="button">${icon("download")} Download CSV template</button></div></div>
        <div class="dropzone mt-4" id="dz" tabindex="0">${icon("upload")}<p class="mb-0"><strong>Drop a .csv or .json file</strong> or click to browse</p><small>Max 5 MB · parsed locally in your browser</small></div><input type="file" id="file" accept=".csv,.json" hidden></div>
      <div class="card" id="preview" hidden></div></div>
      <div class="card" style="align-self:start"><div class="card-head"><h3>${icon("history")} Import history</h3></div>${logs.length ? logs.map((l) => `<div class="stat-line"><span><strong>${esc(l.file)}</strong><br><small class="muted">${esc(l.type)} · ${l.valid}/${l.rows} valid · ${I.ago(l.at)}</small></span><span class="badge ${l.status === "Completed" ? "b-ok" : "b-danger"}">${esc(l.status)}</span></div>`).join("") : "<p class='muted'>No imports yet.</p>"}</div></div>`;
    const type = I.$("#type", el), note = () => (I.$("#note", el).textContent = `Required columns: ${TYPES[type.value].req.join(", ")}. ${TYPES[type.value].note}`); note(); type.onchange = () => { note(); if (parsed) validate(); };
    I.$("#tpl", el).onclick = () => { I.download(`${type.value.toLowerCase().replace(/ /g, "_")}_template.csv`, I.csv([TYPES[type.value].req]), "text/csv"); };
    const dz = I.$("#dz", el), inp = I.$("#file", el); dz.onclick = () => inp.click(); dz.onkeydown = (e) => e.key === "Enter" && inp.click();
    ["dragover", "dragenter"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); })); ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
    dz.addEventListener("drop", (e) => load(e.dataTransfer.files[0])); inp.onchange = () => load(inp.files[0]);
  };
  const load = (f) => {
    if (!f) return; if (!/\.(csv|json)$/i.test(f.name)) { U.toast("Only .csv or .json files are supported.", "err", "Invalid file"); return; } if (f.size > 5 * 1024 * 1024) { U.toast("File exceeds the 5 MB limit.", "err"); return; }
    const r = new FileReader(); r.onload = () => {
      try {
        if (/\.json$/i.test(f.name)) { const j = JSON.parse(r.result); parsed = Array.isArray(j) ? j : j.rows || [j]; }
        else { const rows = I.parseCsv(r.result); const head = rows.shift().map((h) => h.trim()); parsed = rows.map((row) => Object.fromEntries(head.map((h, i) => [h, (row[i] ?? "").trim()]))); }
        fileName = f.name; validate();
      } catch (e) { U.toast("Could not parse the file: " + e.message, "err", "Parse error"); }
    }; r.readAsText(f);
  };
  const validate = () => {
    const type = I.$("#type", el).value, req = TYPES[type].req, products = I.store.all("products"), seen = new Set(products.map((p) => p.serial));
    const results = parsed.map((row, i) => { const errs = []; req.forEach((c) => { if (row[c] === undefined || row[c] === "") errs.push(`missing ${c}`); });
      if (type === "Product Master") { if (row.serial && seen.has(row.serial)) errs.push("duplicate serial"); else if (row.serial) seen.add(row.serial); if (row.unitCost && isNaN(+row.unitCost)) errs.push("unitCost not numeric"); }
      else if (row.serial && !products.some((p) => p.serial === row.serial)) errs.push("unknown serial");
      if (["cost", "amount"].some((k) => row[k] !== undefined && row[k] !== "" && isNaN(+row[k]))) errs.push("amount not numeric");
      return { row, errs, i: i + 1 }; });
    const ok = results.filter((r) => !r.errs.length), bad = results.filter((r) => r.errs.length), box = I.$("#preview", el); box.hidden = false;
    box.innerHTML = `<div class="card-head"><h3>${icon("eye")} 2 · Validation &amp; preview</h3><span class="mono muted">${esc(fileName)}</span></div>
      <div class="grid g-3">${U.kpi({ label: "Rows read", value: parsed.length, icon: "list" })}${U.kpi({ label: "Valid", value: ok.length, icon: "check-circle", color: "ok" })}${U.kpi({ label: "Rejected", value: bad.length, icon: "x-circle", color: bad.length ? "danger" : "ok" })}</div>
      ${bad.length ? `<div class="alert warn mt-4">${icon("alert")}<div><strong>${bad.length} row(s) will be skipped:</strong><br>${bad.slice(0, 5).map((b) => `Row ${b.i}: ${esc(b.errs.join(", "))}`).join("<br>")}${bad.length > 5 ? `<br>…and ${bad.length - 5} more` : ""}</div></div>` : ""}
      <div class="table-wrap mt-4"><table class="table"><thead><tr><th>#</th>${req.map((c) => `<th>${esc(c)}</th>`).join("")}<th>Check</th></tr></thead><tbody>${results.slice(0, 6).map((r) => `<tr><td>${r.i}</td>${req.map((c) => `<td>${esc(r.row[c] ?? "")}</td>`).join("")}<td>${r.errs.length ? `<span class="badge b-danger plain">${esc(r.errs[0])}</span>` : '<span class="badge b-ok plain">OK</span>'}</td></tr>`).join("")}</tbody></table></div>
      <div class="flex gap-2 wrap mt-4"><button class="btn" id="go" ${ok.length ? "" : "disabled"}>${icon("database")} Import ${ok.length} valid rows</button><button class="btn btn-secondary" id="cancel">Cancel</button></div>`;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    I.$("#cancel", box).onclick = () => { parsed = null; box.hidden = true; };
    I.$("#go", box).onclick = () => { apply(type, ok.map((r) => r.row), bad.length); };
  };
  const apply = (type, rows, rejected) => {
    const products = I.store.all("products");
    rows.forEach((r) => {
      if (type === "Product Master") products.push({ id: "PRD-" + String(products.length + 1).padStart(3, "0"), name: r.name, model: r.model, serial: r.serial, batch: r.batch, family: r.name.split(" ")[0], mfgDate: r.mfgDate || I.today(), plant: r.plant || "Pune Plant", line: r.line || "Line A - Motors", vendor: r.vendor || "Imported", unitCost: +r.unitCost, avgRepairCost: Math.round(+r.unitCost * .3), warrantyMonths: +r.warrantyMonths || 24, warrantyEnd: r.warrantyEnd || I.today(), warrantyStatus: "In warranty", customer: r.customer || "", repairHistory: [], qualityRecords: [], serviceHistory: [], warrantyClaims: [], failureRate: 0, bom: [] });
      else { const p = products.find((x) => x.serial === r.serial); if (type === "Repair History") p.repairHistory.push({ date: r.date, description: r.description, cost: +r.cost }); if (type === "Warranty History") p.warrantyClaims.push({ id: r.claimId, date: r.date, description: r.description, amount: +r.amount, status: "Imported" }); if (type === "Quality Records") p.qualityRecords.push({ date: r.date, test: r.test, result: r.result, value: +r.value || 0 }); }
    });
    I.store.save("products", products); I.store.insert("imports", { id: I.uid("IMP"), file: fileName, type, rows: rows.length + rejected, valid: rows.length, rejected, status: "Completed", at: I.now(), by: user.fullName });
    I.audit("Import data", "Import", fileName, `${type}: ${rows.length} valid, ${rejected} rejected`, user); U.toast(`${rows.length} ${type} rows imported.`, "ok", "Import complete"); parsed = null; draw();
  };
  draw();
});
