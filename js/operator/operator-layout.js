
document.addEventListener("DOMContentLoaded", function () {

    // Existing page content
    const pageMain = document.querySelector("body > main.dashboard-main");

    if (!pageMain) {
        console.error("Operator page content not found.");
        return;
    }

    // Get logged-in operator
    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (!currentUser || currentUser.role !== "Operator") {
        window.location.href = "../auth/login.html";
        return;
    }

    document.body.classList.add("dashboard-body");

    // Main layout
    const layout = document.createElement("div");
    layout.className = "dashboard-layout operator-dashboard-layout";

    // Sidebar
    const sidebar = document.createElement("aside");
    sidebar.className = "sidebar";
    sidebar.id = "operatorSidebar";

    sidebar.innerHTML = `
        <div class="sidebar-brand">
            <div class="brand-symbol">I</div>
            <div>
                <h2>IDDP</h2>
                <span>Intelligent Disposition</span>
            </div>
        </div>

        <div class="sidebar-user">
            <div class="user-avatar" id="operatorAvatar">O</div>
            <div class="sidebar-user-info">
                <strong id="operatorName">Operator</strong>
                <span>Operator</span>
            </div>
        </div>

        <div class="sidebar-section-label">WORKSPACE</div>

        <nav class="sidebar-navigation" id="operatorNavigation">
            <a href="../dashboard/dashboard.html" class="sidebar-link">
                <span class="nav-icon">⌂</span>
                <span>Overview</span>
            </a>

            <a href="create-ncr.html" class="sidebar-link">
                <span class="nav-icon">+</span>
                <span>Create NCR</span>
            </a>

            <a href="view-ncr.html" class="sidebar-link">
                <span class="nav-icon">▤</span>
                <span>View NCRs / Search NCR</span>
            </a>

            <a href="../dashboard/dashboard.html#notifications" class="sidebar-link">
                <span class="nav-icon">♧</span>
                <span>Notifications</span>
            </a>
        </nav>

        <div class="sidebar-bottom">
            <a href="../../index.html" class="sidebar-link">
                <span>↗</span>
                <span>Back to Website</span>
            </a>

            <button class="logout-button" id="operatorLogout">
                <span>⇥</span> Logout
            </button>
        </div>
    `;

    // Create layout wrapper
    pageMain.parentNode.insertBefore(layout, pageMain);

    layout.appendChild(sidebar);
    layout.appendChild(pageMain);

    // Display operator details
    const name = currentUser.fullName || "Operator";
    const initial = name.charAt(0).toUpperCase();

    document.getElementById("operatorName").textContent = name;
    document.getElementById("operatorAvatar").textContent = initial;

    // Highlight active page
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll("#operatorNavigation a").forEach(link => {
        const linkPage = link.getAttribute("href").split("/").pop();

        if (linkPage === currentPage) {
            link.classList.add("active");
        }
    });

    // Mobile sidebar toggle
    const menuButton = document.createElement("button");
    menuButton.className = "menu-toggle";
    menuButton.type = "button";
    menuButton.textContent = "☰";
    menuButton.setAttribute("aria-label", "Toggle navigation");

    const topbar = pageMain.querySelector(".dashboard-topbar");

    if (topbar) {
        const topbarLeft = topbar.querySelector(".topbar-left");

        if (topbarLeft) {
            topbarLeft.prepend(menuButton);
        } else {
            topbar.prepend(menuButton);
        }
    }

    menuButton.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

    // Logout
    document.getElementById("operatorLogout").addEventListener("click", function () {
        localStorage.removeItem("iddpCurrentUser");
        window.location.href = "../auth/login.html";
    });

});
