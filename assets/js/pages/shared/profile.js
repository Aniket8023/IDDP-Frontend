IDDP.page({ ws: "any", nav: "shared/profile", title: "My Account" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, lk = I.lk(), F = U.field;
  const mine = I.store.all("audit").filter((a) => a.actorId === user.id).slice(0, 8);
  el.innerHTML = `${U.pageHead({ eyebrow: "Account", title: "My account", subtitle: "Your profile, security and preferences." })}
  <div class="grid g-main">
    <div class="grid" style="align-content:start">
      <div class="card"><div class="flex gap-4 items-center wrap"><span class="avatar lg">${esc(I.initials(user.fullName))}</span><div><h2 class="mb-0">${esc(user.fullName)}</h2><p class="muted mb-0">${esc(user.designation)} · ${esc(user.department)}</p><div class="mt-2"><span class="badge b-accent">${esc(user.role)}</span> ${U.badge(user.status, "user")}</div></div></div><hr>
        ${U.dl([["Employee ID", `<span class="mono">${esc(user.empId)}</span>`], ["Email", esc(user.email)], ["Contact", esc(user.phone)], ["Plant", esc(user.plant)], ["Member since", I.fmtDate(user.createdAt)], ["Last login", I.fmtDate(user.lastLogin, true)]])}</div>
      <form class="card" id="profForm" novalidate><div class="card-head"><h3>${icon("edit")} Edit profile</h3></div><div class="form-grid">
        ${F({ name: "fullName", label: "Full name", required: true, value: user.fullName })}${F({ name: "phone", label: "Contact number", required: true, value: user.phone, max: 10 })}
        ${F({ name: "department", label: "Department", type: "select", options: lk.departments, value: user.department })}${F({ name: "plant", label: "Plant location", type: "select", options: lk.plants, value: user.plant })}
        <div class="field full"><button class="btn" type="submit">${icon("check")} Save profile</button></div></div></form>
      <form class="card" id="pwForm" novalidate><div class="card-head"><h3>${icon("lock")} Change password</h3></div><div class="form-grid">
        ${F({ name: "current", label: "Current password", type: "password", required: true, full: true })}${F({ name: "password", label: "New password", type: "password", required: true })}${F({ name: "confirm", label: "Confirm new password", type: "password", required: true })}
        <div class="field full"><button class="btn" type="submit">${icon("key")} Update password</button></div></div></form>
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><div class="card-head"><h3>${icon("sliders")} Preferences</h3></div>
        <div class="stat-line"><span>Dark theme</span><label class="switch"><input type="checkbox" id="darkSw" ${I.theme.get() === "dark" ? "checked" : ""}><span></span></label></div>
        <div class="stat-line"><span>Email notifications (demo)</span><label class="switch"><input type="checkbox" checked><span></span></label></div></div>
      <div class="card"><div class="card-head"><h3>${icon("history")} My recent activity</h3></div>${mine.length ? `<ul class="timeline">${mine.map((a) => `<li class="done"><div class="t-title">${esc(a.action)}</div><div class="t-meta">${esc(a.entityId)} · ${I.ago(a.at)}</div></li>`).join("")}</ul>` : U.empty("No activity", "", "history")}</div>
      <div class="card"><div class="card-head"><h3>${icon("database")} Demo data</h3></div><p class="muted">All data lives in this browser. Reset restores the original seed JSON.</p><button class="btn btn-danger btn-sm" id="resetData">${icon("refresh")} Reset demo data</button></div>
    </div>
  </div>`;
  I.$("#darkSw", el).onchange = (e) => { I.theme.set(e.target.checked ? "dark" : "light"); };
  const pf = I.$("#profForm", el), pr = { fullName: V.fullName, phone: V.phone }; V.live(pf, pr);
  pf.addEventListener("submit", async (e) => { e.preventDefault(); if (!V.run(pf, pr)) return; if (!(await U.confirm("Save profile changes?", "Your name, contact number, department and plant will be updated."))) return; const v = I.fieldVals(pf); I.store.update("users", user.id, v); I.audit("Update profile", "User", user.id, "Profile edited", user); U.toast("Profile saved."); setTimeout(() => location.reload(), 600); });
  const wf = I.$("#pwForm", el), wr = { current: (v) => (I.auth.hash(v) === user.pwHash ? null : "Current password is incorrect."), password: V.password, confirm: (v, f) => V.confirm(f.elements.password.value)(v) }; V.live(wf, wr);
  wf.addEventListener("submit", async (e) => { e.preventDefault(); if (!V.run(wf, wr)) return; if (!(await U.confirm("Change password?", "You will use the new password the next time you sign in."))) return; I.store.update("users", user.id, { pwHash: I.auth.hash(wf.elements.password.value) }); I.audit("Change password", "User", user.id, "Password changed", user); wf.reset(); U.toast("Password updated."); });
  I.$("#resetData", el).onclick = async () => { if (await U.confirm("Reset demo data?", "All NCRs, users and changes you made will be replaced with the original seed data. You will be signed out.", { ok: "Reset", danger: true })) { await I.store.reset(); location.href = I.url("pages/auth/login.html"); } };
});
