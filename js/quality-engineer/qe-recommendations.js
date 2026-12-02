
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("recommendationForm");
    const result = document.getElementById("recommendationResult");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const category = document.getElementById("defectCategory").value;
        const severity = document.getElementById("defectSeverity").value;
        const quantity = Number(document.getElementById("defectQuantity").value);
        const description = document.getElementById("defectDescription").value.toLowerCase();

        let disposition = "Manual Review Required";
        let reason = "Insufficient information. A Quality Engineer should inspect the product.";
        let confidence = "Medium Confidence";

        if (category === "Safety" || description.includes("safety")) {
            disposition = "Scrap / Safety Review";
            reason = "A safety-related defect requires product isolation and formal safety assessment before any disposition.";
            confidence = "High Priority Review";
        } else if (category === "Cosmetic" || description.includes("scratch")) {
            disposition = "Rework";
            reason = "Cosmetic defects may be addressed through approved surface refinishing or rework.";
            confidence = "High Confidence";
        } else if (category === "Packaging") {
            disposition = "Rework";
            reason = "Damaged packaging can generally be replaced after checking product condition.";
            confidence = "High Confidence";
        } else if (category === "Electrical") {
            disposition = "Repair";
            reason = "Electrical issues may be repairable after qualified technical inspection and functional testing.";
            confidence = "Medium Confidence";
        } else if (category === "Mechanical" && quantity > 10) {
            disposition = "Remanufacture";
            reason = "A larger number of affected mechanical units may require a broader restoration process.";
            confidence = "Medium Confidence";
        } else if (category === "Mechanical") {
            disposition = "Repair";
            reason = "The mechanical defect may be corrected through an approved repair process.";
            confidence = "Medium Confidence";
        }

        document.getElementById("recommendedAction").textContent = disposition;
        document.getElementById("recommendationReason").textContent = reason;
        document.getElementById("recommendationConfidence").textContent = confidence;

        result.hidden = false;
        result.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

});
