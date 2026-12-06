IDDP.page({ ws: "admin", nav: "priority", title: "Case Priority Management" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, lk = I.lk(), F = U.field;
  const draw = () => {
    const open = I.store.all("ncrs").filter((n) => n.stage !== "Closed"), c = I.groupCount(open, (n) => n.priority);
    el.innerHTML = `${U.pageHead({ eyebrow: "Decisions", title: "Case priority management", subtitle: "Prioritize open cases. Changing a priority is logged and the assigned engineer is notified." })}
    <div class="grid g-4 stagger">${lk.priorities.slice().reverse().map((p, i) => U.kpi({ label: p, value: c[p] || 0, icon: "flag", color: ["danger", "warn", "info", "ok"][i] })).join("")}</div>
    <div class="card mt-4"><div class="toolbar">${F({ name: "q", label: "Search", placeholder: "NCR, product" })}${F({ name: "priority", label: "Priority", type: "select", options: lk.priorities, placeholderOption: "All" })}${F({ name: "severity", label: "Severity", type: "select", options: lk.severities, placeholderOption: "All" })}</div></div>
    <div class="card card-flush mt-4"><div id="tbl"></div></div>`;
    const g = (n) => I.$(`[name=${n}]`, el).value, age = (n) => Math.floor((Date.now() - new Date(n.createdAt)) / 86400000);
    const t = U.table(I.$("#tbl", el), { rows: open, pageSize: 10, columns: [
      { key: "id", label: "NCR", render: (n) => `<a class="mono" href="disposition-approval.html?id=${n.id}"><strong>${esc(n.id)}</strong></a><br><small class="muted">${esc(n.title)}</small>` }, { key: "severity", label: "Severity", render: (n) => U.sev(n.severity) }, { key: "stage", label: "Stage", render: (n) => U.stage(n.stage) },
      { key: "age", label: "Age", value: age, render: (n) => `${age(n)} d` }, { key: "assignee", label: "Engineer", render: (n) => esc(n.assignee || "Unassigned") },
      { key: "priority", label: "Priority", render: (n) => `<select class="select" data-p="${n.id}" style="min-width:110px">${lk.priorities.map((p) => `<option ${p === n.priority ? "selected" : ""}>${p}</option>`).join("")}</select>` }],
      onRender: (h) => I.$$("[data-p]", h).forEach((s) => (s.onchange = () => { const n = I.wf.setPriority(s.dataset.p, s.value, user); if (n.assignedTo) I.notify({ userId: n.assignedTo }, "Case priority changed", `${n.id} is now ${n.priority}.`, "pages/quality/investigation.html?id=" + n.id, "flag"); U.toast(`${n.id} → ${s.value}`); setTimeout(draw, 300); })) });
    const ap = () => t.set(open.filter((n) => (!g("q") || [n.id, n.title, n.productName].join(" ").toLowerCase().includes(g("q").toLowerCase())) && (!g("priority") || n.priority === g("priority")) && (!g("severity") || n.severity === g("severity"))));
    I.$$("input,select", I.$(".toolbar", el)).forEach((x) => x.addEventListener(x.tagName === "INPUT" ? "input" : "change", I.debounce(ap, 200)));
  };
  draw();
});
