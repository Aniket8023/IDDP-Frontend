
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. ADMIN ACCESS CHECK
    // =====================================

    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (
        !currentUser ||
        currentUser.role !== "Admin / Plant Head" ||
        currentUser.status !== "APPROVED"
    ) {
        window.location.href = "../auth/login.html";
        return;
    }


    // =====================================
    // 2. GET NCR DATA
    // =====================================

    function getNCRRecords() {
        return JSON.parse(
            localStorage.getItem("iddpNCRRecords") || "[]"
        );
    }

    const ncrRecords = getNCRRecords();


    // =====================================
    // 3. SUMMARY STATISTICS
    // =====================================

    function updateStatistics() {

        const totalNCRs = ncrRecords.length;

        const completedActions = ncrRecords.filter(
            ncr => ncr.executionStatus === "COMPLETED"
        ).length;

        const pendingApprovals = ncrRecords.filter(
            ncr => ncr.recommendationStatus === "PENDING_APPROVAL"
        ).length;

        const openCases = ncrRecords.filter(
            ncr => ncr.status !== "COMPLETED"
        ).length;

        document.getElementById("totalNCRs").textContent =
            totalNCRs;

        document.getElementById("openCases").textContent =
            openCases;

        document.getElementById("pendingApprovals").textContent =
            pendingApprovals;

        document.getElementById("completedActions").textContent =
            completedActions;
    }


    // =====================================
    // 4. DEFECT CATEGORY ANALYSIS
    // =====================================

    function renderDefectCategories() {

        const container = document.getElementById(
            "defectCategoryChart"
        );

        const categoryCounts = {};

        ncrRecords.forEach(ncr => {

            const category = ncr.defectCategory || "Uncategorized";

            categoryCounts[category] =
                (categoryCounts[category] || 0) + 1;

        });

        const categories = Object.entries(categoryCounts);

        if (categories.length === 0) {
            container.innerHTML =
                '<p class="empty-message">No defect data available.</p>';
            return;
        }

        const maxCount = Math.max(
            ...categories.map(item => item[1])
        );

        container.innerHTML = categories.map(([category, count]) => {

            const percentage = (count / maxCount) * 100;

            return `
                <div class="chart-item">

                    <div class="chart-label-row">
                        <span class="chart-label">${escapeHTML(category)}</span>
                        <span class="chart-count">${count} NCRs</span>
                    </div>

                    <div class="chart-track">
                        <div
                            class="chart-fill"
                            style="width: ${percentage}%">
                        </div>
                    </div>

                </div>
            `;

        }).join("");
    }


    // =====================================
    // 5. DISPOSITION SUMMARY
    // =====================================

    function renderDispositionSummary() {

        const container = document.getElementById(
            "dispositionChart"
        );

        const dispositionCounts = {};

        ncrRecords.forEach(ncr => {

            const disposition =
                ncr.recommendedDisposition ||
                ncr.dispositionDecision ||
                "Not Evaluated";

            dispositionCounts[disposition] =
                (dispositionCounts[disposition] || 0) + 1;

        });

        const dispositions = Object.entries(dispositionCounts);

        if (dispositions.length === 0) {
            container.innerHTML =
                '<p class="empty-message">No disposition data available.</p>';
            return;
        }

        const maxCount = Math.max(
            ...dispositions.map(item => item[1])
        );

        container.innerHTML = dispositions.map(([name, count]) => {

            const percentage = (count / maxCount) * 100;

            return `
                <div class="chart-item">

                    <div class="chart-label-row">
                        <span class="chart-label">${escapeHTML(name)}</span>
                        <span class="chart-count">${count} NCRs</span>
                    </div>

                    <div class="chart-track">
                        <div
                            class="chart-fill"
                            style="width: ${percentage}%">
                        </div>
                    </div>

                </div>
            `;

        }).join("");
    }


    // =====================================
    // 6. RECENT NCR ACTIVITY
    // =====================================

    function renderRecentNCRs() {

        const tableBody = document.getElementById(
            "recentNCRTable"
        );

        const recentRecords = [...ncrRecords]
            .sort((a, b) => {
                return new Date(b.createdAt || 0) -
                       new Date(a.createdAt || 0);
            })
            .slice(0, 8);

        if (recentRecords.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">
                        No NCR records found.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = recentRecords.map(ncr => {

            const status = ncr.status || "UNKNOWN";

            const statusClass = status
                .toLowerCase()
                .replace(/_/g, "-");

            return `
                <tr>

                    <td><strong>${escapeHTML(ncr.ncrId || "-")}</strong></td>

                    <td>${escapeHTML(ncr.productName || "-")}</td>

                    <td>${escapeHTML(ncr.defectCategory || "-")}</td>

                    <td>${escapeHTML(ncr.priority || "-")}</td>

                    <td>
                        <span class="status-badge ${escapeHTML(statusClass)}">
                            ${escapeHTML(status.replace(/_/g, " "))}
                        </span>
                    </td>

                    <td>${formatDate(ncr.createdAt)}</td>

                </tr>
            `;

        }).join("");
    }


    // =====================================
    // 7. HELPER FUNCTIONS
    // =====================================

    function formatDate(dateValue) {

        if (!dateValue) return "-";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }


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
    // 8. INITIALIZE ADMIN DASHBOARD
    // =====================================

    updateStatistics();

    renderDefectCategories();

    renderDispositionSummary();

    renderRecentNCRs();

});
