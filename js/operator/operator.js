
/* ==================================
   IDDP OPERATOR COMMON FUNCTIONS
================================== */

const NCR_STORAGE_KEY = "iddpNCRRecords";

function getCurrentOperator() {

    const user = JSON.parse(
        localStorage.getItem("iddpCurrentUser")
    );

    if (!user || user.role !== "Operator" ||
        user.status !== "APPROVED") {

        window.location.href = "../auth/login.html";
        return null;
    }

    return user;
}


function getAllNCRs() {

    return JSON.parse(
        localStorage.getItem(NCR_STORAGE_KEY) || "[]"
    );

}


function saveAllNCRs(records) {

    localStorage.setItem(
        NCR_STORAGE_KEY,
        JSON.stringify(records)
    );

}


function generateNCRId() {

    const records = getAllNCRs();

    const nextNumber = records.length + 1;

    return "NCR-2026-" +
        String(nextNumber).padStart(4, "0");

}


function showNCRMessage(element, message, type) {

    if (!element) return;

    element.textContent = message;
    element.className = "form-message " + type;

}


function getStatusClass(status) {

    return String(status || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

}


function formatNCRDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

}
