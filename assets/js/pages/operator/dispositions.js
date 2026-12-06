IDDP.page({ ws: "operator", nav: "dispositions", title: "Disposition Decisions" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const mine = I.wf.scope(user);
  const decided = mine.filter((n) => n.disposition && n.disposition.status === "Approved");
  const awaiting = mine.filter((n) => n.disposition && n.disposition.status === "Pending Approval");
  const rows = mine.filter((n) => n.recommendation || n.disposition);

  el.innerHTML = `${U.pageHead({ eyebrow: "NCR management", title: "Disposition decisions", subtitle: "Track the recommended and approved disposition (Rework, Repair or Scrap) for your NCRs." })}
  <div class="grid g-4 stagger">
    ${U.kpi({ label: "Decisions made", value: decided.length, icon: "scale", color: "ok" })}
    ${U.kpi({ label: "Awaiting approval", value: awaiting.length, icon: "clock", color: "warn" })}
    ${U.kpi({ label: "Rework", value: decided.filter((n) => n.status === "Rework").length, icon: "refresh", color: "warn" })}
    ${U.kpi({ label: "Repair / Scrap", value: decided.filter((n) => ["Repair", "Scrap"].includes(n.status)).length, icon: "wrench", color: "violet" })}
  </div>
  <div class="card card-flush mt-4"><div class="card-head"><h3>${icon("list")} Disposition tracker</h3><div class="chips" id="chips">${["All", "Pending Approval", "Approved", "Rejected"].map((s, i) => `<button class="chip ${i ? "" : "on"}" data-s="${s}">${s}</button>`).join("")}</div></div><div id="tbl"></div></div>`;
  const t = U.table(I.$("#tbl", el), { pageSize: 8, rows, empty: { title: "No dispositions yet", text: "Dispositions appear after Quality Engineers complete their investigation.", icon: "scale" }, columns: [
    { key: "id", label: "NCR ID", render: (n) => `<a class="mono" href="ncr-details.html?id=${n.id}"><strong>${esc(n.id)}</strong></a>` },
    { key: "title", label: "Defect", render: (n) => `<strong>${esc(n.title)}</strong><br><small class="muted">${esc(n.productName)}</small>` },
    { key: "status", label: "NCR status", render: (n) => U.status(n.status) },
    { key: "rec", label: "Recommended", value: (n) => (n.recommendation ? n.recommendation.decision : ""), render: (n) => (n.recommendation ? `${U.status(n.recommendation.decision)} <small class="muted">${n.recommendation.confidence}%</small>` : "-") },
    { key: "dec", label: "Disposition", value: (n) => (n.disposition ? n.disposition.status : ""), render: (n) => (n.disposition ? `${U.badge(n.disposition.status, "gen", n.disposition.status === "Pending Approval")}${n.disposition.status === "Approved" ? ` <small>→ <strong>${esc(n.disposition.finalDecision)}</strong></small>` : ""}` : "-") },
    { key: "decidedAt", label: "Decided", value: (n) => n.disposition?.decidedAt || "", render: (n) => I.fmtDate(n.disposition?.decidedAt) },
    { key: "_a", label: "", sortable: false, cls: "right", render: (n) => `<a class="btn btn-secondary btn-sm" href="ncr-details.html?id=${n.id}">${icon("eye")} Details</a>` }
  ] });
  I.$("#chips", el).addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; I.$$(".chip", el).forEach((x) => x.classList.toggle("on", x === c)); t.set(c.dataset.s === "All" ? rows : rows.filter((n) => n.disposition && n.disposition.status === c.dataset.s)); });
});
