
/* =====================================
   QUALITY ENGINEER DASHBOARD
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const user = getQualityEngineer();

    if (!user) return;

    document.getElementById("qeWelcome").textContent =
        "Welcome, " + user.fullName +
        ". Review product failures and manage quality investigations.";

    const records = getQualityNCRs();

    const submitted = records.filter(record =>
        ["SUBMITTED", "UNDER_REVIEW"].includes(record.status)
    );

    const investigating = records.filter(record =>
        record.status === "UNDER_INVESTIGATION"
    );

    const approved = records.filter(record =>
        record.status === "APPROVED"
    );

    document.getElementById("qeTotal").textContent =
        records.length;

    document.getElementById("qeSubmitted").textContent =
        submitted.length;

    document.getElementById("qeInvestigating").textContent =
        investigating.length;

    document.getElementById("qeApproved").textContent =
        approved.length;

    renderRecentNCRs(records);


    function renderRecentNCRs(data) {

        const tbody = document.getElementById("qeRecentTable");
        const empty = document.getElementById("qeRecentEmpty");

        const recent = [...data]
            .sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
            .slice(0, 5);

        tbody.innerHTML = "";

        empty.hidden = recent.length !== 0;

        recent.forEach(record => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeQEHTML(record.ncrId)}</td>
                <td>${escapeQEHTML(record.productName)}</td>
                <td>${escapeQEHTML(record.defectType)}</td>
                <td>${escapeQEHTML(record.priority)}</td>
                <td>${escapeQEHTML(record.status.replace(/_/g, " "))}</td>
                <td>
                    <a href="investigation.html?id=${encodeURIComponent(record.ncrId)}">
                        Review
                    </a>
                </td>
            `;

            tbody.appendChild(row);

        });

    }

});
