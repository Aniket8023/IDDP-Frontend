IDDP.page({ ws: "admin", nav: "failure-trends", title: "Failure Trend Monitoring" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, lk = I.lk(), F = U.field;
  const all = I.store.all("ncrs");
  const draw = () => {
    const g = (n) => (I.$(`[name=${n}]`, el) ? I.$(`[name=${n}]`, el).value : ""), months = +g("months") || 8;
    const list = all.filter((n) => (!g("model") || n.model === g("model")) && (!g("severity") || n.severity === g("severity")));
    const m = I.wf.monthly(list, "createdAt", months), labels = m.map((x) => x.label);
    const sevSeries = lk.severities.map((s, i) => ({ name: s, color: ["#22c55e", "#0ea5e9", "#f59e0b", "#ef4444"][i], data: I.wf.monthly(list.filter((n) => n.severity === s), "createdAt", months).map((x) => x.n) }));
    const ft = Object.entries(I.groupCount(list, (n) => n.failureType)).sort((a, b) => b[1] - a[1]);
    const rec = {}; list.forEach((n) => { const k = `${n.model} · ${n.failureType}`; rec[k] = (rec[k] || 0) + 1; });
    const recurring = Object.entries(rec).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]);
    const last = m[m.length - 1].n, prev = m[m.length - 2] ? m[m.length - 2].n : 0;
    I.$("#out", el).innerHTML = `<div class="grid g-4 stagger">${U.kpi({ label: "NCRs in view", value: list.length, icon: "clipboard" })}${U.kpi({ label: "This month", value: last, icon: "calendar", color: "info", sub: `<span class="${last > prev ? "down" : "up"}">${last > prev ? "▲" : "▼"} ${Math.abs(last - prev)} vs last month</span>` })}${U.kpi({ label: "Recurring patterns", value: recurring.length, icon: "refresh", color: "warn", sub: "model + failure ≥ 2×" })}${U.kpi({ label: "Top failure", value: ft[0] ? ft[0][0] : "-", icon: "alert", color: "danger", sub: ft[0] ? `${ft[0][1]} cases` : "" })}</div>
    <div class="grid g-main mt-4"><div class="card"><div class="card-head"><h3>${icon("trend")} Monthly NCRs by severity</h3></div>${I.charts.bar(labels, sevSeries, { stacked: true, height: 280 })}</div><div class="card"><div class="card-head"><h3>${icon("chart")} Failure types</h3></div>${I.charts.meters(ft.slice(0, 8).map(([label, value]) => ({ label, value })))}</div></div>
    <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("refresh")} Recurring failure patterns</h3></div>${recurring.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Pattern</th><th>Occurrences</th><th>Signal</th></tr></thead><tbody>${recurring.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${v}</td><td><span class="badge ${v >= 4 ? "b-danger" : "b-warn"}">${v >= 4 ? "Escalate (policy POL-02)" : "Watch"}</span></td></tr>`).join("")}</tbody></table></div>` : U.empty("No recurring patterns", "No model/failure combination repeats in this view.", "check-circle")}</div>`;
    I.runBars(el); I.runCounters(el);
  };
  el.innerHTML = `${U.pageHead({ eyebrow: "Analytics", title: "Failure trend monitoring", subtitle: "Spot rising failure modes and recurring patterns early." })}<div class="card"><div class="toolbar">${F({ name: "model", label: "Model", type: "select", options: [...new Set(all.map((n) => n.model))].sort(), placeholderOption: "All models" })}${F({ name: "severity", label: "Severity", type: "select", options: lk.severities, placeholderOption: "All" })}${F({ name: "months", label: "Period", type: "select", options: [{ value: 6, label: "Last 6 months" }, { value: 8, label: "Last 8 months" }, { value: 12, label: "Last 12 months" }], value: 8, placeholderOption: "Period" })}</div></div><div id="out" class="mt-4"></div>`;
  I.$$("select", el).forEach((s) => s.addEventListener("change", draw)); draw();
});
