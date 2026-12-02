
/* ==================================
   CREATE NCR FUNCTIONALITY
================================== */

document.addEventListener("DOMContentLoaded", function () {

    const operator = getCurrentOperator();

    if (!operator) return;

    const form = document.getElementById("createNCRForm");
    const message = document.getElementById("ncrMessage");

    const draftButton = document.getElementById("saveDraftButton");

    // Set today's date as default detection date
    document.getElementById("detectionDate").value =
        new Date().toISOString().split("T")[0];


    function collectNCRData(status) {

        return {

            productName: document.getElementById("productName").value.trim(),
            productCode: document.getElementById("productCode").value.trim(),

            serialNumber: document.getElementById("serialNumber").value.trim(),
            batchNumber: document.getElementById("batchNumber").value.trim(),

            plant: document.getElementById("plant").value,
            productionLine: document.getElementById("productionLine").value.trim(),

            manufacturingDate: document.getElementById("manufacturingDate").value,
            detectionDate: document.getElementById("detectionDate").value,

            defectCategory: document.getElementById("defectCategory").value,
            defectType: document.getElementById("defectType").value.trim(),

            priority: document.getElementById("priority").value,

            quantityAffected: Number(
                document.getElementById("quantityAffected").value
            ),

            defectDescription: document.getElementById("defectDescription").value.trim(),

            immediateAction: document.getElementById("immediateAction").value.trim(),

            status: status,

            createdBy: operator.fullName,
            createdByEmail: operator.email,

            createdAt: new Date().toISOString(),

            dispositionDecision: "Not yet evaluated",

            updatedAt: new Date().toISOString()

        };

    }


    function validateNCR() {

        if (!form.checkValidity()) {
            form.reportValidity();
            return false;
        }

        const manufacturingDate =
            document.getElementById("manufacturingDate").value;

        const detectionDate =
            document.getElementById("detectionDate").value;

        if (
            manufacturingDate &&
            manufacturingDate > detectionDate
        ) {
            showNCRMessage(
                message,
                "Manufacturing date cannot be after defect detection date.",
                "error"
            );

            return false;
        }

        if (detectionDate > new Date().toISOString().split("T")[0]) {
            showNCRMessage(
                message,
                "Defect detection date cannot be in the future.",
                "error"
            );

            return false;
        }

        return true;

    }


    function saveNCR(status) {

        if (!validateNCR()) return;

        const ncrData = collectNCRData(status);

        const records = getAllNCRs();

        const newNCR = {

            ncrId: generateNCRId(),

            ...ncrData

        };

        records.push(newNCR);

        saveAllNCRs(records);

        showNCRMessage(
            message,
            status === "INITIALIZED"
                ? "NCR draft saved successfully. ID: " + newNCR.ncrId
                : "NCR submitted successfully. ID: " + newNCR.ncrId,
            "success"
        );

        form.reset();

        document.getElementById("detectionDate").value =
            new Date().toISOString().split("T")[0];

    }


    // Save draft
    draftButton.addEventListener("click", function () {

        saveNCR("INITIALIZED");

    });


    // Submit NCR
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        saveNCR("SUBMITTED");

    });

});
