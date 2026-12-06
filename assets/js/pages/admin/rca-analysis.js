IDDP.page({ ws: "admin", nav: "rca-analysis", title: "Root Cause Analysis Dashboard" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const all = I.store.all("ncrs").filter((n) => n.investigation && n.investigation.rootCauseCategory);
  const dims = { machine: ["Machine", (n) => n.machine || "Unknown"], engineer: ["Engineer", (n) => n.assignee || "Unassigned"], vendor: ["Vendor", (n) => n.vendor || "Unknown"], line: ["Production line", (n) => n.line || "Unknown"] };
  let dim = "machine";
  const cats = [...new Set(all.map((n) => n.investigation.rootCauseCategory))].sort();
  const rc = Object.entries(I.groupCount(all, (n) => n.investigation.rootCauseCategory)).sort((a, b) => b[1] - a[1]);
  const topCauses = Object.entries(I.groupCount(all, (n) => n.investigation.rootCause)).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const draw = () => {
    const [label, fn] = dims[dim], keys = [...new Set(all.map(fn))].sort(), series = cats.map((c, i) => ({ name: c, color: I.charts.PAL[i % 8], data: keys.map((k) => all.filter((n) => fn(n) === k && n.investigation.rootCauseCategory === c).length) }));
    I.$("#dimOut", el).innerHTML = `<div class="grid g-main"><div>${I.charts.bar(keys.map((k) => (k.length > 10 ? k.split(" ")[0] : k)), series, { stacked: true, height: 290 })}</div><div><h4>Most affected ${esc(label.toLowerCase())}s</h4>${I.charts.meters(Object.entries(I.groupCount(all, fn)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ label: k, value: v })))}</div></div>`; I.runBars(el);
  };
  el.innerHTML = `${U.pageHead({ eyebrow: "Analytics", title: "Root cause analysis dashboard", subtitle: `${all.length} investigated cases analysed by machine, engineer, vendor and production line.` })}
  <div class="grid g-4 stagger">${U.kpi({ label: "Investigated cases", value: all.length, icon: "flask" })}${U.kpi({ label: "Top cause category", value: rc[0] ? rc[0][0] : "-", icon: "target", color: "danger", sub: rc[0] ? `${rc[0][1]} cases · ${I.pct(rc[0][1], all.length)}%` : "" })}${U.kpi({ label: "Process-related", value: I.pct(all.filter((n) => ["Method", "Machine", "Manpower", "Measurement"].includes(n.investigation.rootCauseCategory)).length, all.length), suffix: "%", icon: "gear", color: "warn", sub: "Method / Machine / Man / Measurement" })}${U.kpi({ label: "Supplier / material", value: I.pct(all.filter((n) => ["Supplier", "Material"].includes(n.investigation.rootCauseCategory)).length, all.length), suffix: "%", icon: "truck", color: "violet" })}</div>
  <div class="grid g-2 mt-4"><div class="card"><div class="card-head"><h3>${icon("pie")} Root cause categories</h3></div>${I.charts.donut(rc.map(([label, value]) => ({ label, value })), { center: all.length, sub: "cases" })}</div><div class="card"><div class="card-head"><h3>${icon("target")} Most frequent root causes</h3></div>${I.charts.meters(topCauses.map(([label, value]) => ({ label, value })))}</div></div>
  <div class="card mt-4"><div class="card-head"><h3>${icon("layers")} Breakdown by dimension</h3><div class="chips">${Object.entries(dims).map(([k, [l]]) => `<button class="chip ${k === dim ? "on" : ""}" data-d="${k}">${l}</button>`).join("")}</div></div><div id="dimOut"></div></div>`;
  I.$$("[data-d]", el).forEach((b) => (b.onclick = () => { dim = b.dataset.d; I.$$("[data-d]", el).forEach((x) => x.classList.toggle("on", x === b)); draw(); })); draw();
});
