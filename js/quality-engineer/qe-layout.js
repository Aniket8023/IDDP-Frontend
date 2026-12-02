
document.addEventListener("DOMContentLoaded", function () {

    const pageMain = document.querySelector("main.dashboard-main");

    if (!pageMain) {
        console.error("Quality Engineer page content not found.");
        return;
    }

    // Check logged-in Quality Engineer
    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (
        !currentUser ||
        currentUser.role !== "Quality Engineer" ||
        currentUser.status !== "APPROVED"
    ) {
        window.location.href = "../auth/login.html";
        return;
    }

    document.body.classList.add("dashboard-body");

    // Main layout
    const layout = document.createElement("div");
    layout.className = "dashboard-layout qe-dashboard-layout";

    // Sidebar
    const sidebar = document.createElement("aside");
    sidebar.className = "sidebar";
    sidebar.id = "qeSidebar";

    sidebar.innerHTML = `
        <div class="sidebar-brand">
            <div class="brand-symbol">I</div>
            <div>
                <h2>IDDP</h2>
                <span>Intelligent Disposition</span>
            </div>
        </div>

        <div class="sidebar-user">
            <div class="user-avatar" id="qeAvatar">Q</div>
            <div class="sidebar-user-info">
                <strong id="qeName">Quality Engineer</strong>
                <span>Quality Engineer</span>
            </div>
        </div>

        <div class="sidebar-section-label">WORKSPACE</div>

        <nav class="sidebar-navigation" id="qeNavigation">

            <a href="dashboard.html" class="sidebar-link">
                <span class="nav-icon">⌂</span>
                <span>Overview</span>
            </a>

            <a href="ncr-queue.html" class="sidebar-link">
                <span class="nav-icon">▤</span>
                <span>NCR Review Queue</span>
            </a>

            <a href="traceability.html" class="sidebar-link">
                <span class="nav-icon">⌕</span>
                <span>Product Traceability</span>
            </a>

            <a href="investigation.html" class="sidebar-link">
                <span class="nav-icon">◎</span>
                <span>NCR Investigation</span>
            </a>

            <a href="failure-analysis.html" class="sidebar-link">
                <span class="nav-icon">▥</span>
                <span>Failure Analysis</span>
            </a>

            <a href="knowledge-base.html" class="sidebar-link">
                <span class="nav-icon">▧</span>
                <span>Knowledge Base</span>
            </a>

            <a href="recommendations.html" class="sidebar-link">
                <span class="nav-icon">✧</span>
                <span>Recommendations</span>
            </a>

          

        </nav>

        <div class="sidebar-bottom">
            <a href="../../index.html" class="sidebar-link">
                <span>↗</span>
                <span>Back to Website</span>
            </a>

            <button class="logout-button" id="qeLogoutButton">
                <span>⇥</span> Logout
            </button>
        </div>
    `;

    // Add layout to page
    pageMain.parentNode.insertBefore(layout, pageMain);

    layout.appendChild(sidebar);
    layout.appendChild(pageMain);

    // Display user information
    const name = currentUser.fullName || "Quality Engineer";
    const initial = name.charAt(0).toUpperCase();

    document.getElementById("qeName").textContent = name;
    document.getElementById("qeAvatar").textContent = initial;

    // Highlight active page
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll("#qeNavigation a").forEach(link => {
        const linkPage = link.getAttribute("href").split("/").pop();

        if (linkPage === currentPage) {
            link.classList.add("active");
        }
    });

    // Mobile menu button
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
    document.getElementById("qeLogoutButton").addEventListener("click", function () {
        localStorage.removeItem("iddpCurrentUser");
        window.location.href = "../auth/login.html";
    });

});
