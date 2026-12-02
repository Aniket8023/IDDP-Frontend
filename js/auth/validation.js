
// ========================================
// IDDP - REUSABLE FORM VALIDATION
// ========================================


// Check required fields

function validateRequired(input, message) {

    const value = input.value.trim();

    if (!value) {
        return message;
    }

    return "";
}


// Validate email

function validateEmail(input) {

    const email = input.value.trim();

    const pattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
        return "Email address is required.";
    }

    if (!pattern.test(email)) {
        return "Please enter a valid email address.";
    }

    return "";
}


// Validate password

function validatePassword(input) {

    const password = input.value;

    if (!password) {
        return "Password is required.";
    }

    if (password.length < 8) {
        return "Password must contain at least 8 characters.";
    }

    if (!/[A-Z]/.test(password)) {
        return "Include at least one uppercase letter.";
    }

    if (!/[a-z]/.test(password)) {
        return "Include at least one lowercase letter.";
    }

    if (!/[0-9]/.test(password)) {
        return "Include at least one number.";
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        return "Include at least one special character.";
    }

    return "";
}


// Display field error

function showFieldError(input, message) {

    input.classList.toggle("invalid", Boolean(message));

    const parent = input.closest(".form-group");

    const error = parent?.querySelector(".error-message");

    if (error) {
        error.textContent = message;
    }

}


// Clear all errors

function clearFormErrors(form) {

    form.querySelectorAll(".invalid").forEach(input => {

        input.classList.remove("invalid");

    });

    form.querySelectorAll(".error-message").forEach(error => {

        error.textContent = "";

    });

}


// Display success/error message

function displayFormMessage(element, message, type) {

    element.textContent = message;

    element.className = "form-message " + type;

}

console.log("IDDP Validation Module Loaded");
