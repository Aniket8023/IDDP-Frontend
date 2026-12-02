
const actionTableBody = document.getElementById("actionTableBody");
const actionDetails = document.getElementById("actionDetails");

let selectedActionId = null;

function getNCRRecords() {
    return JSON.parse(localStorage.getItem("iddpNCRRecords") || "[]");
}

function saveNCRRecords(records) {
    localStorage.setItem("iddpNCRRecords", JSON.stringify(records));
}

// Get approved recommendations
function getApprovedActions() {
    return getNCRRecords().filter(record =>
        record.recommendationStatus === "APPROVED"
    );
}

// Display summary cards
function updateActionStats(records) {
    document.getElementById("totalActions").textContent = records.length;

    document.getElementById("pendingActions").textContent =
        records.filter(r => (r.executionStatus || "PENDING") === "PENDING").length;

    document.getElementById("progressActions").textContent =
        records.filter(r => r.executionStatus === "IN_PROGRESS").length;

    document.getElementById("completedActions").textContent =
        records.filter(r => r.executionStatus === "COMPLETED").length;
}

// Render action table
function renderActionTable() {
    const records = getApprovedActions();
    const filter = document.getElementById("actionStatusFilter").value;

    const filteredRecords = records.filter(record =>
        !filter || (record.executionStatus || "PENDING") === filter
    );

    updateActionStats(records);
    actionTableBody.innerHTML = "";

    document.getElementById("emptyActionMessage").hidden =
        filteredRecords.length > 0;

    filteredRecords.forEach(record => {
        const row = document.createElement("tr");

        const values = [
            record.ncrId,
            record.productName || "-",
            record.recommendedDisposition || "-",
            record.assignedTo || "Not assigned",
            (record.executionStatus || "PENDING").replace("_", " ")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const button = document.createElement("button");

        button.textContent = "Update";
        button.type = "button";
        button.addEventListener("click", () => openAction(record.ncrId));

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        actionTableBody.appendChild(row);
    });
}

// Open selected action
function openAction(ncrId) {
    const record = getApprovedActions().find(r => r.ncrId === ncrId);

    if (!record) return;

    selectedActionId = ncrId;

    document.getElementById("actionNcrId").textContent = record.ncrId;
    document.getElementById("actionProduct").textContent =
        record.productName || "-";

    document.getElementById("actionDisposition").textContent =
        record.recommendedDisposition || "-";

    document.getElementById("assignedTo").value =
        record.assignedTo || "";

    document.getElementById("executionStatus").value =
        record.executionStatus || "PENDING";

    document.getElementById("executionNotes").value =
        record.executionNotes || "";

    renderAuditHistory(record);

    actionDetails.hidden = false;
    actionDetails.scrollIntoView({ behavior: "smooth" });
}

// Save execution update
function saveExecutionDetails() {
    if (!selectedActionId) return;

    const records = getNCRRecords();
    const index = records.findIndex(r => r.ncrId === selectedActionId);

    if (index === -1 ||
        records[index].recommendationStatus !== "APPROVED") {
        document.getElementById("trackingMessage").textContent =
            "This approved action could not be found.";
        renderActionTable();
        return;
    }

    const assignedTo = document.getElementById("assignedTo").value.trim();
    const executionStatus = document.getElementById("executionStatus").value;
    const executionNotes = document.getElementById("executionNotes").value.trim();

    if (!assignedTo) {
        document.getElementById("trackingMessage").textContent =
            "Please enter the responsible person's name.";
        return;
    }

    const record = records[index];

    record.assignedTo = assignedTo;
    record.executionStatus = executionStatus;
    record.executionNotes = executionNotes;
    record.executionUpdatedAt = new Date().toISOString();

    if (!Array.isArray(record.auditHistory)) {
        record.auditHistory = [];
    }

    record.auditHistory.push({
        action: "EXECUTION_UPDATED",
        status: executionStatus,
        assignedTo: assignedTo,
        notes: executionNotes,
        timestamp: new Date().toISOString()
    });

    if (executionStatus === "COMPLETED") {
        record.status = "COMPLETED";
    }

    saveNCRRecords(records);

    document.getElementById("trackingMessage").textContent =
        "Execution details saved successfully.";

    renderAuditHistory(record);
    renderActionTable();
}

// Display audit history
function renderAuditHistory(record) {
    const history = document.getElementById("auditHistory");

    if (!record.auditHistory || record.auditHistory.length === 0) {
        history.textContent = "No execution history available yet.";
        return;
    }

    history.innerHTML = record.auditHistory.map(item => {
        const date = new Date(item.timestamp).toLocaleString();

        const container = document.createElement("div");
        container.className = "audit-item";

        const heading = document.createElement("strong");
        heading.textContent = item.action.replaceAll("_", " ");

        const details = document.createElement("p");
        details.textContent =
            `Status: ${item.status} | Assigned to: ${item.assignedTo}`;

        const notes = document.createElement("p");
        notes.textContent = item.notes || "No notes";

        const timestamp = document.createElement("span");
        timestamp.textContent = date;

        container.append(heading, details, notes, timestamp);
        return container.outerHTML;
    }).join("");
}

document.getElementById("actionStatusFilter")
    .addEventListener("change", renderActionTable);

document.getElementById("saveActionButton")
    .addEventListener("click", saveExecutionDetails);

renderActionTable();
