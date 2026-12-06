/* Authentication, sessions, role workspaces, audit + notifications. Demo-grade (client side only). */
(function (I) {
  const S = I.store;
  const A = I.auth = {};

  /* Workspace definition per role key */
  A.WORKSPACES = {
    operator:       { dir: "operator",       label: "Operator",                 roles: ["Operator", "Quality Inspector", "Service Center Engineer"], icon: "clipboard" },
    quality:        { dir: "quality",        label: "Quality Engineer",         roles: ["Quality Engineer"], icon: "flask" },
    admin:          { dir: "admin",          label: "Admin / Plant Head",       roles: ["Admin / Plant Head"], icon: "shield-check" },
    recovery:       { dir: "recovery",       label: "Recovery Engineer",        roles: ["Recovery Engineer"], icon: "recycle" },
    sustainability: { dir: "sustainability", label: "Sustainability Engineer",  roles: ["Sustainability Engineer"], icon: "leaf" }
  };
  A.ROLE_NAMES = Object.values(A.WORKSPACES).flatMap((w) => w.roles);
  A.roleKey = (roleName) => Object.keys(A.WORKSPACES).find((k) => A.WORKSPACES[k].roles.includes(roleName)) || "operator";
  A.home = (roleName) => I.url(`pages/${A.WORKSPACES[A.roleKey(roleName)].dir}/dashboard.html`);

  /* Non-cryptographic hash. Demo only: never do this in production. */
  A.hash = (s) => { let h1 = 0x811c9dc5, h2 = 5381; const t = "iddp::" + s; for (let i = 0; i < t.length; i++) { h1 ^= t.charCodeAt(i); h1 = Math.imul(h1, 16777619); h2 = (h2 * 33) ^ t.charCodeAt(i); } return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16); };

  A.current = () => { const s = JSON.parse(localStorage.getItem("iddp.session") || "null"); if (!s) return null; const u = S.get("users", s.userId); return u && u.status === "Approved" ? u : null; };

  A.login = (email, password, roleName) => {
    const u = S.all("users").find((x) => x.email.toLowerCase() === String(email).toLowerCase());
    if (!u || u.pwHash !== A.hash(password)) return { ok: false, msg: "Invalid email or password." };
    if (roleName && A.roleKey(roleName) !== A.roleKey(u.role)) return { ok: false, msg: `This account is registered as ${u.role}, not ${roleName}.` };
    if (u.status === "Pending") return { ok: false, pending: true, msg: "Approval Pending: an administrator must approve your registration before you can sign in." };
    if (u.status === "Rejected") return { ok: false, msg: "Your registration was rejected. Please contact your administrator." };
    if (u.status === "Suspended") return { ok: false, msg: "This account is suspended. Please contact your administrator." };
    localStorage.setItem("iddp.session", JSON.stringify({ userId: u.id, at: I.now() }));
    S.update("users", u.id, { lastLogin: I.now() });
    I.audit("Login", "User", u.id, "Signed in", u);
    return { ok: true, user: u };
  };
  A.logout = () => { const u = A.current(); if (u) I.audit("Logout", "User", u.id, "Signed out", u); localStorage.removeItem("iddp.session"); location.href = I.url("index.html"); };

  /* Guard: call at the start of every protected page. Returns the user or redirects. */
  A.require = (workspaceKey) => {
    const u = A.current();
    if (!u) { location.replace(I.url("pages/auth/login.html") + "?next=" + encodeURIComponent(location.pathname)); return null; }
    if (workspaceKey && workspaceKey !== "any" && A.roleKey(u.role) !== workspaceKey) { location.replace(A.home(u.role)); return null; }
    return u;
  };

  A.register = (d) => {
    const code = S.all("access-codes").find((c) => c.code.toLowerCase() === String(d.accessCode).toLowerCase());
    if (!code) return { ok: false, field: "accessCode", msg: "Invalid organization access code." };
    if (code.status !== "Active" || (code.expires && code.expires < I.today())) return { ok: false, field: "accessCode", msg: "This access code is expired or revoked." };
    if (code.maxUses && code.used >= code.maxUses) return { ok: false, field: "accessCode", msg: "This access code has reached its usage limit." };
    const user = { id: I.uid("USR"), fullName: d.fullName, empId: d.empId, email: d.email, phone: d.phone, department: d.department, designation: d.designation, plant: d.plant, role: d.role, status: "Pending", pwHash: A.hash(d.password), createdAt: I.now(), accessCode: code.code };
    S.insert("users", user);
    S.update("access-codes", code.id, (c) => { c.used = (c.used || 0) + 1; });
    I.audit("Register", "User", user.id, `Registration submitted as ${user.role}`, user);
    I.notify({ role: "admin" }, "New registration awaiting approval", `${user.fullName} (${user.role}) has requested access.`, "pages/admin/approvals.html", "user-check");
    return { ok: true, user };
  };

  /* ---------- audit + notifications (global helpers) ---------- */
  I.audit = (action, entity, entityId, detail, actor) => {
    const u = actor || A.current();
    S.insert("audit", { id: I.uid("AUD"), at: I.now(), actorId: u ? u.id : "system", actor: u ? u.fullName : "System", role: u ? u.role : "-", action, entity, entityId, detail });
  };

  /* to: {userId} | {role: workspaceKey} | {all:true} */
  I.notify = (to, title, message, link, icon = "bell") => {
    S.insert("notifications", { id: I.uid("NTF"), at: I.now(), to, title, message, link: link || "", icon, readBy: [] });
  };
  I.myNotifications = (user) => S.all("notifications").filter((n) => n.to.all || n.to.userId === user.id || (n.to.role && n.to.role === A.roleKey(user.role)));
  I.unreadCount = (user) => I.myNotifications(user).filter((n) => !(n.readBy || []).includes(user.id)).length;
  I.markRead = (user, id) => S.update("notifications", id, (n) => { n.readBy = n.readBy || []; if (!n.readBy.includes(user.id)) n.readBy.push(user.id); });
  I.markAllRead = (user) => I.myNotifications(user).forEach((n) => I.markRead(user, n.id));
})(window.IDDP);
