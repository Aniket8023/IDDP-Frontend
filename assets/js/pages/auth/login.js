IDDP.publicPage(async () => {
  const I = IDDP, { $, icon, esc } = I, A = I.auth;
  const existing = A.current();
  if (existing && !I.qs("switch")) { location.replace(A.home(existing.role)); return; }

  $("#sideList").innerHTML = [["shield-check", "Role-based access with full audit trail"], ["cpu", "Rule-based disposition recommendations"], ["recycle", "Recovery, reuse and ESG reporting built in"]].map(([i, t]) => `<li>${icon(i)}<span>${t}</span></li>`).join("");
  $("#emailWrap").innerHTML = `${icon("mail")}<input class="input" id="email" name="email" type="email" autocomplete="username" placeholder="you@company.com">`;
  const themeBtn = $("#themeBtn"); const paint = () => (themeBtn.innerHTML = icon(I.theme.get() === "dark" ? "sun" : "moon")); paint(); themeBtn.onclick = () => { I.theme.toggle(); paint(); };

  const role = $("#role"); role.innerHTML += A.ROLE_NAMES.map((r) => `<option>${esc(r)}</option>`).join("");
  const wanted = I.qs("role"); if (wanted && A.ROLE_NAMES.includes(wanted)) role.value = wanted;
  const remembered = localStorage.getItem("iddp.email"); if (remembered) { $("#email").value = remembered; $("#remember").checked = true; }

  const pw = $("#password"), tp = $("#togglePw"); tp.innerHTML = icon("eye");
  tp.onclick = () => { const show = pw.type === "password"; pw.type = show ? "text" : "password"; tp.innerHTML = icon(show ? "eye-off" : "eye"); tp.setAttribute("aria-label", show ? "Hide password" : "Show password"); };

  const demos = [["Admin / Plant Head", "admin@iddp.com", "Admin@123"], ["Quality Engineer", "qe@iddp.com", "Pass@1234"], ["Operator", "operator@iddp.com", "Pass@1234"], ["Quality Inspector", "inspector@iddp.com", "Pass@1234"], ["Service Center Engineer", "service@iddp.com", "Pass@1234"], ["Recovery Engineer", "recovery@iddp.com", "Pass@1234"], ["Sustainability Engineer", "esg@iddp.com", "Pass@1234"]];
  $("#demoGrid").innerHTML = demos.map((d, i) => `<button type="button" data-i="${i}">${esc(d[0])}<small>${esc(d[1])}</small></button>`).join("");
  $("#demoGrid").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const d = demos[b.dataset.i]; $("#email").value = d[1]; pw.value = d[2]; role.value = d[0]; $("#loginAlert").innerHTML = ""; I.ui.toast("Credentials filled. Click Sign in.", "info", d[0]); });

  const form = $("#loginForm"), alertBox = $("#loginAlert");
  const showAlert = (msg, type = "danger") => { alertBox.innerHTML = `<div class="alert ${type}" style="margin-bottom:16px">${icon(type === "danger" ? "alert-circle" : "info")}<div>${esc(msg)}</div></div>`; };
  form.addEventListener("submit", (e) => {
    e.preventDefault(); alertBox.innerHTML = "";
    const ok = I.validate.run(form, { email: (v) => (!v ? "Email address is required." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Enter a valid email address." : null), password: I.validate.required("Password") });
    if (!ok) { showAlert("Please correct the highlighted fields."); return; }
    const btn = $("#loginBtn"); btn.classList.add("loading"); btn.disabled = true;
    setTimeout(() => {
      const r = A.login($("#email").value.trim(), pw.value, role.value);
      btn.classList.remove("loading"); btn.disabled = false;
      if (!r.ok) { showAlert(r.msg, r.pending ? "warn" : "danger"); return; }
      $("#remember").checked ? localStorage.setItem("iddp.email", r.user.email) : localStorage.removeItem("iddp.email");
      const next = I.qs("next"); location.href = next && next.startsWith("/") && next.includes("/pages/") ? next : A.home(r.user.role);
    }, 450);
  });
});
