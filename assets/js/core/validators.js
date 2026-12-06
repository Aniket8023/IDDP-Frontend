/* Validation rules taken from the product backlog (US001 registration, US013 NCR search, etc.). */
(function (I) {
  const V = I.validate = {};
  const ok = null;

  V.fullName = (v) => !v ? "Full name is required." : !/^[A-Za-z ]+$/.test(v) ? "Only alphabets and spaces are allowed." : v.trim().length < 3 || v.trim().length > 100 ? "Name must be 3-100 characters." : ok;
  V.employeeId = (v, users = [], selfId) => !v ? "Employee ID is required." : !/^[A-Za-z0-9_-]+$/.test(v) ? "Use alphanumeric characters with - or _ only." : users.some((u) => u.empId.toLowerCase() === v.toLowerCase() && u.id !== selfId) ? "This Employee ID is already registered." : ok;
  V.email = (v, users = [], selfId) => !v ? "Email address is required." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Enter a valid email address." : users.some((u) => u.email.toLowerCase() === v.toLowerCase() && u.id !== selfId) ? "This email is already registered." : ok;
  V.phone = (v) => !v ? "Contact number is required." : !/^\d{10}$/.test(v) ? "Contact number must be exactly 10 digits." : !/^[6-9]/.test(v) ? "Contact number must start with 6, 7, 8 or 9." : ok;
  V.required = (label) => (v) => !v ? `${label} is required.` : ok;
  V.password = (v) => {
    if (!v) return "Password is required.";
    if (v.length < 8) return "Minimum 8 characters.";
    if (!/[A-Z]/.test(v)) return "Include at least one uppercase letter.";
    if (!/[a-z]/.test(v)) return "Include at least one lowercase letter.";
    if (!/\d/.test(v)) return "Include at least one number.";
    if (!/[^A-Za-z0-9]/.test(v)) return "Include at least one special character.";
    return ok;
  };
  V.confirm = (pw) => (v) => !v ? "Please confirm the password." : v !== pw ? "Passwords do not match." : ok;
  V.passwordScore = (v) => { let s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v)) s++; if (/[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++; return s; };
  V.remarks = (label, min = 5, max = 500) => (v) => !v || !v.trim() ? `${label} is required.` : v.trim().length < min ? `${label} must be at least ${min} characters.` : v.length > max ? `${label} must be at most ${max} characters.` : ok;

  /* NCR search (US013): at least one criterion, format checks, date range rules */
  V.ncrSearch = (f) => {
    const e = {};
    const any = Object.values(f).some((x) => String(x || "").trim() !== "");
    if (!any) { e._ = "Please enter at least one search criterion."; return e; }
    if (f.ncrId) { if (!/^[A-Za-z0-9_-]+$/.test(f.ncrId)) e.ncrId = "NCR ID must contain only alphanumeric characters and - or _."; else if (f.ncrId.length < 5 || f.ncrId.length > 30) e.ncrId = "NCR ID must be 5-30 characters."; }
    if (f.serial) { if (!/^[A-Za-z0-9]+$/.test(f.serial)) e.serial = "Serial number must be alphanumeric."; else if (f.serial.length < 5 || f.serial.length > 30) e.serial = "Serial number must be 5-30 characters."; }
    const today = I.today();
    if (f.from && f.from > today) e.from = "Future dates are not allowed.";
    if (f.to && f.to > today) e.to = "Future dates are not allowed.";
    if (f.from && f.to && f.from > f.to) e.from = "From Date cannot be greater than To Date.";
    if ((f.from && !f.to) || (!f.from && f.to)) e.to = e.to || "Date range needs both From and To dates.";
    return e;
  };

  /* Generic form binder: rules = {fieldName: fn(value, form) -> error|null}. Returns true when valid. */
  V.run = (form, rules, showAll = true) => {
    let valid = true;
    Object.entries(rules).forEach(([name, fn]) => {
      const el = form.elements[name]; if (!el) return;
      const val = el.type === "checkbox" ? el.checked : (el.value || "").trim();
      const msg = fn(val, form);
      const field = el.closest(".field"); if (!field) return;
      field.classList.toggle("error", !!msg && showAll);
      const err = field.querySelector(".err"); if (err) err.textContent = msg || "";
      if (msg) valid = false;
    });
    return valid;
  };
  V.live = (form, rules) => {
    Object.keys(rules).forEach((name) => {
      const el = form.elements[name]; if (!el) return;
      ["blur", "change"].forEach((ev) => el.addEventListener(ev, () => V.run(form, { [name]: rules[name] })));
      el.addEventListener("input", () => { const f = el.closest(".field"); if (f && f.classList.contains("error")) V.run(form, { [name]: rules[name] }); });
    });
  };
})(window.IDDP);
