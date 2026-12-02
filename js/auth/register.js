
// ========================================
// IDDP - REGISTRATION FUNCTIONALITY
// ========================================


// DEMO ONLY:
// In the actual backend, access code verification
// must be performed by Spring Boot.

const ORGANIZATION_ACCESS_CODE = "IDDP-ACCESS-2026";


// Get form

const registerForm =
    document.getElementById("registerForm");

const registerMessage =
    document.getElementById("registerMessage");


// Registration submission

registerForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearFormErrors(registerForm);

    registerMessage.className = "form-message";
    registerMessage.textContent = "";


    // Read form values

    const fullName =
        document.getElementById("fullName");

    const employeeId =
        document.getElementById("employeeId");

    const email =
        document.getElementById("registerEmail");

    const department =
        document.getElementById("department");

    const plant =
        document.getElementById("plant");

    const role =
        document.getElementById("registerRole");

    const accessCode =
        document.getElementById("accessCode");

    const password =
        document.getElementById("registerPassword");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const terms =
        document.getElementById("terms");


    let isValid = true;


    // Name validation

    const nameError = validateRequired(
        fullName,
        "Full name is required."
    );

    if (nameError) {

        showFieldError(fullName, nameError);
        isValid = false;

    } else if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(fullName.value.trim())) {

        showFieldError(
            fullName,
            "Enter a valid name using letters."
        );

        isValid = false;

    }


    // Employee ID

    const employeeError = validateRequired(
        employeeId,
        "Employee ID is required."
    );

    if (employeeError) {

        showFieldError(employeeId, employeeError);
        isValid = false;

    }


    // Email

    const emailError = validateEmail(email);

    if (emailError) {

        showFieldError(email, emailError);
        isValid = false;

    }


    // Department

    if (!department.value) {

        showFieldError(
            department,
            "Please select your department."
        );

        isValid = false;

    }


    // Plant

    if (!plant.value.trim()) {

        showFieldError(
            plant,
            "Plant location is required."
        );

        isValid = false;

    }


    // Role

    if (!role.value) {

        showFieldError(
            role,
            "Please select your stakeholder role."
        );

        isValid = false;

    }


    // Access code

    if (!accessCode.value.trim()) {

        showFieldError(
            accessCode,
            "Organization access code is required."
        );

        isValid = false;

    } else if (
        accessCode.value.trim() !== ORGANIZATION_ACCESS_CODE
    ) {

        showFieldError(
            accessCode,
            "Invalid organization access code."
        );

        isValid = false;

    }


    // Password

    const passwordError = validatePassword(password);

    if (passwordError) {

        showFieldError(password, passwordError);
        isValid = false;

    }


    // Confirm password

    if (!confirmPassword.value) {

        showFieldError(
            confirmPassword,
            "Please confirm your password."
        );

        isValid = false;

    } else if (password.value !== confirmPassword.value) {

        showFieldError(
            confirmPassword,
            "Passwords do not match."
        );

        isValid = false;

    }


    // Terms

    if (!terms.checked) {

        displayFormMessage(
            registerMessage,
            "Please confirm that your information is accurate.",
            "error"
        );

        isValid = false;

    }


    // Stop if invalid

    if (!isValid) {
        return;
    }


    // Retrieve existing accounts

    const users = JSON.parse(
        localStorage.getItem("iddpUsers") || "[]"
    );


    // Duplicate email check

    const emailExists = users.some(user =>

        user.email.toLowerCase() ===
        email.value.trim().toLowerCase()

    );


    if (emailExists) {

        showFieldError(
            email,
            "An account with this email already exists."
        );

        return;

    }


    // Duplicate employee ID check

    const employeeExists = users.some(user =>

        user.employeeId.toLowerCase() ===
        employeeId.value.trim().toLowerCase()

    );


    if (employeeExists) {

        showFieldError(
            employeeId,
            "This Employee ID is already registered."
        );

        return;

    }


    // Create registration request

    const newUser = {

        fullName: fullName.value.trim(),

        employeeId: employeeId.value.trim(),

        email: email.value.trim().toLowerCase(),

        department: department.value,

        plant: plant.value.trim(),

        role: role.value,

        password: password.value,

        status: "PENDING",

        registrationDate: new Date().toISOString()

    };


    // Save account

    users.push(newUser);

    localStorage.setItem(
        "iddpUsers",
        JSON.stringify(users)
    );


    // Confirmation

    registerForm.reset();

    displayFormMessage(
        registerMessage,
        "Registration submitted successfully! Your account is PENDING Admin approval. You can sign in after approval.",
        "success"
    );


    console.log("New registration request:", {
        employeeId: newUser.employeeId,
        role: newUser.role,
        status: newUser.status
    });

});


console.log("IDDP Registration Module Loaded");
