
/* =====================================
   QUALITY ENGINEER NCR QUEUE
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const user = getQualityEngineer();

    if (!user) return;

    const tbody = document.getElementById("qeNcrTable");
    const empty = document.getElementById("qeEmptyState");

    const search = document.getElementById("qeSearch");
    const statusFilter = document.getElementById("qeStatusFilter");
    const priorityFilter = document.getElementById("qePriorityFilter");


    function renderQueue() {

        const records = getQualityNCRs();

        const searchText = search.value.toLowerCase().trim();

        const filtered = records.filter(record => {

            const matchesSearch = [
                record.ncrId,
                record.productName,
                record.serialNumber,
                record.defectType
            ].some(value =>
                String(value || "").toLowerCase().includes(searchText)
            );

            const matchesStatus =
                !statusFilter.value ||
                record.status === statusFilter.value;

            const matchesPriority =
                !priorityFilter.value ||
                record.priority === priorityFilter.value;

            return matchesSearch && matchesStatus && matchesPriority;

        });

        tbody.innerHTML = "";

        empty.hidden = filtered.length > 0;

        filtered.forEach(record => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeQEHTML(record.ncrId)}</td>
                <td>${escapeQEHTML(record.productName)}</td>
                <td>${escapeQEHTML(record.serialNumber)}</td>
                <td>${escapeQEHTML(record.defectType)}</td>
                <td>${escapeQEHTML(record.priority)}</td>
                <td>${escapeQEHTML(record.status.replace(/_/g, " "))}</td>
                <td>${escapeQEHTML(record.createdBy)}</td>
                <td>
                    <a href="investigation.html?id=${encodeURIComponent(record.ncrId)}">
                        Investigate
                    </a>
                </td>
            `;

            tbody.appendChild(row);

        });

    }


    search.addEventListener("input", renderQueue);
    statusFilter.addEventListener("change", renderQueue);
    priorityFilter.addEventListener("change", renderQueue);

    renderQueue();

});
