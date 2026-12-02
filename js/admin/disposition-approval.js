
const approvalTableBody = document.getElementById("approvalTableBody");
const reviewSection = document.getElementById("reviewSection");

const feedbackInput = document.getElementById("plantHeadFeedback");
const approvalMessage = document.getElementById("approvalMessage");

let selectedNCRId = null;

// Get NCR records from LocalStorage
function getApprovalRecords() {
    return JSON.parse(localStorage.getItem("iddpNCRRecords") || "[]");
}

// Save NCR records
function saveApprovalRecords(records) {
    localStorage.setItem("iddpNCRRecords", JSON.stringify(records));
}

// Display summary cards
function updateApprovalStats(records) {
    document.getElementById("pendingCount").textContent =
        records.filter(r => r.recommendationStatus === "PENDING_APPROVAL").length;

    document.getElementById("approvedCount").textContent =
        records.filter(r => r.recommendationStatus === "APPROVED").length;

    document.getElementById("rejectedCount").textContent =
        records.filter(r => r.recommendationStatus === "REJECTED").length;
}

// Render pending NCR records
function renderApprovalTable() {
    const records = getApprovalRecords();

    const pendingRecords = records.filter(record =>
        record.recommendationStatus === "PENDING_APPROVAL"
    );

    updateApprovalStats(records);

    approvalTableBody.innerHTML = "";

    document.getElementById("emptyApprovalMessage").hidden =
        pendingRecords.length > 0;

    pendingRecords.forEach(record => {
        const row = document.createElement("tr");

        const values = [
            record.ncrId,
            record.productName || "-",
            record.defectType || record.defectCategory || "-",
            record.recommendedDisposition || "-",
            record.priority || "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const viewButton = document.createElement("button");

        viewButton.textContent = "Review";
        viewButton.className = "view-btn";
        viewButton.type = "button";

        viewButton.addEventListener("click", () => {
            showNCRReview(record.ncrId);
        });

        actionCell.appendChild(viewButton);
        row.appendChild(actionCell);

        approvalTableBody.appendChild(row);
    });
}

// Display selected NCR details
function showNCRReview(ncrId) {
    const records = getApprovalRecords();

    const record = records.find(r => r.ncrId === ncrId);

    if (!record || record.recommendationStatus !== "PENDING_APPROVAL") {
        approvalMessage.textContent =
            "This recommendation is no longer pending approval.";
        renderApprovalTable();
        return;
    }

    selectedNCRId = ncrId;

    document.getElementById("reviewNcrId").textContent = record.ncrId;
    document.getElementById("reviewProduct").textContent =
        record.productName || "-";

    document.getElementById("reviewDefect").textContent =
        record.defectCategory || record.defectType || "-";

    document.getElementById("reviewPriority").textContent =
        record.priority || "-";

    document.getElementById("reviewDisposition").textContent =
        record.recommendedDisposition || "-";

    document.getElementById("reviewSystemRecommendation").textContent =
        record.systemRecommendation || "-";

    document.getElementById("reviewReason").textContent =
        record.recommendationReason || "-";

    document.getElementById("reviewOverrideReason").textContent =
        record.recommendationOverrideReason || "No override applied.";

    feedbackInput.value = "";
    approvalMessage.textContent = "";
    reviewSection.hidden = false;

    reviewSection.scrollIntoView({ behavior: "smooth" });
}

// Approve recommendation
function approveRecommendation() {
    updateRecommendationStatus("APPROVED");
}

// Reject recommendation and send feedback
function rejectRecommendation() {
    const feedback = feedbackInput.value.trim();

    if (!feedback) {
        approvalMessage.textContent =
            "Please enter feedback before rejecting the recommendation.";
        return;
    }

    updateRecommendationStatus("REJECTED", feedback);
}

// Update selected NCR
function updateRecommendationStatus(status, feedback = "") {
    if (!selectedNCRId) {
        approvalMessage.textContent = "Please select an NCR first.";
        return;
    }

    const records = getApprovalRecords();

    const index = records.findIndex(record =>
        record.ncrId === selectedNCRId
    );

    if (index === -1 ||
        records[index].recommendationStatus !== "PENDING_APPROVAL") {
        approvalMessage.textContent =
            "This NCR is no longer pending approval. Refresh the page.";
        renderApprovalTable();
        return;
    }

    records[index].recommendationStatus = status;
    records[index].plantHeadFeedback = feedback;
    records[index].reviewedAt = new Date().toISOString();

    records[index].status =
        status === "APPROVED" ? "APPROVED" : "FEEDBACK_REQUIRED";

    saveApprovalRecords(records);

    approvalMessage.textContent =
        status === "APPROVED"
            ? "Recommendation approved successfully."
            : "Recommendation rejected. Feedback sent to Quality Engineer.";

    selectedNCRId = null;
    reviewSection.hidden = true;

    renderApprovalTable();
}

// Button events
document.getElementById("approveButton")
    .addEventListener("click", approveRecommendation);

document.getElementById("rejectButton")
    .addEventListener("click", rejectRecommendation);

// Initial load
renderApprovalTable();
