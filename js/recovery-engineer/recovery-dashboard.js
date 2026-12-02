
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. RECOVERY ENGINEER ACCESS CHECK
    // =====================================

    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (
        !currentUser ||
        currentUser.role !== "Recovery Engineer" ||
        currentUser.status !== "APPROVED"
    ) {
        window.location.href = "../auth/login.html";
        return;
    }


    // =====================================
    // 2. GET APPROVED NCR RECORDS
    // =====================================

    const allNCRs = JSON.parse(
        localStorage.getItem("iddpNCRRecords") || "[]"
    );

    const approvedNCRs = allNCRs.filter(
        ncr => ncr.recommendationStatus === "APPROVED"
    );


    // =====================================
    // 3. UPDATE DASHBOARD STATISTICS
    // =====================================

    function updateStatistics() {

        const completed = approvedNCRs.filter(
            ncr => ncr.executionStatus === "COMPLETED"
        ).length;

        const pending = approvedNCRs.filter(
            ncr =>
                !ncr.executionStatus ||
                ncr.executionStatus === "PENDING"
        ).length;

        const inProgress = approvedNCRs.filter(
            ncr => ncr.executionStatus === "IN_PROGRESS"
        ).length;

        document.getElementById("approvedCases").textContent =
            approvedNCRs.length;

        document.getElementById("pendingInspection").textContent =
            pending;

        document.getElementById("completedRecovery").textContent =
            completed;

        // Demo placeholder: no component inspection records exist yet.
        document.getElementById("reusableComponents").textContent = "18";
    }


    // =====================================
    // 4. DISPLAY APPROVED NCR CASES
    // =====================================

    function renderRecoveryCases() {

        const tableBody = document.getElementById(
            "recoveryCaseTable"
        );

        if (approvedNCRs.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-message">
                        No approved recovery cases available.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = approvedNCRs.map(ncr => {

            const executionStatus =
                ncr.executionStatus || "PENDING";

            let statusLabel = "Pending Inspection";
            let statusClass = "pending";

            if (executionStatus === "COMPLETED") {
                statusLabel = "Completed";
                statusClass = "completed";
            } else if (executionStatus === "IN_PROGRESS") {
                statusLabel = "In Progress";
                statusClass = "progress";
            }

            const disposition =
                ncr.recommendedDisposition ||
                ncr.dispositionDecision ||
                "Not specified";

            return `
                <tr>
                    <td><strong>${escapeHTML(ncr.ncrId || "-")}</strong></td>

                    <td>${escapeHTML(ncr.productName || "-")}</td>

                    <td>${escapeHTML(disposition)}</td>

                    <td>
                        <span class="recovery-status ${statusClass}">
                            ${statusLabel}
                        </span>
                    </td>

                    <td>${escapeHTML(ncr.priority || "-")}</td>
                </tr>
            `;

        }).join("");
    }


    // =====================================
    // 5. HELPER FUNCTION
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );
    }


    // =====================================
    // 6. INITIALIZE DASHBOARD
    // =====================================

    updateStatistics();
    renderRecoveryCases();

});
