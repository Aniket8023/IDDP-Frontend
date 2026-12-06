IDDP.page({ ws: "any", nav: "shared/notifications", title: "Notifications" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  let filter = "all";
  const draw = () => {
    const all = I.myNotifications(user), un = all.filter((n) => !(n.readBy || []).includes(user.id));
    const list = filter === "unread" ? un : all;
    el.innerHTML = `${U.pageHead({ eyebrow: "Account", title: "Notifications", subtitle: `${un.length} unread of ${all.length}`, actions: `<button class="btn btn-secondary" id="readAll">${icon("check")} Mark all as read</button>` })}
    <div class="chips mb-4"><button class="chip ${filter === "all" ? "on" : ""}" data-f="all">All (${all.length})</button><button class="chip ${filter === "unread" ? "on" : ""}" data-f="unread">Unread (${un.length})</button></div>
    <div class="card card-flush stagger-list">${list.length ? list.map((n) => { const read = (n.readBy || []).includes(user.id); return `<a class="pm-item ${read ? "" : "unread"}" style="padding:16px 20px" href="${n.link ? I.url(n.link) : "#"}" data-n="${n.id}"><span class="kpi-icon" style="width:44px;height:44px">${icon(n.icon || "bell")}</span><span style="flex:1"><strong>${esc(n.title)}</strong><br><span class="muted">${esc(n.message)}</span><br><small class="muted">${I.fmtDate(n.at, true)} · ${I.ago(n.at)}</small></span>${read ? "" : `<span class="badge b-accent plain">New</span>`}</a>`; }).join("") : U.empty("No notifications", "You're all caught up.", "bell")}</div>`;
    I.$$("[data-f]", el).forEach((b) => (b.onclick = () => { filter = b.dataset.f; draw(); }));
    I.$("#readAll", el).onclick = () => { I.markAllRead(user); I.refreshBell && I.refreshBell(); draw(); U.toast("All notifications marked as read."); };
    I.$$("[data-n]", el).forEach((a) => a.addEventListener("click", () => { I.markRead(user, a.dataset.n); }));
  };
  draw();
});
