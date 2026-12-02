
/* ==================================
   EDIT INITIALIZED NCR
================================== */

document.addEventListener("DOMContentLoaded", function () {

    const operator = getCurrentOperator();

    if (!operator) return;

    const params = new URLSearchParams(window.location.search);
    const ncrId = params.get("id");

    let records = getAllNCRs();

    const recordIndex = records.findIndex(record =>
        record.ncrId === ncrId &&
        record.createdByEmail === operator.email
    );

    if (recordIndex === -1) {

        alert("NCR record not found.");

        window.location.href = "view-ncr.html";

        return;

    }

    const ncr = records[recordIndex];

    if (ncr.status !== "INITIALIZED") {

        alert("Only initialized NCR records can be edited.");

        window.location.href =
            "ncr-details.html?id=" + encodeURIComponent(ncrId);

        return;

    }


    const fields = [
        "productName",
        "productCode",
        "serialNumber",
        "batchNumber",
        "plant",
        "productionLine",
        "defectCategory",
        "defectType",
        "priority",
        "quantityAffected",
        "defectDescription",
        "immediateAction"
    ];


    // Populate existing data
    fields.forEach(field => {

        document.getElementById(field).value =
            ncr[field] ?? "";

    });


    // Update NCR
    document.getElementById("editNCRForm")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            if (!this.checkValidity()) {
                this.reportValidity();
                return;
            }

            const updatedData = {};

            fields.forEach(field => {

                const element = document.getElementById(field);

                updatedData[field] =
                    field === "quantityAffected"
                        ? Number(element.value)
                        : element.value.trim();

            });

            const manufacturingDate = ncr.manufacturingDate;
            const detectionDate = ncr.detectionDate;

            if (
                manufacturingDate &&
                detectionDate &&
                manufacturingDate > detectionDate
            ) {

                showNCRMessage(
                    document.getElementById("editMessage"),
                    "Manufacturing date cannot be after detection date.",
                    "error"
                );

                return;

            }

            records[recordIndex] = {

                ...ncr,

                ...updatedData,

                updatedAt: new Date().toISOString()

            };

            saveAllNCRs(records);

            showNCRMessage(
                document.getElementById("editMessage"),
                "NCR updated successfully.",
                "success"
            );

            setTimeout(() => {

                window.location.href =
                    "ncr-details.html?id=" + encodeURIComponent(ncrId);

            }, 1000);

        });

});
