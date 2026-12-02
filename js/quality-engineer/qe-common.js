
/* =====================================
   QUALITY ENGINEER COMMON FUNCTIONS
===================================== */

function getQualityEngineer() {

    const user = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (
        !user ||
        user.role !== "Quality Engineer" ||
        user.status !== "APPROVED"
    ) {
        window.location.href = "../auth/login.html";
        return null;
    }

    return user;
}


function getQualityNCRs() {

    return JSON.parse(
        localStorage.getItem("iddpNCRRecords") || "[]"
    );

}


function saveQualityNCRs(records) {

    localStorage.setItem(
        "iddpNCRRecords",
        JSON.stringify(records)
    );

}


function escapeQEHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


function showQeMessage(element, message, type) {

    if (!element) return;

    element.textContent = message;
    element.className = "qe-message " + type;

}
