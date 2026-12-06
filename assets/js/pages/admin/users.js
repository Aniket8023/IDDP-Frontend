IDDP.page({ ws: "admin", nav: "users", title: "User Account Management" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const draw = () => {
    const users = I.store.all("users");
    el.innerHTML = `${U.pageHead({ eyebrow: "People & access", title: "User accounts", subtitle: "Create, update, suspend and reactivate platform accounts.", actions: `<button class="btn" id="addBtn">${icon("plus-circle")} Add user</button>` })}
    <div class="card"><div class="toolbar">${F({ name: "q", label: "Search", placeholder: "name, email, employee ID" })}${F({ name: "role", label: "Role", type: "select", options: lk.roles, placeholderOption: "All roles" })}${F({ name: "status", label: "Status", type: "select", options: ["Approved", "Pending", "Rejected", "Suspended"], placeholderOption: "All" })}${F({ name: "plant", label: "Plant", type: "select", options: lk.plants, placeholderOption: "All" })}</div></div>
    <div class="card card-flush mt-4"><div class="card-head"><h3 id="cnt">${icon("users")} Users</h3></div><div id="tbl"></div></div>`;
    const g = (n) => I.$(`[name=${n}]`, el).value;
    const t = U.table(I.$("#tbl", el), { rows: users, pageSize: 8, columns: [
      { key: "fullName", label: "User", render: (u) => `<div class="flex gap-2 items-center"><span class="avatar">${esc(I.initials(u.fullName))}</span><div><strong>${esc(u.fullName)}</strong><br><small class="muted">${esc(u.email)}</small></div></div>` },
      { key: "empId", label: "Emp ID", render: (u) => `<span class="mono">${esc(u.empId)}</span>` }, { key: "role", label: "Role" }, { key: "plant", label: "Plant" },
      { key: "status", label: "Status", render: (u) => U.badge(u.status, "user") }, { key: "lastLogin", label: "Last login", render: (u) => (u.lastLogin ? I.ago(u.lastLogin) : "Never") },
      { key: "_a", label: "", sortable: false, cls: "right", render: (u) => `<button class="btn btn-secondary btn-sm" data-e="${u.id}">${icon("edit")}</button>${u.id !== user.id && u.status === "Approved" ? ` <button class="btn btn-ghost btn-sm text-danger" data-s="${u.id}">Suspend</button>` : ""}${u.status === "Suspended" ? ` <button class="btn btn-ghost btn-sm text-ok" data-s="${u.id}">Reactivate</button>` : ""}` }],
      onRender: (h) => { I.$$("[data-e]", h).forEach((b) => (b.onclick = () => edit(b.dataset.e))); I.$$("[data-s]", h).forEach((b) => (b.onclick = () => toggle(b.dataset.s))); } });
    const apply = () => { const l = users.filter((u) => (!g("q") || [u.fullName, u.email, u.empId].join(" ").toLowerCase().includes(g("q").toLowerCase())) && (!g("role") || u.role === g("role")) && (!g("status") || u.status === g("status")) && (!g("plant") || u.plant === g("plant"))); t.set(l); I.$("#cnt", el).innerHTML = `${icon("users")} ${l.length} users`; }; apply();
    I.$$("input,select", I.$(".toolbar", el)).forEach((c) => c.addEventListener(c.tagName === "INPUT" ? "input" : "change", I.debounce(apply, 200)));
    I.$("#addBtn", el).onclick = () => form(null);
  };
  const toggle = async (id) => { const u = I.store.get("users", id), to = u.status === "Suspended" ? "Approved" : "Suspended"; if (!(await U.confirm(`${to === "Suspended" ? "Suspend" : "Reactivate"} ${u.fullName}?`, to === "Suspended" ? "They will no longer be able to sign in." : "They will regain access to their workspace.", { danger: to === "Suspended", ok: to === "Suspended" ? "Suspend" : "Reactivate" }))) return; I.store.update("users", id, { status: to }); I.audit(`${to === "Suspended" ? "Suspend" : "Reactivate"} user`, "User", id, u.fullName, user); U.toast(`${u.fullName}: ${to}.`); draw(); };
  const form = (id) => {
    const u = id ? I.store.get("users", id) : {}; const f = document.createElement("form"); f.noValidate = true; f.className = "form-grid";
    f.innerHTML = F({ name: "fullName", label: "Full name", required: true, value: u.fullName }) + F({ name: "empId", label: "Employee ID", required: true, value: u.empId }) + F({ name: "email", label: "Email", type: "email", required: true, value: u.email }) + F({ name: "phone", label: "Contact number", required: true, value: u.phone, max: 10 }) + F({ name: "department", label: "Department", type: "select", required: true, options: lk.departments, value: u.department }) + F({ name: "designation", label: "Designation", type: "select", required: true, options: lk.designations, value: u.designation }) + F({ name: "plant", label: "Plant", type: "select", required: true, options: lk.plants, value: u.plant }) + F({ name: "role", label: "Role", type: "select", required: true, options: lk.roles, value: u.role }) + (id ? "" : F({ name: "password", label: "Temporary password", type: "password", required: true, full: true, hint: "Min 8 chars incl. upper, lower, number, special" }));
    const users = I.store.all("users"); const rules = { fullName: V.fullName, empId: (v) => V.employeeId(v, users, id), email: (v) => V.email(v, users, id), phone: V.phone, department: V.required("Department"), designation: V.required("Designation"), plant: V.required("Plant"), role: V.required("Role"), ...(id ? {} : { password: V.password }) };
    V.live(f, rules);
    U.modal({ title: id ? `Edit ${esc(u.fullName)}` : "Add user", size: "lg", body: f, buttons: [{ label: "Cancel" }, { label: id ? "Save changes" : "Create user", onClick: async () => {
      if (!V.run(f, rules)) return false; const v = I.fieldVals(f);
      if (!(await U.confirm(id ? "Save user changes?" : "Create this user?", id ? `Update the account of <strong>${esc(u.fullName)}</strong>.` : `Create an approved account for <strong>${esc(v.fullName)}</strong> as ${esc(v.role)}.`, { ok: id ? "Save" : "Create" }))) return false;
      if (id) { const old = u.role; I.store.update("users", id, { fullName: v.fullName, empId: v.empId, email: v.email, phone: v.phone, department: v.department, designation: v.designation, plant: v.plant, role: v.role }); I.audit("Edit user", "User", id, old !== v.role ? `Role ${old} → ${v.role}` : "Profile edited", user); }
      else { const nu = { id: I.uid("USR"), fullName: v.fullName, empId: v.empId, email: v.email, phone: v.phone, department: v.department, designation: v.designation, plant: v.plant, role: v.role, status: "Approved", pwHash: I.auth.hash(v.password), createdAt: I.now(), approvedBy: user.fullName }; I.store.insert("users", nu); I.audit("Create user", "User", nu.id, nu.fullName, user); }
      U.toast(id ? "User updated." : "User created."); draw(); } }] });
  };
  const edit = (id) => form(id);
  draw();
});
