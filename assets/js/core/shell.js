/* App shell: sidebar + topbar built once from a role -> menu config. IDDP.page() is the entry point for every protected page. */
(function (I) {
  const { $, $$, esc, icon } = { $: I.$, $$: I.$$, esc: I.esc, icon: I.icon };
  const A = I.auth;

  const NAV = {
    operator: [
      ["Overview", [["dashboard", "Dashboard", "dashboard"]]],
      ["NCR Management", [["create-ncr", "Create NCR", "plus-circle"], ["ncr-list", "My NCRs & Search", "search"], ["dispositions", "Disposition Decisions", "scale"]]],
      ["Account", [["../shared/notifications", "Notifications", "bell"], ["../shared/profile", "My Account", "user"]]]
    ],
    quality: [
      ["Overview", [["dashboard", "Dashboard", "dashboard"], ["ncr-queue", "NCR Queue", "inbox"]]],
      ["Investigate", [["investigation", "Investigation & RCA", "flask"], ["traceability", "Product Search", "search"], ["product-360", "Product 360° View", "cube"]]],
      ["Knowledge", [["case-search", "Historical Cases", "history"], ["knowledge-base", "Knowledge Repository", "book"]]],
      ["Disposition", [["recommendation", "Generate Recommendation", "cpu"], ["review", "Review & Approval", "clipboard"], ["overrides", "Override Management", "sliders"], ["feedback", "Plant Head Feedback", "message"], ["resubmission", "Resubmission", "rotate-ccw"], ["execution", "Execution Tracking", "target"], ["audit", "Audit History", "archive"]]],
      ["Account", [["../shared/notifications", "Notifications", "bell"], ["../shared/profile", "My Account", "user"]]]
    ],
    admin: [
      ["Overview", [["dashboard", "Dashboard", "dashboard"]]],
      ["People & Access", [["approvals", "Stakeholder Approvals", "user-check"], ["users", "User Accounts", "users"], ["roles", "Role Management", "shield"], ["access-codes", "Access Codes", "key"]]],
      ["Decisions", [["disposition-approval", "Approval & Override", "scale"], ["priority", "Case Priority", "flag"], ["disposition-history", "Disposition History", "history"]]],
      ["Analytics", [["failure-trends", "Failure Trends", "trend"], ["defect-analysis", "Defect Analysis", "pie"], ["rca-analysis", "Root Cause Analysis", "target"]]],
      ["Governance", [["data-import", "Enterprise Data Import", "database"], ["policies", "Policies & Rules", "book"], ["reports", "Reports & Audit Logs", "printer"]]],
      ["Account", [["../shared/notifications", "Notifications", "bell"], ["../shared/profile", "My Account", "user"]]]
    ],
    recovery: [
      ["Overview", [["dashboard", "Dashboard", "dashboard"]]],
      ["Recovery", [["inspections", "Inspection & Scores", "clipboard"], ["dismantling", "Dismantling Plans", "wrench"], ["components", "Reusable Components", "layers"], ["remanufacturing", "Remanufacturing", "refresh"], ["work-orders", "Work Orders", "list"], ["scrap-approval", "Scrap Approval", "trash"]]],
      ["Account", [["../shared/notifications", "Notifications", "bell"], ["../shared/profile", "My Account", "user"]]]
    ],
    sustainability: [
      ["Overview", [["dashboard", "Dashboard", "dashboard"]]],
      ["Sustainability", [["recovery-metrics", "Recovery Metrics", "recycle"], ["esg-reports", "ESG Reports", "leaf"]]],
      ["Account", [["../shared/notifications", "Notifications", "bell"], ["../shared/profile", "My Account", "user"]]]
    ]
  };

  function sidebar(ws, active, user) {
    const dir = A.WORKSPACES[ws].dir;
    const items = NAV[ws].map(([g, list]) => `<div class="nav-group">${esc(g)}</div>` + list.map(([id, label, ic]) => {
      const href = I.url(`pages/${id.startsWith("../") ? id.slice(3) : dir + "/" + id}.html`);
      const unread = id.includes("notifications") ? I.unreadCount(user) : 0;
      return `<a href="${href}" class="${active === id || (id.includes("shared") && active === id.slice(3)) ? "on" : ""}" title="${esc(label)}">${icon(ic)}<span>${esc(label)}</span>${unread ? `<b class="count" data-unread>${unread}</b>` : ""}</a>`;
    }).join("")).join("");
    return `<aside class="sidebar" id="sidebar"><a class="brand" href="${I.url("index.html")}"><span class="brand-mark">ID</span><span class="brand-text"><strong>IDDP</strong><small>Disposition Platform</small></span></a>
      <div class="role-pill"><i></i><span>${esc(A.WORKSPACES[ws].label)} workspace</span></div>
      <nav class="nav" aria-label="Main">${items}</nav>
      <div class="side-foot"><a href="#" id="logoutLink">${icon("logout")}<span>Sign out</span></a></div></aside>`;
  }

  function topbar(user) {
    return `<header class="topbar">
      <button class="icon-btn menu-btn-mobile" id="menuMobile" aria-label="Open menu">${icon("menu")}</button>
      <button class="icon-btn desktop-only" id="menuCollapse" aria-label="Toggle sidebar">${icon("sidebar")}</button>
      <form class="top-search" id="globalSearch" role="search">${icon("search")}<input type="search" placeholder="Search NCR ID, serial or batch…" aria-label="Global search" list="ncrHints"><datalist id="ncrHints"></datalist></form>
      <span class="grow"></span>
      <button class="icon-btn" id="themeBtn" aria-label="Toggle theme"></button>
      <div class="rel"><button class="icon-btn" id="bellBtn" aria-label="Notifications">${icon("bell")}<span class="dot" id="bellDot" hidden></span></button><div class="pop-menu" id="bellMenu" hidden></div></div>
      <div class="rel"><div class="user-chip" id="userChip" tabindex="0" role="button" aria-label="Account menu"><span class="avatar">${esc(I.initials(user.fullName))}</span><span class="who"><strong>${esc(user.fullName)}</strong><small>${esc(user.role)}</small></span>${icon("chevron-down")}</div>
        <div class="pop-menu" id="userMenu" hidden style="width:240px"><div class="pm-head"><div><strong>${esc(user.fullName)}</strong><br><small>${esc(user.email)}</small></div></div>
        <a class="row" href="${I.url("pages/shared/profile.html")}">${icon("user")} My account</a><a class="row" href="${I.url("pages/shared/notifications.html")}">${icon("bell")} Notifications</a><a class="row" href="#" id="logoutTop">${icon("logout")} Sign out</a></div></div></header>`;
  }

  function wire(ws, user) {
    const app = $(".app");
    const themeBtn = $("#themeBtn"); const paintTheme = () => { themeBtn.innerHTML = icon(I.theme.get() === "dark" ? "sun" : "moon"); };
    paintTheme(); themeBtn.onclick = () => { I.theme.toggle(); paintTheme(); };
    if (localStorage.getItem("iddp.collapsed") === "1") app.classList.add("collapsed");
    $("#menuCollapse").onclick = () => { app.classList.toggle("collapsed"); localStorage.setItem("iddp.collapsed", app.classList.contains("collapsed") ? "1" : "0"); };
    $("#menuMobile").onclick = () => app.classList.add("drawer");
    $(".backdrop").onclick = () => app.classList.remove("drawer");
    $$(".nav a").forEach((a) => a.addEventListener("click", () => app.classList.remove("drawer")));
    $$("#logoutLink,#logoutTop").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); I.confirmLogout(); }));

    // popovers
    const pops = [["#bellBtn", "#bellMenu"], ["#userChip", "#userMenu"]];
    pops.forEach(([b, m]) => { $(b).addEventListener("click", (e) => { e.stopPropagation(); const open = !$(m).hidden; pops.forEach(([, x]) => ($(x).hidden = true)); $(m).hidden = open; if (m === "#bellMenu" && !open) paintBell(); }); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".pop-menu")) pops.forEach(([, x]) => ($(x).hidden = true)); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") pops.forEach(([, x]) => ($(x).hidden = true)); });

    function paintBell() {
      const list = I.myNotifications(user).slice(0, 7), un = I.unreadCount(user);
      const dot = $("#bellDot"); dot.hidden = !un; dot.textContent = un > 9 ? "9+" : un;
      $$("[data-unread]").forEach((b) => { b.textContent = un; b.hidden = !un; });
      $("#bellMenu").innerHTML = `<div class="pm-head"><strong>Notifications</strong><a href="#" id="readAll" class="btn-sm">Mark all read</a></div><div class="pm-list">${list.length ? list.map((n) => `<a class="pm-item ${(n.readBy || []).includes(user.id) ? "" : "unread"}" href="${n.link ? I.url(n.link) : "#"}" data-n="${n.id}"><span class="kpi-icon" style="width:34px;height:34px;font-size:1rem">${icon(n.icon || "bell")}</span><span><strong>${esc(n.title)}</strong><br><small>${esc(n.message)}</small><br><small class="muted">${I.ago(n.at)}</small></span></a>`).join("") : I.ui.empty("All caught up", "No notifications yet.", "bell")}</div><a class="row" href="${I.url("pages/shared/notifications.html")}" style="justify-content:center;color:var(--accent);font-weight:600">View all</a>`;
      $$("[data-n]", $("#bellMenu")).forEach((a) => a.addEventListener("click", () => { I.markRead(user, a.dataset.n); }));
      const ra = $("#readAll"); if (ra) ra.onclick = (e) => { e.preventDefault(); e.stopPropagation(); I.markAllRead(user); paintBell(); };
    }
    paintBell(); I.refreshBell = paintBell;

    // global search: NCR id / serial / batch
    const hints = I.store.all("ncrs").slice(0, 60); $("#ncrHints").innerHTML = hints.map((n) => `<option value="${n.id}">${esc(n.title)}</option>`).join("");
    $("#globalSearch").addEventListener("submit", (e) => {
      e.preventDefault(); const q = $("input", e.target).value.trim().toLowerCase(); if (!q) return;
      const list = I.wf.scope(user); const hit = list.find((n) => n.id.toLowerCase() === q) || list.find((n) => (n.serial || "").toLowerCase() === q || (n.batch || "").toLowerCase() === q) || list.find((n) => n.id.toLowerCase().includes(q) || (n.title || "").toLowerCase().includes(q));
      if (hit) location.href = I.ncrLink(user, hit.id); else I.ui.toast("No matching NCR found for “" + q + "”.", "warn", "No Records Found");
    });
  }

  /* I.page(opts, async (ctx) => {...}). opts: {ws, nav, title?} */
  I.page = async (opts, render) => {
    document.body.dataset.role = "";
    try {
      await I.store.ready();
    } catch (e) { return; }
    const user = A.require(opts.ws); if (!user) return;
    const ws = A.roleKey(user.role); document.body.dataset.role = ws;
    document.title = (opts.title || "IDDP") + " · IDDP";
    document.body.innerHTML = `<div class="app">${sidebar(ws, opts.nav, user)}<div class="backdrop"></div><div class="main">${topbar(user)}<main class="content" id="content"></main><footer class="app-foot">© ${new Date().getFullYear()} IDDP · Intelligent Disposition Decision Platform · Demo data is stored in your browser only</footer></div></div>`;
    wire(ws, user);
    const el = $("#content");
    try { await render({ user, ws, el, I }); }
    catch (err) { console.error(err); el.innerHTML = `<div class="card">${I.ui.empty("Something went wrong", esc(err.message), "alert")}</div>`; }
    I.runCounters(el); I.runBars(el); I.autoAnimate();
  };

  /* Public pages (login, register, landing) */
  I.publicPage = async (fn) => { try { await I.store.ready(); } catch (e) { return; } await fn(); I.runCounters(); I.runBars(); I.reveal(); };
})(window.IDDP);
