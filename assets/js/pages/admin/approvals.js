IDDP.page({ ws: "admin", nav: "approvals", title: "Stakeholder Approvals" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk();
  let tab = "Pending";
  const draw = () => {
    const users = I.store.all("users").filter((u) => u.id !== user.id), by = (s) => users.filter((u) => u.status === s);
    el.innerHTML = `${U.pageHead({ eyebrow: "People & access", title: "Stakeholder approvals", subtitle: "Review, approve or reject registration requests. You may modify the requested role before approval." })}
    <div class="grid g-3 stagger">${["Pending", "Approved", "Rejected"].map((s) => U.kpi({ label: s, value: by(s).length, icon: s === "Pending" ? "clock" : s === "Approved" ? "check-circle" : "x-circle", color: s === "Pending" ? "warn" : s === "Approved" ? "ok" : "danger" })).join("")}</div>
    <div class="card card-flush mt-4"><div class="tabs" style="padding:0 16px;margin:0">${["Pending", "Approved", "Rejected"].map((s) => `<button class="tab ${tab === s ? "on" : ""}" data-t="${s}">${s} (${by(s).length})</button>`).join("")}</div><div id="tbl"></div></div>`;
    I.$$("[data-t]", el).forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
    U.table(I.$("#tbl", el), { rows: by(tab), pageSize: 8, empty: { title: `No ${tab.toLowerCase()} registrations`, icon: "users" }, columns: [
      { key: "fullName", label: "Applicant", render: (u) => `<div class="flex gap-2 items-center"><span class="avatar">${esc(I.initials(u.fullName))}</span><div><strong>${esc(u.fullName)}</strong><br><small class="muted">${esc(u.email)}</small></div></div>` },
      { key: "empId", label: "Employee ID", render: (u) => `<span class="mono">${esc(u.empId)}</span>` }, { key: "role", label: "Requested role", render: (u) => `<span class="badge b-accent plain">${esc(u.role)}</span>` },
      { key: "department", label: "Dept / Plant", render: (u) => `${esc(u.department)}<br><small class="muted">${esc(u.plant)}</small>` }, { key: "createdAt", label: "Requested", render: (u) => I.fmtDate(u.createdAt) },
      { key: "_a", label: "", sortable: false, cls: "right", render: (u) => u.status === "Pending" ? `<button class="btn btn-ok btn-sm" data-a="${u.id}">${icon("check")} Approve</button> <button class="btn btn-danger btn-sm" data-r="${u.id}">${icon("x")} Reject</button>` : u.status === "Rejected" ? `<button class="btn btn-secondary btn-sm" data-a="${u.id}">Reconsider</button>` : `<small class="muted">${I.fmtDate(u.approvedAt)}</small>` }],
      onRender: (h) => { I.$$("[data-a]", h).forEach((b) => (b.onclick = () => approve(b.dataset.a))); I.$$("[data-r]", h).forEach((b) => (b.onclick = () => reject(b.dataset.r))); } });
  };
  const approve = async (id) => {
    const u = I.store.get("users", id);
    const v = await U.ask({ title: `Approve ${esc(u.fullName)}`, ok: "Approve access", message: `Requested role: <strong>${esc(u.role)}</strong>. Change it below if needed.`, fields: [{ name: "role", label: "Assigned role", type: "select", options: lk.roles, value: u.role, required: true }, { name: "remarks", label: "Approval remarks (optional)", type: "textarea", validate: () => null }] });
    if (!v) return; I.store.update("users", id, { status: "Approved", role: v.role, approvedAt: I.now(), approvedBy: user.fullName }); I.audit("Approve user", "User", id, `${u.fullName} approved as ${v.role}`, user);
    I.notify({ userId: id }, "Account approved", "You can now sign in to IDDP.", "pages/auth/login.html", "check-circle"); U.toast(`${u.fullName} approved as ${v.role}.`); draw();
  };
  const reject = async (id) => {
    const u = I.store.get("users", id);
    const v = await U.ask({ title: `Reject ${esc(u.fullName)}`, ok: "Reject registration", danger: true, fields: [{ name: "remarks", label: "Reason for rejection", type: "textarea", required: true, validate: V.remarks("Reason", 5, 500) }] });
    if (!v) return; I.store.update("users", id, { status: "Rejected", rejectedAt: I.now(), rejectionRemarks: v.remarks }); I.audit("Reject user", "User", id, `${u.fullName}: ${v.remarks}`, user); U.toast("Registration rejected.", "warn"); draw();
  };
  draw();
});
