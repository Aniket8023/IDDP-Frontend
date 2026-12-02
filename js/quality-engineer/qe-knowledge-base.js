
document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("kbSearch");
    const categorySelect = document.getElementById("kbCategory");
    const caseCards = document.querySelectorAll(".kb-case-card");
    const noResults = document.getElementById("kbNoResults");

    function filterCases() {
        const searchText = searchInput.value.toLowerCase().trim();
        const selectedCategory = categorySelect.value;
        let visibleCount = 0;

        caseCards.forEach(function (card) {
            const cardText = card.textContent.toLowerCase();
            const cardCategory = card.dataset.category;

            const matchesSearch = cardText.includes(searchText);
            const matchesCategory =
                selectedCategory === "All" ||
                cardCategory === selectedCategory;

            if (matchesSearch && matchesCategory) {
                card.style.display = "block";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        noResults.hidden = visibleCount !== 0;
    }

    searchInput.addEventListener("input", filterCases);
    categorySelect.addEventListener("change", filterCases);
});
