
/* =====================================
   IDDP ROLE-BASED NAVIGATION
===================================== */

const roleNavigation = {

   
"Admin / Plant Head": [
    {
        label: "Admin Overview",
        icon: "⌂",
        url: "../admin/admin-dashboard.html"
    },
    {
        label: "User Management",
        icon: "♙",
        url: "../admin/user-management.html"
    },
    {
        label: "Data Import",
        icon: "⇧",
        url: "../admin/data-import.html"
    },
    {
        label: "Disposition Approval",
        icon: "✓",
        url: "../admin/disposition-approval.html"
    },
    {
        label: "Action Tracking",
        icon: "▤",
        url: "../admin/action-tracking.html"
    }
],


    
"Operator": [
    { label: "Overview", icon: "⌂", target: "../dashboard/dashboard.html" },
    { label: "Create NCR", icon: "+", target: "../operator/create-ncr.html" },
    { label: "View NCRs", icon: "▤", target: "../operator/view-ncr.html" },
    { label: "Search NCR", icon: "⌕", target: "../operator/view-ncr.html" },
    { label: "Notifications", icon: "♧", target: "#notifications" }
],


   
"Quality Engineer": [
    {
        label: "Overview",
        icon: "⌂",
        target: "../quality-engineer/dashboard.html"
    },
    {
        label: "NCR Review Queue",
        icon: "▤",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        label: "Product Traceability",
        icon: "⌕",
        target: "../quality-engineer/traceability.html"
    },
    {
        label: "NCR Investigation",
        icon: "◎",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        label: "Failure Analysis",
        icon: "▥",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        label: "Knowledge Base",
        icon: "▧",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        label: "Recommendations",
        icon: "✧",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        label: "Action Tracking",
        icon: "✓",
        target: "../quality-engineer/ncr-queue.html"
    }
],


    "Recovery Engineer": [
        { label: "Overview", icon: "⌂", target: "#overview" },
        { label: "Product Inspection", icon: "⌕", target: "#product-inspection" },
        { label: "Recovery Assessment", icon: "◎", target: "#recovery-assessment" },
        { label: "Reusable Components", icon: "▦", target: "#reusable-components" },
        { label: "Dismantling Plans", icon: "⚙", target: "#dismantling-plans" },
        { label: "Work Orders", icon: "▤", target: "#work-orders" },
        { label: "Scrap Decisions", icon: "♻", target: "#scrap-decisions" },
        {
            label: "Recovery Dashboard",
            url: "../recovery-engineer/dashboard.html"
        }
    ],

    "Sustainability Engineer": [
        { label: "Overview", icon: "⌂", target: "#overview" },
        { label: "Material Recovery", icon: "♻", target: "#material-recovery" },
        { label: "Reusable Materials", icon: "▦", target: "#reusable-materials" },
        { label: "Recovery Metrics", icon: "▥", target: "#recovery-metrics" },
        { label: "ESG Reports", icon: "▧", target: "#esg-reports" },
        { label: "Export Reports", icon: "⇩", target: "#export-reports" },
        {
            label: "Sustainability Dashboard",
            url: "../sustainability/dashboard.html"
        }
    ],

    "Service Engineer": [
        { label: "Overview", icon: "⌂", target: "#overview" },
        { label: "Service Cases", icon: "▤", target: "#service-cases" },
        { label: "Product History", icon: "⌕", target: "#product-history" },
        { label: "Failure Reports", icon: "▥", target: "#failure-reports" },
        { label: "Notifications", icon: "♧", target: "#notifications" }
    ]
};


/* Quick Actions for each role */

const roleQuickActions = {

    "Admin / Plant Head": [
        {
            icon: "♙",
            title: "Approve Users",
            description: "Review access requests",
            target: "#user-approvals"
        },
        {
            icon: "▥",
            title: "View Analytics",
            description: "Explore failure trends",
            target: "#failure-analytics"
        },
        {
            icon: "✓",
            title: "Review Decisions",
            description: "Manage disposition cases",
            target: "#disposition-review"
        },
        {
            icon: "⚙",
            title: "Manage Policies",
            description: "Configure business rules",
            target: "#prevention-policies"
        }
    ],

    
"Operator": [
    {
        icon: "+",
        title: "Create NCR",
        description: "Register a new defect",
        target: "../operator/create-ncr.html"
    },
    {
        icon: "▤",
        title: "View NCRs",
        description: "Check your NCR records",
        target: "../operator/view-ncr.html"
    },
    {
        icon: "⌕",
        title: "Search NCR",
        description: "Find a case quickly",
        target: "../operator/view-ncr.html"
    },
    {
        icon: "♧",
        title: "Notifications",
        description: "Check latest updates",
        target: "#notifications"
    }
],


    
"Quality Engineer": [
    {
        icon: "⌕",
        title: "Trace Product",
        description: "Search serial or batch",
        target: "../quality-engineer/traceability.html"
    },
    {
        icon: "◎",
        title: "Review NCRs",
        description: "Start failure investigation",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        icon: "✧",
        title: "Recommendations",
        description: "Review AI suggestions",
        target: "../quality-engineer/ncr-queue.html"
    },
    {
        icon: "▥",
        title: "Failure Analysis",
        description: "Analyze defect patterns",
        target: "../quality-engineer/ncr-queue.html"
    }
],


    "Recovery Engineer": [
        {
            icon: "⌕",
            title: "Inspect Product",
            description: "Start product inspection",
            target: "#product-inspection"
        },
        {
            icon: "◎",
            title: "Recovery Score",
            description: "Assess recovery potential",
            target: "#recovery-assessment"
        },
        {
            icon: "▦",
            title: "Reusable Parts",
            description: "Manage recovered components",
            target: "#reusable-components"
        },
        {
            icon: "▤",
            title: "Work Orders",
            description: "Track recovery activities",
            target: "#work-orders"
        }
    ],

    "Sustainability Engineer": [
        {
            icon: "♻",
            title: "Material Recovery",
            description: "Review recovered materials",
            target: "#material-recovery"
        },
        {
            icon: "▥",
            title: "Recovery Metrics",
            description: "Monitor recovery performance",
            target: "#recovery-metrics"
        },
        {
            icon: "▧",
            title: "ESG Reports",
            description: "View sustainability reports",
            target: "#esg-reports"
        },
        {
            icon: "⇩",
            title: "Export Reports",
            description: "Export PDF or Excel reports",
            target: "#export-reports"
        }
    ],

    "Service Engineer": [
        {
            icon: "▤",
            title: "Service Cases",
            description: "Review service requests",
            target: "#service-cases"
        },
        {
            icon: "⌕",
            title: "Product History",
            description: "Search product records",
            target: "#product-history"
        },
        {
            icon: "▥",
            title: "Failure Reports",
            description: "Review failure information",
            target: "#failure-reports"
        },
        {
            icon: "♧",
            title: "Notifications",
            description: "Check latest updates",
            target: "#notifications"
        }
    ]
};


/* Generate sidebar links */

function renderSidebarNavigation(role) {

    const navigationContainer =
        document.getElementById("sidebarNavigation");

    if (!navigationContainer) return;

    const menuItems = roleNavigation[role] || [];

    navigationContainer.innerHTML = menuItems.map((item, index) => {

        return `
          <a href="${item.url || item.target || '#'}"
   class="sidebar-link ${index === 0 ? "active" : ""}">
                <span class="nav-icon">${item.icon}</span>
                <span>${item.label}</span>

            </a>
        `;

    }).join("");


    // Highlight selected navigation item
    navigationContainer.querySelectorAll(".sidebar-link")
        .forEach(link => {

            link.addEventListener("click", function () {

                navigationContainer
                    .querySelectorAll(".sidebar-link")
                    .forEach(item => item.classList.remove("active"));

                this.classList.add("active");

            });

        });

}


/* Generate quick action cards */

function renderQuickActions(role) {

    const quickActionsContainer =
        document.getElementById("quickActions");

    if (!quickActionsContainer) return;

    const actions = roleQuickActions[role] || [];

    quickActionsContainer.innerHTML = actions.map(action => {

        return `
            <a href="${action.target}" class="quick-action">

                <span class="quick-action-icon">
                    ${action.icon}
                </span>

                <span>
                    <strong>${action.title}</strong>
                    <small>${action.description}</small>
                </span>

            </a>
        `;

    }).join("");

}
