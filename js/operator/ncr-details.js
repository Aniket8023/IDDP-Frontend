
/* ==================================
   NCR DETAILS AND DISPOSITION VIEW
================================== */

document.addEventListener("DOMContentLoaded", function () {

    const operator = getCurrentOperator();

    if (!operator) return;

    const params = new URLSearchParams(window.location.search);

    const ncrId = params.get("id");

    const records = getAllNCRs();

    const ncr = records.find(record =>
        record.ncrId === ncrId &&
        record.createdByEmail === operator.email
    );

    if (!ncr) {

        alert("NCR record not found or access denied.");

        window.location.href = "view-ncr.html";

        return;

    }


    function setValue(id, value) {

        document.getElementById(id).textContent =
            value || "Not available";

    }


    setValue("detailNcrId", ncr.ncrId);

    setValue("detailProductName", ncr.productName);
    setValue("detailProductCode", ncr.productCode);

    setValue("detailSerialNumber", ncr.serialNumber);
    setValue("detailBatchNumber", ncr.batchNumber);

    setValue("detailPlant", ncr.plant);
    setValue("detailProductionLine", ncr.productionLine);

    setValue("detailDefectCategory", ncr.defectCategory);
    setValue("detailDefectType", ncr.defectType);

    setValue("detailPriority", ncr.priority);
    setValue("detailQuantity", ncr.quantityAffected);

    setValue("detailDetectionDate", ncr.detectionDate);
    setValue("detailStatus", ncr.status.replace(/_/g, " "));

    setValue("detailDescription", ncr.defectDescription);

    setValue("detailImmediateAction", ncr.immediateAction);

    setValue(
        "dispositionDecision",
        ncr.dispositionDecision || "Not yet evaluated"
    );

    const dispositionDescriptions = {

        "Not yet evaluated":
            "This NCR is waiting for Quality Engineer evaluation.",

        "Repair":
            "The product is recommended for repair.",

        "Rework":
            "The product is recommended for rework.",

        "Reuse":
            "The product or its components are recommended for reuse.",

        "Remanufacture":
            "The product is recommended for remanufacturing.",

        "Scrap":
            "The product is recommended for scrap."

    };

    setValue(
        "dispositionDescription",
        dispositionDescriptions[ncr.dispositionDecision] ||
        "Disposition details will be updated after evaluation."
    );


    // Only allow editing of initialized NCR
    const editButton = document.getElementById("editNCRButton");

    if (ncr.status !== "INITIALIZED") {

        editButton.style.display = "none";

    } else {

        editButton.addEventListener("click", function () {

            window.location.href =
                "edit-ncr.html?id=" + encodeURIComponent(ncr.ncrId);

        });

    }

});
