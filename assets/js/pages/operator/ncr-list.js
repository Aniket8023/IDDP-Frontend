IDDP.page({ ws: "operator", nav: "ncr-list", title: "My NCRs & Search" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const mine = I.wf.scope(user);
  const models = [...new Set(I.store.all("products").map((p) => p.model))].sort();

  el.innerHTML = `${U.pageHead({ eyebrow: "NCR management", title: "Search NCRs", subtitle: "Find any NCR you reported using at least one search criterion.", actions: `<a class="btn" href="create-ncr.html">${icon("plus-circle")} Create NCR</a>` })}
  <form class="card" id="searchForm" novalidate>
    <div class="toolbar">
      ${F({ name: "ncrId", label: "NCR ID", placeholder: "e.g. NCR-2026-0007" })}
      ${F({ name: "serial", label: "Product serial number", placeholder: "e.g. IM5K-25-0123" })}
      ${F({ name: "model", label: "Product model", type: "select", options: models, placeholderOption: "Any model" })}
      ${F({ name: "severity", label: "Severity", type: "select", options: lk.severities, placeholderOption: "Any severity" })}
      ${F({ name: "status", label: "Status", type: "select", options: lk.statuses, placeholderOption: "Any status" })}
      ${F({ name: "from", label: "From date", type: "date" })}
      ${F({ name: "to", label: "To date", type: "date" })}
    </div>
    <div id="searchErr" class="mt-2"></div>
    <div class="flex gap-2 wrap mt-4"><button class="btn" type="submit">${icon("search")} Search</button><button class="btn btn-secondary" type="button" id="clearBtn">${icon("x")} Clear</button><span class="grow"></span><button class="btn btn-ghost" type="button" id="csvBtn">${icon("download")} Export CSV</button></div>
  </form>
  <div class="chips mt-4" id="chips">${["All", ...lk.statuses].map((s, i) => `<button type="button" class="chip ${i ? "" : "on"}" data-s="${s}">${s}</button>`).join("")}</div>
  <div class="card card-flush mt-4"><div class="card-head"><h3 id="resTitle">${icon("list")} All my NCRs</h3></div><div id="results"></div></div>`;

  const form = I.$("#searchForm", el), results = I.$("#results", el);
  const tbl = U.table(results, { columns: I.ncrCols(user, { actions: (n) => `<a class="btn btn-secondary btn-sm" href="ncr-details.html?id=${n.id}">${icon("eye")} View</a>${n.stage === "Reported" ? `<a class="btn btn-ghost btn-sm" href="edit-ncr.html?id=${n.id}">${icon("edit")}</a>` : ""}` }), rows: mine, pageSize: 8, empty: { title: "No Records Found", text: "No matching NCRs exist for the selected criteria.", icon: "search" } });
  let current = mine;
  const title = (t) => (I.$("#resTitle", el).innerHTML = `${icon("list")} ${t}`);

  form.addEventListener("submit", (e) => {
    e.preventDefault(); const f = I.fieldVals(form); const errs = V.ncrSearch(f);
    ["ncrId", "serial", "model", "severity", "status", "from", "to"].forEach((k) => { const field = form.elements[k].closest(".field"); field.classList.toggle("error", !!errs[k]); field.querySelector(".err").textContent = errs[k] || ""; });
    I.$("#searchErr", el).innerHTML = errs._ ? `<div class="alert warn">${icon("alert")}<div>${esc(errs._)}</div></div>` : "";
    if (Object.keys(errs).length) return;
    current = I.ncrFilter(mine, f); tbl.set(current); title(`Search results (${current.length})`);
    I.audit("Search NCR", "NCR", "-", Object.entries(f).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(", "), user);
    I.$$(".chip", el).forEach((c, i) => c.classList.toggle("on", i === 0));
  });
  I.$("#clearBtn", el).onclick = () => { form.reset(); I.$$(".field.error", form).forEach((x) => x.classList.remove("error")); I.$("#searchErr", el).innerHTML = ""; current = mine; tbl.set(mine); title("All my NCRs"); };
  I.$("#chips", el).addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; I.$$(".chip", el).forEach((x) => x.classList.toggle("on", x === c)); const s = c.dataset.s; current = s === "All" ? mine : mine.filter((n) => n.status === s); tbl.set(current); title(s === "All" ? "All my NCRs" : `${s} NCRs (${current.length})`); });
  I.$("#csvBtn", el).onclick = () => { I.download("my-ncrs.csv", I.csv([["NCR ID", "Title", "Serial", "Model", "Severity", "Status", "Stage", "Created"], ...current.map((n) => [n.id, n.title, n.serial, n.model, n.severity, n.status, n.stage, n.createdAt.slice(0, 10)])]), "text/csv"); U.toast(`${current.length} NCRs exported.`); };
});
