
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. CHECK USER LOGIN
    // =====================================

    const currentUser = JSON.parse(
        localStorage.getItem("iddpCurrentUser") || "null"
    );

    if (
        !currentUser ||
        currentUser.role !== "Sustainability Engineer" ||
        currentUser.status !== "APPROVED"
    ) {
        window.location.href = "../auth/login.html";
        return;
    }


    // =====================================
    // 2. DISPLAY SAMPLE DATA
    // =====================================

    const sustainabilityData = {
        recoveredMaterials: "320 kg",
        reusableComponents: 85,
        wasteReduction: "28%",
        recoveredProducts: 42
    };


    // =====================================
    // 3. UPDATE DASHBOARD
    // =====================================

    document.getElementById("recoveredMaterials").textContent =
        sustainabilityData.recoveredMaterials;

    document.getElementById("reusableComponents").textContent =
        sustainabilityData.reusableComponents;

    document.getElementById("wasteReduction").textContent =
        sustainabilityData.wasteReduction;

    document.getElementById("recoveredProducts").textContent =
        sustainabilityData.recoveredProducts;


    // =====================================
    // 4. WELCOME MESSAGE
    // =====================================

    const heading = document.querySelector(
        ".sustainability-header h1"
    );

    if (heading && currentUser.fullName) {
        heading.textContent =
            "Welcome, " + currentUser.fullName;
    }

});
