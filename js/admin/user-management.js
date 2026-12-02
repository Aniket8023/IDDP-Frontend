
const userTableBody = document.getElementById("userTableBody");

let selectedUserEmail = null;

// Get registered users
function getUsers() {
    return JSON.parse(localStorage.getItem("iddpUsers") || "[]");
}

// Save users
function saveUsers(users) {
    localStorage.setItem("iddpUsers", JSON.stringify(users));
}

// Update dashboard counts
function updateUserStats(users) {
    document.getElementById("totalUsers").textContent = users.length;

    document.getElementById("pendingUsers").textContent =
        users.filter(u => u.status === "PENDING").length;

    document.getElementById("approvedUsers").textContent =
        users.filter(u => u.status === "APPROVED").length;

    document.getElementById("rejectedUsers").textContent =
        users.filter(u => u.status === "REJECTED").length;
}

// Render users
function renderUsers() {

    const users = getUsers();

    const search = document.getElementById("userSearch")
        .value.trim().toLowerCase();

    const statusFilter =
        document.getElementById("userStatusFilter").value;

    const filteredUsers = users.filter(user => {

        const matchesSearch =
            (user.fullName || "").toLowerCase().includes(search) ||
            (user.email || "").toLowerCase().includes(search);

        const matchesStatus =
            !statusFilter || user.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    updateUserStats(users);

    userTableBody.innerHTML = "";

    document.getElementById("emptyUserMessage").hidden =
        filteredUsers.length > 0;

    filteredUsers.forEach(user => {

        const row = document.createElement("tr");

        const values = [
            user.employeeId || "-",
            user.fullName || "-",
            user.email || "-",
            user.department || "-",
            user.role || "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status
        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className =
            "status-label status-" +
            String(user.status || "pending").toLowerCase();

        status.textContent = user.status || "PENDING";

        statusCell.appendChild(status);
        row.appendChild(statusCell);

        // Actions
        const actionCell = document.createElement("td");
        const actions = document.createElement("div");

        actions.className = "table-action";

        if (user.status === "PENDING") {

            const approve = document.createElement("button");
            approve.textContent = "Approve";
            approve.className = "approve-user";

            approve.addEventListener("click", () => {
                updateUserStatus(user.email, "APPROVED");
            });

            const reject = document.createElement("button");
            reject.textContent = "Reject";
            reject.className = "reject-user";

            reject.addEventListener("click", () => {
                updateUserStatus(user.email, "REJECTED");
            });

            actions.append(approve, reject);

        } else {

            const roleButton = document.createElement("button");
            roleButton.textContent = "Change Role";
            roleButton.className = "role-user";

            roleButton.addEventListener("click", () => {
                openRoleEditor(user);
            });

            actions.appendChild(roleButton);
        }

        actionCell.appendChild(actions);
        row.appendChild(actionCell);

        userTableBody.appendChild(row);
    });
}

// Approve or reject user
function updateUserStatus(email, status) {

    const users = getUsers();

    const index = users.findIndex(user => user.email === email);

    if (index === -1) return;

    users[index].status = status;
    users[index].reviewedAt = new Date().toISOString();

    saveUsers(users);

    document.getElementById("userMessage").textContent =
        `User ${status.toLowerCase()} successfully.`;

    renderUsers();
}

// Open role editor
function openRoleEditor(user) {

    selectedUserEmail = user.email;

    document.getElementById("selectedUserName").textContent =
        user.fullName;

    document.getElementById("newRole").value = user.role;

    document.getElementById("roleSection").hidden = false;

    document.getElementById("roleSection")
        .scrollIntoView({ behavior: "smooth" });
}

// Update user role
function updateUserRole() {

    if (!selectedUserEmail) return;

    const newRole = document.getElementById("newRole").value;

    const users = getUsers();

    const index = users.findIndex(user =>
        user.email === selectedUserEmail
    );

    if (index === -1) return;

    users[index].role = newRole;

    saveUsers(users);

    document.getElementById("userMessage").textContent =
        "Stakeholder role updated successfully.";

    document.getElementById("roleSection").hidden = true;

    selectedUserEmail = null;

    renderUsers();
}

// Event listeners
document.getElementById("userSearch")
    .addEventListener("input", renderUsers);

document.getElementById("userStatusFilter")
    .addEventListener("change", renderUsers);

document.getElementById("refreshUsers")
    .addEventListener("click", renderUsers);

document.getElementById("updateRoleButton")
    .addEventListener("click", updateUserRole);

// Initial load
renderUsers();
