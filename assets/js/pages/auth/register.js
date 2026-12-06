IDDP.publicPage(async () => {
  const I = IDDP, { $, icon, esc } = I, A = I.auth, V = I.validate, lk = I.store.doc("lookups");
  $("#sideList").innerHTML = [["user-check", "Admin reviews every registration"], ["key", "Organization access code required"], ["lock", "Strong password policy enforced"]].map(([i, t]) => `<li>${icon(i)}<span>${t}</span></li>`).join("");
  const themeBtn = $("#themeBtn"); const paint = () => (themeBtn.innerHTML = icon(I.theme.get() === "dark" ? "sun" : "moon")); paint(); themeBtn.onclick = () => { I.theme.toggle(); paint(); };

  const form = $("#regForm");
  const F = I.ui.field;
  form.innerHTML = [
    F({ name: "fullName", label: "Full name", required: true, placeholder: "e.g. Anita Deshmukh", max: 100 }),
    F({ name: "empId", label: "Employee ID", required: true, placeholder: "e.g. EMP3050", max: 20 }),
    F({ name: "email", label: "Email address", type: "email", required: true, placeholder: "you@company.com" }),
    F({ name: "phone", label: "Contact number", type: "tel", required: true, placeholder: "10-digit mobile", max: 10 }),
    F({ name: "department", label: "Department", type: "select", required: true, options: lk.departments }),
    F({ name: "designation", label: "Designation", type: "select", required: true, options: lk.designations }),
    F({ name: "plant", label: "Plant location", type: "select", required: true, options: lk.plants }),
    F({ name: "role", label: "Role", type: "select", required: true, options: lk.roles, value: I.qs("role") || "" }),
    `<div class="field"><label for="f_password">Password <span class="req">*</span></label><div class="input-group"><input class="input" id="f_password" name="password" type="password" autocomplete="new-password" placeholder="Min 8 chars, Aa1@"><button type="button" class="btn btn-ghost btn-icon suffix" data-eye aria-label="Show password">${icon("eye")}</button></div><div class="strength"><i id="strBar"></i></div><span class="hint" id="strTxt">Use upper, lower, number and a special character.</span><span class="err"></span></div>`,
    `<div class="field"><label for="f_confirm">Confirm password <span class="req">*</span></label><div class="input-group"><input class="input" id="f_confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Re-enter password"><button type="button" class="btn btn-ghost btn-icon suffix" data-eye aria-label="Show password">${icon("eye")}</button></div><span class="err"></span></div>`,
    F({ name: "accessCode", label: "Organization access code", required: true, placeholder: "e.g. IDDP-PUNE-2026", full: true }),
    `<div class="field full"><label class="check"><input type="checkbox" name="terms"> I confirm the details above are correct and accept the platform usage policy.</label><span class="err"></span></div>`,
    `<div class="field full"><button class="btn btn-lg btn-block" type="submit" id="regBtn">Submit registration</button></div>`
  ].join("");

  form.addEventListener("click", (e) => { const b = e.target.closest("[data-eye]"); if (!b) return; const inp = b.parentElement.querySelector("input"); const show = inp.type === "password"; inp.type = show ? "text" : "password"; b.innerHTML = icon(show ? "eye-off" : "eye"); });
  const users = () => I.store.all("users");
  const rules = {
    fullName: V.fullName, empId: (v) => V.employeeId(v, users()), email: (v) => V.email(v, users()), phone: V.phone,
    department: V.required("Department"), designation: V.required("Designation"), plant: V.required("Plant location"), role: V.required("Role"),
    password: V.password, confirm: (v, f) => V.confirm(f.elements.password.value)(v), accessCode: V.required("Access code"),
    terms: (v) => (v ? null : "You must confirm to continue.")
  };
  V.live(form, rules);

  const bar = $("#strBar"), txt = $("#strTxt");
  form.elements.password.addEventListener("input", (e) => {
    const s = V.passwordScore(e.target.value); bar.style.width = (s / 5) * 100 + "%";
    bar.style.background = s <= 2 ? "var(--danger)" : s <= 3 ? "var(--warn)" : s === 4 ? "var(--info)" : "var(--ok)";
    txt.textContent = e.target.value ? ["", "Very weak", "Weak", "Fair", "Good", "Strong"][s] : "Use upper, lower, number and a special character.";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const box = $("#regAlert"); box.innerHTML = "";
    if (!V.run(form, rules)) { box.innerHTML = `<div class="alert danger" style="margin-bottom:16px">${icon("alert-circle")}<div>Registration is blocked: mandatory fields are missing or contain invalid data.</div></div>`; form.querySelector(".field.error")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const v = I.fieldVals(form); const btn = $("#regBtn"); btn.classList.add("loading"); btn.disabled = true;
    setTimeout(() => {
      const r = A.register({ fullName: v.fullName, empId: v.empId, email: v.email, phone: v.phone, department: v.department, designation: v.designation, plant: v.plant, role: v.role, password: v.password, accessCode: v.accessCode });
      btn.classList.remove("loading"); btn.disabled = false;
      if (!r.ok) { const f = form.elements[r.field]?.closest(".field"); if (f) { f.classList.add("error"); f.querySelector(".err").textContent = r.msg; } box.innerHTML = `<div class="alert danger" style="margin-bottom:16px">${icon("alert-circle")}<div>${esc(r.msg)}</div></div>`; return; }
      $(".auth-box").innerHTML = `<div class="center page-in"><div class="kpi-icon" style="margin:0 auto 16px;width:72px;height:72px;font-size:2rem;--kpi-c:var(--ok)">${icon("check-circle")}</div><h1>Registration submitted</h1><p class="muted">Your account is in <strong>Approval Pending</strong> status. An Admin / Plant Head must approve it before you can sign in.</p><div class="alert info" style="text-align:left;margin:16px 0">${icon("info")}<div>Reference: <strong>${esc(r.user.id)}</strong> · ${esc(r.user.email)}</div></div><a class="btn btn-lg" href="login.html">Back to sign in</a></div>`;
    }, 500);
  });
});
