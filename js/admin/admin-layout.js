// =====================================
// IDDP COMMON ADMIN LAYOUT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const pageContent = document.querySelector(
        ".admin-page, .tracking-page, .import-page, .user-page"
    );

    if (!pageContent) {
        console.error("Admin page content not found.");
        return;
    }

    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    // Build common layout
    const layout = document.createElement("div");
    layout.className = "dashboard-layout admin-dashboard-layout";

    // Sidebar
    const sidebar = document.createElement("aside");
    sidebar.className = "sidebar";
    sidebar.id = "sidebar";

    sidebar.innerHTML = `
        <div class="sidebar-brand">
            <div class="brand-symbol">I</div>
            <div>
                <h2>IDDP</h2>
                <span>Intelligent Disposition</span>
            </div>
        </div>

        <div class="sidebar-user">
            <div class="user-avatar" id="adminSidebarAvatar">A</div>
            <div class="sidebar-user-info">
                <strong id="adminSidebarName">Admin</strong>
                <span id="adminSidebarRole">Admin / Plant Head</span>
            </div>
        </div>

        <div class="sidebar-section-label">WORKSPACE</div>

        <nav class="sidebar-navigation" id="adminSidebarNavigation">
            <a href="admin-dashboard.html" class="sidebar-link">
                <span class="nav-icon">⌂</span>
                <span>Admin Overview</span>
            </a>

            <a href="user-management.html" class="sidebar-link">
                <span class="nav-icon">♙</span>
                <span>User Management</span>
            </a>

            <a href="data-import.html" class="sidebar-link">
                <span class="nav-icon">⇧</span>
                <span>Data Import</span>
            </a>

            <a href="disposition-approval.html" class="sidebar-link">
                <span class="nav-icon">✓</span>
                <span>Disposition Approval</span>
            </a>

            <a href="action-tracking.html" class="sidebar-link">
                <span class="nav-icon">▤</span>
                <span>Action Tracking</span>
            </a>
        </nav>

        <div class="sidebar-bottom">
            <a href="../../index.html" class="sidebar-link">
                <span>↗</span>
                <span>Back to Website</span>
            </a>

            <button class="logout-button" id="adminLogoutButton">
                <span>⇥</span> Logout
            </button>
        </div>
    `;

    // Main content wrapper
    const mainWrapper = document.createElement("main");
    mainWrapper.className = "dashboard-main admin-content-main";

    const topbar = document.createElement("header");
    topbar.className = "dashboard-topbar admin-topbar";

    topbar.innerHTML = `
        <div class="topbar-left">
            <button class="menu-toggle" id="adminMenuToggle">☰</button>
            <div>
                <p class="topbar-label">MANUFACTURING OPERATIONS</p>
                <h2>Admin Workspace</h2>
            </div>
        </div>

        <div class="topbar-right">
            <div class="plant-indicator">
                <span class="status-dot"></span>
                Pune Manufacturing Plant
            </div>

            <div class="topbar-profile">
                <div class="user-avatar small-avatar" id="adminTopbarAvatar">A</div>
                <span id="adminTopbarName">Admin</span>
            </div>
        </div>
    `;

    // Move existing page content into the new layout
    const originalParent = pageContent.parentNode;

    originalParent.insertBefore(layout, pageContent);

    layout.appendChild(sidebar);
    layout.appendChild(mainWrapper);

    mainWrapper.appendChild(topbar);
    mainWrapper.appendChild(pageContent);

    // Display current user information
    if (currentUser) {
        const name = currentUser.fullName || "Admin";
        const initial = name.charAt(0).toUpperCase();

        document.getElementById("adminSidebarName").textContent = name;
        document.getElementById("adminSidebarAvatar").textContent = initial;
        document.getElementById("adminTopbarName").textContent = name;
        document.getElementById("adminTopbarAvatar").textContent = initial;
    }

    // Highlight current page in sidebar
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll("#adminSidebarNavigation a").forEach(link => {
        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
        }
    });

    // Mobile sidebar toggle
    document.getElementById("adminMenuToggle").addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

    // Logout
    document.getElementById("adminLogoutButton").addEventListener("click", function () {
        localStorage.removeItem("iddpCurrentUser");
        window.location.href = "../auth/login.html";
    });

});