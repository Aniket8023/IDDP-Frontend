IDDP.page({ ws: "admin", nav: "roles", title: "User Role Management" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I, lk = I.lk();
  const PERMS = {
    "Operator": ["Operator dashboard", "Create & edit NCR (Initialized)", "Search NCRs", "View disposition decisions", "View notifications"],
    "Quality Inspector": ["Report manufacturing defects", "Capture inspection details", "Create NCR", "View NCR status"],
    "Service Center Engineer": ["Register customer returns", "Capture complaint details", "Create NCR", "View NCR status"],
    "Quality Engineer": ["Investigation & RCA", "Product search, traceability & 360° view", "Historical case search", "Generate & validate recommendations", "Override with justification", "Track execution & record outcomes"],
    "Admin / Plant Head": ["Approve users & roles", "Approve, reject or override dispositions", "Access codes & data import", "Dashboards & trend analytics", "Policies, reports & audit logs"],
    "Recovery Engineer": ["Inspection reports & recovery scores", "Dismantling plans", "Reusable components", "Remanufacturing & work orders", "Scrap approval"],
    "Sustainability Engineer": ["Track recovered materials", "Monitor recovery metrics", "Generate ESG reports", "Export PDF / Excel"]
  };
  const draw = () => {
    const users = I.store.all("users").filter((u) => u.status === "Approved" || u.status === "Suspended"), counts = I.groupCount(users, (u) => u.role);
    el.innerHTML = `${U.pageHead({ eyebrow: "People & access", title: "Role management", subtitle: "Review what each role can do and reassign roles for existing users." })}
    <div class="grid g-auto stagger">${lk.roles.map((r) => `<div class="card hover"><div class="flex between items-center"><h4 class="mb-0">${esc(r)}</h4><span class="badge b-accent plain">${counts[r] || 0} users</span></div><ul class="muted" style="padding-left:18px;margin:12px 0 0;font-size:.86rem;line-height:1.7">${(PERMS[r] || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("users")} Assign roles</h3></div><div id="tbl"></div></div>`;
    U.table(I.$("#tbl", el), { rows: users, pageSize: 8, columns: [
      { key: "fullName", label: "User", render: (u) => `<strong>${esc(u.fullName)}</strong><br><small class="muted">${esc(u.email)}</small>` }, { key: "plant", label: "Plant" },
      { key: "role", label: "Role", render: (u) => `<select class="select" data-u="${u.id}" ${u.id === user.id ? "disabled title='You cannot change your own role'" : ""}>${lk.roles.map((r) => `<option ${r === u.role ? "selected" : ""}>${esc(r)}</option>`).join("")}</select>` }, { key: "status", label: "Status", render: (u) => U.badge(u.status, "user") }],
      onRender: (h) => I.$$("[data-u]", h).forEach((s) => (s.onchange = async () => { const u = I.store.get("users", s.dataset.u), nr = s.value; if (await U.confirm("Change role?", `${esc(u.fullName)}: <strong>${esc(u.role)}</strong> → <strong>${esc(nr)}</strong>. Their workspace and permissions change immediately.`, { ok: "Change role" })) { I.store.update("users", u.id, { role: nr }); I.audit("Change role", "User", u.id, `${u.role} → ${nr}`, user); I.notify({ userId: u.id }, "Your role was updated", `You are now ${nr}.`, "", "shield"); U.toast("Role updated."); } draw(); })) });
  };
  draw();
});
