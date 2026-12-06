IDDP.page({ ws: "recovery", nav: "work-orders", title: "Work Orders" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const draw = () => {
    const R = I.store.doc("recovery"), wos = R.workOrders;
    el.innerHTML = `${U.pageHead({ eyebrow: "Recovery", title: "Work orders", subtitle: "Generate and track dismantling, remanufacturing and testing work.", actions: `<button class="btn" id="add">${icon("plus-circle")} Generate work order</button>` })}
    <div class="grid g-4 stagger">${["Open", "In Progress", "Done"].map((s, i) => U.kpi({ label: s, value: wos.filter((w) => w.status === s).length, icon: ["inbox", "refresh", "check-circle"][i], color: ["warn", "info", "ok"][i] })).join("")}${U.kpi({ label: "Overdue", value: wos.filter((w) => w.status !== "Done" && w.due < I.today()).length, icon: "alert", color: "danger" })}</div>
    <div class="card mt-4"><div class="toolbar">${F({ name: "q", label: "Search", placeholder: "WO, description" })}${F({ name: "status", label: "Status", type: "select", options: ["Open", "In Progress", "Done"], placeholderOption: "All" })}${F({ name: "type", label: "Type", type: "select", options: [...new Set(wos.map((w) => w.type))], placeholderOption: "All" })}</div></div>
    <div class="card card-flush mt-4"><div id="tbl"></div></div>`;
    const g = (n) => I.$(`[name=${n}]`, el).value;
    const t = U.table(I.$("#tbl", el), { rows: wos, pageSize: 10, empty: { title: "No work orders", icon: "list" }, columns: [
      { key: "id", label: "WO", render: (w) => `<strong class="mono">${esc(w.id)}</strong><br><small class="muted">${esc(w.type)}</small>` }, { key: "description", label: "Task", render: (w) => `${esc(w.description)}<br><small class="muted mono">${esc(w.ref)}</small>` }, { key: "assignee", label: "Assignee" },
      { key: "priority", label: "Priority", render: (w) => U.badge(w.priority, "prio") }, { key: "due", label: "Due", render: (w) => `${I.fmtDate(w.due)}${w.status !== "Done" && w.due < I.today() ? ' <span class="badge b-danger plain">overdue</span>' : ""}` },
      { key: "status", label: "Status", render: (w) => `<select class="select" data-s="${w.id}" style="min-width:122px">${["Open", "In Progress", "Done"].map((s) => `<option ${s === w.status ? "selected" : ""}>${s}</option>`).join("")}</select>` }],
      onRender: (h) => I.$$("[data-s]", h).forEach((s) => (s.onchange = () => { R.workOrders.find((w) => w.id === s.dataset.s).status = s.value; I.store.saveDoc("recovery", R); I.audit("Update work order", "WorkOrder", s.dataset.s, s.value, user); U.toast(`${s.dataset.s}: ${s.value}`, "info"); setTimeout(draw, 250); })) });
    const ap = () => t.set(wos.filter((w) => (!g("q") || [w.id, w.description, w.ref].join(" ").toLowerCase().includes(g("q").toLowerCase())) && (!g("status") || w.status === g("status")) && (!g("type") || w.type === g("type"))));
    I.$$("input,select", I.$(".toolbar", el)).forEach((x) => x.addEventListener(x.tagName === "INPUT" ? "input" : "change", I.debounce(ap, 200)));
    I.$("#add", el).onclick = async () => {
      const v = await U.ask({ title: "Generate work order", size: "lg", ok: "Create work order", fields: [{ name: "type", label: "Type", type: "select", required: true, options: ["Dismantling", "Remanufacturing", "Cleaning & testing", "Packaging for reuse"] }, { name: "ref", label: "Reference NCR", type: "select", required: true, options: I.store.all("ncrs").filter((n) => n.disposition && (n.disposition.finalDecision || n.disposition.decision) === "Scrap").map((n) => n.id) }, { name: "description", label: "Description", required: true, validate: V.remarks("Description", 5, 200) }, { name: "assignee", label: "Assignee", required: true, value: user.fullName }, { name: "priority", label: "Priority", type: "select", options: lk.priorities, value: "Normal", required: true }, { name: "due", label: "Due date", type: "date", required: true, validate: (x) => (!x ? "Due date is required." : x < I.today() ? "Due date cannot be in the past." : null) }] });
      if (!v) return; R.workOrders.unshift({ id: "WO-" + (2600 + R.workOrders.length + 1), ...v, status: "Open", createdAt: I.today() }); I.store.saveDoc("recovery", R); I.audit("Create work order", "WorkOrder", v.ref, v.type, user); U.toast("Work order created."); draw();
    };
  };
  draw();
});
