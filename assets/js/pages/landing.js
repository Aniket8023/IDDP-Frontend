(function (I) {
  const { $, icon, esc } = I, A = I.auth;
  let user = null; try { user = A.current(); } catch (e) { user = null; }
  const dash = user ? A.home(user.role) : null;

  const themeBtn = $("#themeBtn"); const paint = () => (themeBtn.innerHTML = icon(I.theme.get() === "dark" ? "sun" : "moon")); paint(); themeBtn.onclick = () => { I.theme.toggle(); paint(); };
  $("#yr").textContent = new Date().getFullYear();

  // header, hero and CTA depend on sign-in state
  if (user) {
    $("#navAuth").innerHTML = `<span class="who"><strong>${esc(user.fullName)}</strong><small>${esc(user.role)}</small></span><span class="avatar">${esc(I.initials(user.fullName))}</span><a class="btn btn-sm" href="${dash}">${icon("dashboard")} Dashboard</a><button class="btn btn-secondary btn-sm" id="navOut">${icon("logout")} Sign out</button>`;
    $("#navOut").onclick = () => I.confirmLogout();
    $("#welcome").innerHTML = `<div class="welcome-back"><span class="avatar">${esc(I.initials(user.fullName))}</span><span>Welcome back, <strong>${esc(user.fullName.split(" ")[0])}</strong><br><small>Signed in as ${esc(user.role)}</small></span></div>`;
    $("#heroCta").innerHTML = `<a class="btn btn-lg" href="${dash}">${icon("dashboard")} Open my dashboard</a><button class="btn btn-lg btn-glass" id="heroOut">${icon("logout")} Sign out</button>`;
    $("#heroOut").onclick = () => I.confirmLogout();
    $("#rolesSub").textContent = "You are signed in. Open your workspace or switch role.";
    $("#ctaTitle").textContent = `Continue as ${user.fullName.split(" ")[0]}`; $("#ctaText").textContent = "Pick up right where you left off.";
    $("#ctaBtn").innerHTML = `<a class="btn btn-lg btn-white" href="${dash}">Go to my dashboard ${icon("arrow-right")}</a>`;
  } else {
    $("#navAuth").innerHTML = `<a class="btn btn-secondary btn-sm" href="pages/auth/login.html">Sign in</a><a class="btn btn-sm" href="pages/auth/register.html">Get started</a>`;
    $("#heroCta").innerHTML = `<a class="btn btn-lg" href="pages/auth/login.html">Sign in ${icon("arrow-right")}</a><a class="btn btn-lg btn-glass" href="pages/auth/register.html">Request access</a>`;
    $("#ctaBtn").innerHTML = `<a class="btn btn-lg btn-white" href="pages/auth/login.html">Open the demo ${icon("arrow-right")}</a>`;
  }

  // hero visual + points
  $("#ring").innerHTML = I.charts.ring(87);
  [["ci1", "flask"], ["ci2", "scale"], ["ci3", "recycle"]].forEach(([id, ic]) => ($("#" + id).innerHTML = icon(ic)));
  [["hp1", "check-circle", "Rule-based recommendations"], ["hp2", "shield-check", "Role-based access"], ["hp3", "archive", "Full audit trail"]].forEach(([id, ic, t]) => ($("#" + id).innerHTML = `${icon(ic)} ${t}`));

  // how it works
  const steps = [["alert", "Report", "Log defects and customer returns."], ["database", "Collect", "Product history joins the case."], ["flask", "Analyse", "Find the root cause."], ["cpu", "Recommend", "Get a clear suggestion."], ["scale", "Approve", "Approve or override."], ["target", "Execute", "Act and record the outcome."], ["book", "Learn", "Every case builds knowledge."]];
  $("#steps").innerHTML = steps.map(([ic, t, d], i) => `<div class="flow-step reveal" style="transition-delay:${i * 70}ms"><span class="no">${i + 1}</span><div class="dot">${icon(ic)}</div><h5>${t}</h5><p>${d}</p></div>`).join("");

  // why
  const feats = [["cpu", "#0d9488", "Clear recommendations", "Rules and similar past cases suggest rework, repair or scrap, and show their reasoning."], ["scale", "#6366f1", "You stay in control", "Engineers and Plant Heads can override any suggestion with a written reason."], ["recycle", "#16a34a", "Value, not waste", "Recovery scores and reusable components keep value in the loop."]];
  $("#featGrid").innerHTML = feats.map(([ic, c, t, d], i) => `<div class="card hover feat reveal" style="--c:${c};transition-delay:${i * 80}ms"><div class="feat-ic">${icon(ic)}</div><h4>${t}</h4><p class="muted mb-0">${d}</p></div>`).join("");

  // roles
  const roles = [["operator", "Operator", "clipboard", "Report and track NCRs", "#0ea5e9", "#14b8a6"], ["quality", "Quality Engineer", "flask", "Investigate and recommend", "#0d9488", "#22c55e"], ["admin", "Admin / Plant Head", "shield-check", "Approve and monitor", "#6366f1", "#0ea5e9"], ["recovery", "Recovery Engineer", "recycle", "Recover value from scrap", "#f59e0b", "#ef4444"], ["sustainability", "Sustainability Engineer", "leaf", "ESG and recovery metrics", "#16a34a", "#84cc16"]];
  const mine = user ? A.roleKey(user.role) : null;
  $("#roleGrid").innerHTML = roles.map(([k, n, ic, d, c1, c2], i) => { const isMine = k === mine; const href = isMine ? dash : `pages/auth/login.html?role=${encodeURIComponent(n)}${user ? "&switch=1" : ""}`; return `<a class="role ${isMine ? "mine" : ""} reveal" style="--c1:${c1};--c2:${c2};transition-delay:${i * 60}ms" href="${href}">${isMine ? '<span class="you">You</span>' : ""}<span class="role-ic">${icon(ic)}</span><h4>${esc(n)}</h4><p>${esc(d)}</p><span class="go">${isMine ? "Open dashboard" : user ? "Switch to this role" : "Sign in"} ${icon("arrow-right")}</span></a>`; }).join("");

  I.reveal();
})(window.IDDP);
