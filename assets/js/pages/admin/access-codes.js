IDDP.page({ ws: "admin", nav: "access-codes", title: "Organization Access Codes" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk();
  const state = (c) => (c.status === "Revoked" ? "Revoked" : c.expires < I.today() || (c.maxUses && c.used >= c.maxUses) ? "Expired" : "Active");
  const draw = () => {
    const codes = I.store.all("access-codes").map((c) => ({ ...c, status: state(c) }));
    el.innerHTML = `${U.pageHead({ eyebrow: "People & access", title: "Organization access codes", subtitle: "Codes are required at registration. Generate, track usage and revoke them.", actions: `<button class="btn" id="gen">${icon("key")} Generate code</button>` })}
    <div class="grid g-4 stagger">${U.kpi({ label: "Active codes", value: codes.filter((c) => c.status === "Active").length, icon: "key", color: "ok" })}${U.kpi({ label: "Expired", value: codes.filter((c) => c.status === "Expired").length, icon: "clock", color: "warn" })}${U.kpi({ label: "Revoked", value: codes.filter((c) => c.status === "Revoked").length, icon: "x-circle", color: "danger" })}${U.kpi({ label: "Registrations via codes", value: I.sum(codes, (c) => c.used), icon: "users", color: "info" })}</div>
    <div class="card card-flush mt-4"><div id="tbl"></div></div>`;
    U.table(I.$("#tbl", el), { rows: codes, pageSize: 8, columns: [
      { key: "code", label: "Access code", render: (c) => `<strong class="mono">${esc(c.code)}</strong> <button class="btn btn-ghost btn-sm" data-c="${esc(c.code)}" aria-label="Copy">${icon("link")}</button>` }, { key: "plant", label: "Plant" }, { key: "roleScope", label: "Scope" },
      { key: "used", label: "Usage", render: (c) => `<div class="progress" style="width:110px"><i data-w="${I.pct(c.used, c.maxUses)}"></i></div><small class="muted">${c.used} / ${c.maxUses}</small>` }, { key: "expires", label: "Expires", render: (c) => I.fmtDate(c.expires) },
      { key: "status", label: "Status", render: (c) => U.badge(c.status, "gen") }, { key: "_a", label: "", sortable: false, cls: "right", render: (c) => (c.status === "Active" ? `<button class="btn btn-ghost btn-sm text-danger" data-r="${c.id}">Revoke</button>` : "") }],
      onRender: (h) => { I.runBars(h); I.$$("[data-c]", h).forEach((b) => (b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.c); U.toast("Code copied to clipboard.", "info"); })); I.$$("[data-r]", h).forEach((b) => (b.onclick = async () => { if (await U.confirm("Revoke this access code?", "New registrations with this code will be blocked.", { danger: true, ok: "Revoke" })) { I.store.update("access-codes", b.dataset.r, { status: "Revoked" }); I.audit("Revoke access code", "AccessCode", b.dataset.r, "Revoked", user); U.toast("Code revoked.", "warn"); draw(); } })); } });
    I.$("#gen", el).onclick = async () => {
      const exp = new Date(); exp.setMonth(exp.getMonth() + 6);
      const v = await U.ask({ title: "Generate access code", ok: "Generate", fields: [{ name: "plant", label: "Plant", type: "select", options: lk.plants, required: true }, { name: "roleScope", label: "Role scope", type: "select", options: ["Any", ...lk.roles], value: "Any", required: true }, { name: "expires", label: "Expiry date", type: "date", value: exp.toISOString().slice(0, 10), required: true, validate: (x) => (!x ? "Expiry date is required." : x <= I.today() ? "Expiry must be in the future." : null) }, { name: "maxUses", label: "Maximum uses", type: "number", value: "25", required: true, validate: (x) => (!x || +x < 1 || +x > 1000 ? "Enter 1-1000." : null) }] });
      if (!v) return; const code = `IDDP-${v.plant.split(" ")[0].toUpperCase().slice(0, 6)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      I.store.insert("access-codes", { id: I.uid("AC"), code, plant: v.plant, roleScope: v.roleScope, status: "Active", created: I.today(), expires: v.expires, maxUses: +v.maxUses, used: 0, createdBy: user.fullName }); I.audit("Generate access code", "AccessCode", code, `${v.plant}, ${v.roleScope}`, user);
      U.modal({ title: "Access code generated", body: `<div class="center"><p class="muted">Share this code with the new stakeholders.</p><h1 class="mono" style="letter-spacing:.06em;color:var(--accent)">${esc(code)}</h1></div>`, buttons: [{ label: "Done" }] }); draw();
    };
  };
  draw();
});
