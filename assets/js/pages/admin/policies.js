IDDP.page({ ws: "admin", nav: "policies", title: "Prevention Policies & Company Rules" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, V = I.validate, { esc, icon } = I, F = U.field;
  const CATS = ["Prevention", "Company Rules", "Disposition Rules", "Quality Guidelines", "Operational Guidelines", "Sustainability"];
  let tab = "policies";
  const draw = () => {
    const pol = I.store.all("policies"), rules = I.store.all("rules");
    el.innerHTML = `${U.pageHead({ eyebrow: "Governance", title: "Policies &amp; company rules", subtitle: "Publish prevention policies and tune the rules that drive disposition recommendations.", actions: `<button class="btn" id="addPol">${icon("plus-circle")} New policy</button>` })}
    <div class="card"><div class="tabs"><button class="tab ${tab === "policies" ? "on" : ""}" data-t="policies">${icon("book")} Policies (${pol.length})</button><button class="tab ${tab === "rules" ? "on" : ""}" data-t="rules">${icon("cpu")} Decision rules (${rules.length})</button></div><div id="body"></div></div>`;
    I.$$("[data-t]", el).forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
    const body = I.$("#body", el);
    if (tab === "policies") {
      body.innerHTML = `<div class="grid g-auto stagger">${pol.map((p) => `<div class="card hover" style="background:var(--surface-2)"><div class="flex between items-center"><span class="badge b-info plain">${esc(p.category)}</span><span class="badge ${p.status === "Published" ? "b-ok" : "b-info"}">${esc(p.status)}</span></div><h4 class="mt-2">${esc(p.title)}</h4><p class="muted">${esc(p.description)}</p><ul style="padding-left:18px;font-size:.85rem">${p.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul><div class="flex between items-center mt-2"><small class="muted">v${esc(p.version)} · ${esc(p.owner)} · ${I.fmtDate(p.updatedAt)}</small><span><button class="btn btn-ghost btn-sm" data-e="${p.id}">${icon("edit")}</button><button class="btn btn-ghost btn-sm text-danger" data-d="${p.id}">${icon("trash")}</button></span></div></div>`).join("")}</div>`;
      I.$$("[data-e]", body).forEach((b) => (b.onclick = () => form(b.dataset.e))); I.$$("[data-d]", body).forEach((b) => (b.onclick = async () => { if (await U.confirm("Delete policy?", "This cannot be undone.", { danger: true, ok: "Delete" })) { I.store.remove("policies", b.dataset.d); I.audit("Delete policy", "Policy", b.dataset.d, "", user); U.toast("Policy deleted.", "warn"); draw(); } }));
    } else {
      body.innerHTML = `<div class="alert info mb-4">${icon("info")}<div>Rules add <strong>weight</strong> to a disposition when their conditions match. The recommendation engine combines rule weights with similar historical cases.</div></div><div class="table-wrap"><table class="table stack"><thead><tr><th>Rule</th><th>Favours</th><th>Conditions</th><th>Weight</th><th>Active</th></tr></thead><tbody>${rules.map((r) => `<tr><td data-label="Rule"><strong>${esc(r.id)}</strong> ${esc(r.name)}<br><small class="muted">${esc(r.rationale)}</small></td><td data-label="Favours">${U.status(r.disposition)}</td><td data-label="Conditions"><small>${Object.entries(r.when).map(([k, v]) => `<span class="tag">${esc(k)}: ${esc(Array.isArray(v) ? v.join("/") : v)}</span>`).join(" ")}</small></td><td data-label="Weight"><input class="input" type="number" min="1" max="100" value="${r.weight}" data-w="${r.id}" style="width:84px"></td><td data-label="Active"><label class="switch"><input type="checkbox" data-a="${r.id}" ${r.active ? "checked" : ""}><span></span></label></td></tr>`).join("")}</tbody></table></div>`;
      I.$$("[data-a]", body).forEach((c) => (c.onchange = () => { I.store.update("rules", c.dataset.a, { active: c.checked }); I.audit("Toggle rule", "Rule", c.dataset.a, c.checked ? "Activated" : "Deactivated", user); U.toast(`Rule ${c.dataset.a} ${c.checked ? "activated" : "deactivated"}.`, "info"); }));
      I.$$("[data-w]", body).forEach((c) => (c.onchange = () => { const w = Math.min(100, Math.max(1, +c.value || 1)); c.value = w; I.store.update("rules", c.dataset.w, { weight: w }); I.audit("Change rule weight", "Rule", c.dataset.w, "Weight = " + w, user); U.toast(`Weight for ${c.dataset.w} set to ${w}.`, "info"); }));
    }
    I.$("#addPol", el).onclick = () => form(null);
  };
  const form = (id) => {
    const p = id ? I.store.get("policies", id) : {}, f = document.createElement("form"); f.noValidate = true; f.className = "form-grid";
    f.innerHTML = F({ name: "title", label: "Policy title", required: true, value: p.title, full: true }) + F({ name: "category", label: "Category", type: "select", required: true, options: CATS, value: p.category }) + F({ name: "status", label: "Status", type: "select", required: true, options: ["Draft", "Published"], value: p.status || "Draft" }) + F({ name: "description", label: "Description", type: "textarea", required: true, full: true, value: p.description }) + F({ name: "rules", label: "Rules (one per line)", type: "textarea", required: true, full: true, value: (p.rules || []).join("\n") });
    const rules = { title: V.remarks("Title", 5, 120), category: V.required("Category"), status: V.required("Status"), description: V.remarks("Description", 10, 600), rules: V.required("At least one rule") }; V.live(f, rules);
    U.modal({ title: id ? "Edit policy" : "New policy", size: "lg", body: f, buttons: [{ label: "Cancel" }, { label: "Save policy", onClick: async () => {
      if (!V.run(f, rules)) return false;
      if (!(await U.confirm("Save this policy?", id ? "The policy version will be incremented and the change audited." : "A new policy will be created.", { ok: "Save policy" }))) return false;
      const v = I.fieldVals(f), list = f.elements.rules.value.split("\n").map((x) => x.trim()).filter(Boolean);
      if (id) { const ver = (parseFloat(p.version) + 0.1).toFixed(1); I.store.update("policies", id, { title: v.title, category: v.category, status: v.status, description: v.description, rules: list, version: ver, updatedAt: I.now(), owner: user.fullName }); I.audit("Edit policy", "Policy", id, v.title, user); }
      else { const np = { id: "POL-" + String(I.store.all("policies").length + 1).padStart(2, "0"), title: v.title, category: v.category, status: v.status, description: v.description, rules: list, version: "1.0", owner: user.fullName, updatedAt: I.now() }; I.store.insert("policies", np, false); I.audit("Create policy", "Policy", np.id, v.title, user); }
      U.toast("Policy saved."); draw(); } }] });
  };
  draw();
});
