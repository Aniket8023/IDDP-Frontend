
/* =====================================
   PRODUCT TRACEABILITY
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const user = getQualityEngineer();

    if (!user) return;

    const form = document.getElementById("traceabilityForm");

    const resultPanel = document.getElementById("productResult");
    const historyPanel = document.getElementById("historyPanel");

    const message = document.getElementById("traceabilityMessage");

    const tableBody = document.getElementById("traceabilityTable");
    const emptyState = document.getElementById("traceabilityEmpty");


    function setValue(id, value) {

        document.getElementById(id).textContent =
            value || "Not available";

    }


    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const searchType =
            document.getElementById("searchType").value;

        const searchValue =
            document.getElementById("searchValue").value.trim().toLowerCase();

        if (!searchValue) return;

        const records = getQualityNCRs();

        const matchingRecords = records.filter(record => {

            return String(record[searchType] || "")
                .trim()
                .toLowerCase() === searchValue;

        });

        if (matchingRecords.length === 0) {

            resultPanel.hidden = true;
            historyPanel.hidden = true;

            showQeMessage(
                message,
                "No product history found for the entered value.",
                "error"
            );

            return;

        }

        message.className = "qe-message";
        resultPanel.hidden = false;
        historyPanel.hidden = false;

        // Use the latest record for product profile
        const latestRecord = [...matchingRecords].sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )[0];

        setValue("resultProductName", latestRecord.productName);
        setValue("resultProductCode", latestRecord.productCode);

        setValue("resultSerial", latestRecord.serialNumber);
        setValue("resultBatch", latestRecord.batchNumber);

        setValue("resultPlant", latestRecord.plant);

        setValue("resultTotalNCR", matchingRecords.length);

        setValue(
            "resultLatestStatus",
            latestRecord.status.replace(/_/g, " ")
        );


        // Render related NCR history
        tableBody.innerHTML = "";

        emptyState.hidden = matchingRecords.length > 0;

        matchingRecords
            .sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
            .forEach(record => {

                const row = document.createElement("tr");

                const cells = [
                    record.ncrId,
                    record.defectType,
                    record.priority,
                    record.status.replace(/_/g, " "),
                    record.dispositionDecision || "Not evaluated",
                    new Date(record.createdAt).toLocaleDateString("en-IN")
                ];

                cells.forEach(value => {

                    const cell = document.createElement("td");
                    cell.textContent = value || "Not available";
                    row.appendChild(cell);

                });

                const actionCell = document.createElement("td");
                const link = document.createElement("a");

                link.textContent = "Investigate";
                link.href =
                    "investigation.html?id=" +
                    encodeURIComponent(record.ncrId);

                actionCell.appendChild(link);
                row.appendChild(actionCell);

                tableBody.appendChild(row);

            });

    });


    form.addEventListener("reset", function () {

        resultPanel.hidden = true;
        historyPanel.hidden = true;

        message.className = "qe-message";

    });

});
