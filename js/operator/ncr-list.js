
/* ==================================
   VIEW AND SEARCH NCR RECORDS
================================== */

document.addEventListener("DOMContentLoaded", function () {

    const operator = getCurrentOperator();

    if (!operator) return;

    const tableBody = document.getElementById("ncrTableBody");
    const emptyState = document.getElementById("emptyState");

    const searchInput = document.getElementById("searchNCR");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");


    function renderNCRs() {

        const records = getAllNCRs();

        // Only show NCRs created by the logged-in operator
        const operatorRecords = records.filter(record =>
            record.createdByEmail === operator.email
        );

        const searchText = searchInput.value.toLowerCase().trim();

        const selectedStatus = statusFilter.value;
        const selectedPriority = priorityFilter.value;

        const filteredRecords = operatorRecords.filter(record => {

            const matchesSearch =
                record.ncrId.toLowerCase().includes(searchText) ||
                record.productName.toLowerCase().includes(searchText) ||
                record.serialNumber.toLowerCase().includes(searchText);

            const matchesStatus =
                !selectedStatus || record.status === selectedStatus;

            const matchesPriority =
                !selectedPriority || record.priority === selectedPriority;

            return matchesSearch && matchesStatus && matchesPriority;

        });

        tableBody.innerHTML = "";

        emptyState.hidden = filteredRecords.length !== 0;

        filteredRecords.forEach(record => {

            const row = document.createElement("tr");

            const statusLabel = record.status.replace(/_/g, " ");

            row.innerHTML = `
                <td class="ncr-id">${record.ncrId}</td>

                <td>${escapeHTML(record.productName)}</td>

                <td>${escapeHTML(record.defectType)}</td>

                <td>${escapeHTML(record.priority)}</td>

                <td>
                    <span class="ncr-status ${getStatusClass(statusLabel)}">
                        ${escapeHTML(statusLabel)}
                    </span>
                </td>

                <td>${formatNCRDate(record.createdAt)}</td>

                <td>
                    <a class="ncr-link"
                       href="ncr-details.html?id=${encodeURIComponent(record.ncrId)}">
                        View Details
                    </a>
                </td>
            `;

            tableBody.appendChild(row);

        });

    }


    // Prevent HTML injection in displayed user-entered values
    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    }


    searchInput.addEventListener("input", renderNCRs);
    statusFilter.addEventListener("change", renderNCRs);
    priorityFilter.addEventListener("change", renderNCRs);


    document.getElementById("resetFilters")
        .addEventListener("click", function () {

            searchInput.value = "";
            statusFilter.value = "";
            priorityFilter.value = "";

            renderNCRs();

        });


    renderNCRs();

});
