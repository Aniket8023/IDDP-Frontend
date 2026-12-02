
/* =====================================
   IDDP DASHBOARD CONTROLLER
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Get logged-in user session
    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser")
    );

    // Check whether user is logged in
    if (!currentUser) {
        window.location.href = "../auth/login.html";
        return;
    }

    // Check user approval status
    if (currentUser.status !== "APPROVED") {
        localStorage.removeItem("iddpCurrentUser");
        window.location.href = "../auth/login.html";
        return;
    }

    // Display user information
    displayUserInformation(currentUser);

    // Generate role-specific navigation
    renderSidebarNavigation(currentUser.role);

    // Generate role-specific quick actions
    renderQuickActions(currentUser.role);

    // Update dashboard content
    updateDashboard(currentUser);

    // Initialize dashboard controls
    initializeDashboardControls();

});


/* Display User Information */

function displayUserInformation(user) {

    const fullName = user.fullName || "User";
    const role = user.role || "User";

    const firstLetter = fullName.charAt(0).toUpperCase();

    document.getElementById("sidebarName").textContent = fullName;
    document.getElementById("sidebarRole").textContent = role;

    document.getElementById("topbarName").textContent = fullName;
    document.getElementById("welcomeName").textContent =
        fullName.split(" ")[0];

    document.getElementById("sidebarAvatar").textContent = firstLetter;
    document.getElementById("topbarAvatar").textContent = firstLetter;

}


/* Update Dashboard According to Role */

function updateDashboard(user) {

    const role = user.role;

    const descriptions = {

        "Admin / Plant Head":
            "Monitor manufacturing operations, user access and disposition decisions.",

        "Operator":
            "Create and track non-conformance reports from your production operations.",

        "Quality Engineer":
            "Investigate product failures, perform RCA and review disposition recommendations.",

        "Recovery Engineer":
            "Manage product inspections, recovery assessments and component reuse.",

        "Sustainability Engineer":
            "Monitor material recovery, sustainability performance and ESG metrics.",

        "Service Engineer":
            "Track service cases, product history and reported product failures."

    };

    document.getElementById("welcomeDescription").textContent =
        descriptions[role] ||
        "Here's your operational overview for today.";

    // Display current date
    const today = new Date();

    const formattedDate = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    document.getElementById("currentDate").textContent =
        formattedDate.toUpperCase();


    // Role-specific demo KPI values
    const roleKpis = {

        "Admin / Plant Head": {
            total: 248,
            pending: 36,
            approved: 172,
            recovery: "78%"
        },

        "Operator": {
            total: 24,
            pending: 8,
            approved: 12,
            recovery: "72%"
        },

        "Quality Engineer": {
            total: 86,
            pending: 18,
            approved: 54,
            recovery: "78%"
        },

        "Recovery Engineer": {
            total: 42,
            pending: 11,
            approved: 25,
            recovery: "81%"
        },

        "Sustainability Engineer": {
            total: 172,
            pending: 14,
            approved: 142,
            recovery: "86%"
        },

        "Service Engineer": {
            total: 35,
            pending: 9,
            approved: 21,
            recovery: "74%"
        }

    };

    const data = roleKpis[role] || roleKpis["Admin / Plant Head"];

    document.getElementById("totalNcrs").textContent = data.total;
    document.getElementById("pendingNcrs").textContent = data.pending;
    document.getElementById("approvedNcrs").textContent = data.approved;
    document.getElementById("recoveryRate").textContent = data.recovery;

}


/* Dashboard Controls */

function initializeDashboardControls() {

    // Mobile sidebar toggle
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", function (event) {

            if (
                window.innerWidth <= 760 &&
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                sidebar.classList.remove("open");
            }

        });

    }


    // Logout functionality
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (confirmLogout) {

                localStorage.removeItem("iddpCurrentUser");

                window.location.href = "../auth/login.html";

            }

        });

    }

}
