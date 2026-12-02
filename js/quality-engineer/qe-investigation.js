
/* =====================================
   QUALITY ENGINEER INVESTIGATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const user = getQualityEngineer();

    if (!user) return;


const params = new URLSearchParams(window.location.search);
const ncrId = params.get("id");

let records = getQualityNCRs();

const message = document.getElementById("investigationMessage");

if (!ncrId) {
    showQeMessage(
        message,
        "Please select an NCR from the Review Queue before starting an investigation.",
        "error"
    );

    // setTimeout(() => {
    //     window.location.href = "ncr-queue.html";
    // }, 2000);

    return;
}

const index = records.findIndex(record =>
    String(record.ncrId).trim() === String(ncrId).trim()
);
if (index === -1) {
    showQeMessage(
        message,
        "NCR record not found. Please select a valid NCR from the Review Queue.",
        "error"
    );

    // setTimeout(() => {
    //     window.location.href = "ncr-queue.html";
    // }, 2000);

    return;
}

let ncr = records[index];

const form = document.getElementById("investigationForm");


    // Load NCR information

    function setValue(id, value) {

        document.getElementById(id).textContent =
            value || "Not available";

    }

    document.getElementById("investigationTitle").textContent =
        "Investigation: " + ncr.ncrId;

    setValue("ncrStatus", ncr.status.replace(/_/g, " "));

    setValue("productName", ncr.productName);
    setValue("productCode", ncr.productCode);
    setValue("serialNumber", ncr.serialNumber);
    setValue("batchNumber", ncr.batchNumber);

    setValue("defectCategory", ncr.defectCategory);
    setValue("defectType", ncr.defectType);
    setValue("priority", ncr.priority);
    setValue("quantityAffected", ncr.quantityAffected);
    setValue("plant", ncr.plant);

    setValue("defectDescription", ncr.defectDescription);
    setValue("immediateAction", ncr.immediateAction);


    const fields = [
        "investigationMethod",
        "failureCategory",
        "investigationFindings",
        "rootCause",
        "correctiveAction",
        "preventiveAction",
        "recommendedDisposition",
        "recommendationConfidence",
        "recommendationReason"
    ];


    // Load previously saved investigation
    fields.forEach(field => {

        document.getElementById(field).value =
            ncr[field] || "";

    });


    // Allow investigation only for reviewable records
    const allowedStatuses = [
        "SUBMITTED",
        "UNDER_REVIEW",
        "UNDER_INVESTIGATION"
    ];

    if (!allowedStatuses.includes(ncr.status)) {

        form.querySelectorAll("input, select, textarea, button")
            .forEach(element => element.disabled = true);

        showQeMessage(
            message,
            "This NCR is not currently available for investigation.",
            "error"
        );

        return;

    }


    function collectInvestigationData() {

        const data = {};

        fields.forEach(field => {

            data[field] =
                document.getElementById(field).value.trim();

        });

        return data;

    }


    function saveInvestigation(status, submitted) {

        if (!form.checkValidity()) {

            form.reportValidity();
            return;

        }

        const investigationData = collectInvestigationData();

        records = getQualityNCRs();

        const latestIndex = records.findIndex(record =>
    String(record.ncrId).trim() === String(ncrId).trim()
);

        if (latestIndex === -1) {

            showQeMessage(
                message,
                "NCR record could not be found.",
                "error"
            );

            return;

        }

        const latestRecord = records[latestIndex];

        // Prevent overwriting a record whose status changed
        if (!allowedStatuses.includes(latestRecord.status)) {

            showQeMessage(
                message,
                "The NCR status has changed. Refresh and review it again.",
                "error"
            );

            return;

        }

        records[latestIndex] = {

            ...latestRecord,

            ...investigationData,

            investigationStatus: submitted
                ? "SUBMITTED_FOR_APPROVAL"
                : "DRAFT",

            status: status,

            investigatedBy: user.fullName,

            investigatedAt: new Date().toISOString(),

            updatedAt: new Date().toISOString()

        };

        saveQualityNCRs(records);

        ncr = records[latestIndex];

        showQeMessage(
            message,
            submitted
                ? "Recommendation submitted for Plant Head approval."
                : "Investigation details saved successfully.",
            "success"
        );

        if (submitted) {

//            setTimeout(() => {
//     window.location.href = "ncr-queue.html";
// }, 2000);

        }

    }


    // Save investigation draft
    document.getElementById("saveInvestigationDraft")
        .addEventListener("click", function () {

            saveInvestigation("UNDER_INVESTIGATION", false);

        });


    // Submit recommendation
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        saveInvestigation("PENDING_APPROVAL", true);

    });

});
