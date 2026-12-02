
// ========================================
// IDDP - LOGIN FUNCTIONALITY
// ========================================


// Demo data for frontend testing only.
// Never store real passwords in LocalStorage.

const DEMO_ADMIN = {
    fullName: "IDDP Administrator",
    employeeId: "ADMIN001",
    email: "admin@iddp.com",
    password: "Admin@123",
    department: "Administration",
    plant: "Main Plant",
    role: "Admin / Plant Head",
    status: "APPROVED"
};


// Initialize demo account

function initializeDemoAccount() {

    const users = JSON.parse(
        localStorage.getItem("iddpUsers") || "[]"
    );

    const exists = users.some(
        user => user.email === DEMO_ADMIN.email
    );

    if (!exists) {

        users.push(DEMO_ADMIN);

        localStorage.setItem(
            "iddpUsers",
            JSON.stringify(users)
        );

    }

}

initializeDemoAccount();

// Get selected role from landing page

const urlParams = new URLSearchParams(
    window.location.search
);

const selectedRole = urlParams.get("role");

if (selectedRole) {

    document.getElementById("role").value =
        selectedRole;

}


// Get form elements

const loginForm = document.getElementById("loginForm");

const loginMessage =
    document.getElementById("loginMessage");

const loginButton =
    document.getElementById("loginButton");


// Password visibility

const togglePassword =
    document.getElementById("togglePassword");

const passwordInput =
    document.getElementById("password");

togglePassword.addEventListener("click", function () {

    const isHidden =
        passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";

    togglePassword.textContent =
        isHidden ? "Hide" : "Show";

});


// Restore remembered email

const rememberedEmail =
    localStorage.getItem("iddpRememberedEmail");

if (rememberedEmail) {

    document.getElementById("email").value =
        rememberedEmail;

    document.getElementById("rememberMe").checked = true;

}


// Login form submission

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearFormErrors(loginForm);

    loginMessage.className = "form-message";
    loginMessage.textContent = "";

    const role = document.getElementById("role");

    const email = document.getElementById("email");

    const password = document.getElementById("password");


    let isValid = true;


    // Validate role

    if (!role.value) {

        showFieldError(role, "Please select your stakeholder role.");

        isValid = false;

    }


    // Validate email

    const emailError = validateEmail(email);

    if (emailError) {

        showFieldError(email, emailError);

        isValid = false;

    }


    // Validate password

    if (!password.value) {

        showFieldError(password, "Password is required.");

        isValid = false;

    }


    if (!isValid) {
        return;
    }


    // Get users

    const users = JSON.parse(
        localStorage.getItem("iddpUsers") || "[]"
    );


    // Find matching account

    const user = users.find(account =>

        account.email.toLowerCase() ===
            email.value.trim().toLowerCase()

        && account.password === password.value

        && account.role === role.value

    );


    // Check account

    if (!user) {

        displayFormMessage(
            loginMessage,
            "Invalid credentials or selected role. Please check your details.",
            "error"
        );

        return;

    }


    // Check approval status

    if (user.status !== "APPROVED") {

        if (user.status === "PENDING") {

            displayFormMessage(
                loginMessage,
                "Your registration is awaiting Admin approval.",
                "error"
            );

        } else {

            displayFormMessage(
                loginMessage,
                "Your account is not authorized. Please contact Admin.",
                "error"
            );

        }

        return;

    }


    // Remember email

    if (document.getElementById("rememberMe").checked) {

        localStorage.setItem(
            "iddpRememberedEmail",
            email.value.trim()
        );

    } else {

        localStorage.removeItem("iddpRememberedEmail");

    }


    // Create frontend demo session

   
// Create frontend demo session

const session = {
    fullName: user.fullName,
    email: user.email,
    employeeId: user.employeeId,
    department: user.department,
    plant: user.plant,
    role: user.role,
    status: user.status,
    loginTime: new Date().toISOString()
};

localStorage.setItem(
    "iddpCurrentUser",
    JSON.stringify(session)
);



    displayFormMessage(
        loginMessage,
        "Login successful! Your stakeholder session has been created.",
        "success"
    );


    loginButton.disabled = true;


    // Dashboard routing will be added in Phase 3.

    setTimeout(() => {
    window.location.href = "../dashboard/dashboard.html";
}, 1500);

});


// Forgot password

document.getElementById("forgotPassword")
    .addEventListener("click", function (event) {

        event.preventDefault();

        displayFormMessage(
            loginMessage,
            "Please contact your platform administrator to reset your password.",
            "error"
        );

    });


console.log("IDDP Login Module Loaded");
