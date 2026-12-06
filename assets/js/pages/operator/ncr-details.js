IDDP.page({ ws: "operator", nav: "ncr-list", title: "NCR Details" }, async ({ user, el }) => {
  const I = IDDP, U = I.ui, { esc, icon } = I;
  const n = I.wf.get(I.qs("id"));
  if (!n || (n.reportedBy !== user.id)) { el.innerHTML = `<div class="card">${U.empty("NCR not found", "This NCR does not exist or you are not authorized to view it.", "alert", '<a class="btn" href="ncr-list.html">Back to my NCRs</a>')}</div>`; return; }
  I.audit("View NCR", "NCR", n.id, "Opened NCR details", user);
  const canEdit = n.status === "Initialized" && n.stage === "Reported";
  el.innerHTML = `${U.pageHead({ eyebrow: "NCR details", title: `<span class="mono">${esc(n.id)}</span> · ${esc(n.title)}`, subtitle: `${esc(n.type)} reported on ${I.fmtDate(n.createdAt)}`, crumbs: [{ label: "My NCRs", href: "ncr-list.html" }, { label: n.id }],
    actions: `${canEdit ? `<a class="btn" href="edit-ncr.html?id=${n.id}">${icon("edit")} Edit NCR</a>` : ""}<button class="btn btn-secondary" onclick="print()">${icon("printer")} Print</button>` })}
  <div class="card"><div class="card-head"><h3>${icon("flag")} Lifecycle</h3>${U.stage(n.stage)}</div>${U.stepper(n.stage)}</div>
  <div class="grid g-main mt-4">
    <div class="grid" style="align-content:start">
      <div class="card"><div class="card-head"><h3>${icon("clipboard")} NCR information</h3></div>${I.ncrInfo(n)}<hr><p><strong>Description:</strong> ${esc(n.description)}</p>${n.complaint ? `<p><strong>Customer complaint:</strong> ${esc(n.complaint)}</p>` : ""}<div>${I.attachmentsHtml(n)}</div></div>
      <div class="card"><div class="tabs" id="tabs"><button class="tab" data-tab="t1">${icon("scale")} Disposition decision</button><button class="tab" data-tab="t2">${icon("flask")} Investigation findings</button><button class="tab" data-tab="t3">${icon("target")} Execution</button></div>
        <div class="tab-panel" id="t1">${n.disposition && n.disposition.status === "Approved" ? I.dispositionCard(n) : `<div class="alert info">${icon("info")}<div>${n.disposition ? "A disposition has been proposed and is awaiting Plant Head approval." : "The disposition decision will appear here once it is approved."}</div></div>${n.recommendation ? `<p class="mt-4"><strong>Current recommended disposition:</strong> ${U.status(n.recommendation.decision)}</p>` : ""}`}</div>
        <div class="tab-panel" id="t2">${I.investigationCard(n)}</div><div class="tab-panel" id="t3">${I.executionCard(n)}</div></div>
    </div>
    <div class="card" style="align-self:start"><div class="card-head"><h3>${icon("history")} Activity timeline</h3></div>${I.timelineHtml(n.timeline)}</div>
  </div>`;
  U.tabs(I.$("#tabs", el).parentElement);
});
