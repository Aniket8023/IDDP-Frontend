
// ========================================
// IDDP - MAIN JAVASCRIPT
// ========================================


// 1. MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("active");

    menuToggle.textContent =
        navLinks.classList.contains("active") ? "✕" : "☰";

});


// Close mobile menu after clicking navigation links

document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", function () {

        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";

    });

});


// 2. DYNAMIC COPYRIGHT YEAR

document.getElementById("currentYear").textContent =
    new Date().getFullYear();


// 3. SMOOTH SCROLL BUTTONS

document.querySelectorAll("[data-scroll]").forEach(button => {

    button.addEventListener("click", function () {

        const sectionId = this.dataset.scroll;

        const targetSection = document.getElementById(sectionId);

        if (targetSection) {

            targetSection.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

});


// 4. TOAST NOTIFICATION FUNCTION

function showToast(message) {

    const existingToast = document.querySelector(".toast");

    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {

        toast.remove();

    }, 3500);

}



// ========================================
// 5. LOGIN AND REGISTRATION NAVIGATION
// ========================================

document.querySelectorAll("[data-next]").forEach(button => {

    button.addEventListener("click", function () {

        const action = this.dataset.next;
        const selectedRole = this.dataset.role;

        if (action === "login") {

            let loginURL = "pages/auth/login.html";

            if (selectedRole) {

                loginURL += "?role=" +
                    encodeURIComponent(selectedRole);

            }

            window.location.href = loginURL;

        }

        else if (action === "register") {

            window.location.href =
                "pages/auth/register.html";

        }

    });

});



// 6. CONSOLE MESSAGE

console.log(
    "IDDP Frontend Initialized Successfully!"
);

console.log(
    "Intelligent Disposition Decision Platform"
);
