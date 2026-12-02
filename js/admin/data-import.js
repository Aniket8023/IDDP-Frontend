
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. ELEMENT REFERENCES
    // =====================================

    const csvFile = document.getElementById("csvFile");
    const fileName = document.getElementById("fileName");

    const previewButton = document.getElementById("previewButton");
    const importButton = document.getElementById("importButton");

    const previewHead = document.getElementById("previewHead");
    const previewBody = document.getElementById("previewBody");

    const previewSummary = document.getElementById("previewSummary");
    const importMessage = document.getElementById("importMessage");

    let csvHeaders = [];
    let csvRows = [];


    // =====================================
    // 2. FILE SELECTION
    // =====================================

    csvFile.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".csv")) {
            showMessage("Please select a CSV file.", "error");
            this.value = "";
            return;
        }

        fileName.textContent = "Selected File: " + file.name;

        previewHead.innerHTML = "";
        previewBody.innerHTML = `
            <tr>
                <td class="empty-message">
                    Click Preview Data to view records.
                </td>
            </tr>
        `;

        previewSummary.textContent = "File selected. Preview it before importing.";

        csvHeaders = [];
        csvRows = [];

        importButton.disabled = true;
        showMessage("", "");
    });


    // =====================================
    // 3. PREVIEW CSV DATA
    // =====================================

    previewButton.addEventListener("click", function () {

        const file = csvFile.files[0];

        if (!file) {
            showMessage("Please select a CSV file first.", "error");
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            try {
                const text = event.target.result;

                const lines = text
                    .replace(/^\uFEFF/, "")
                    .split(/\r?\n/)
                    .filter(line => line.trim() !== "");

                if (lines.length < 2) {
                    showMessage("CSV must contain a header and at least one record.", "error");
                    return;
                }

                csvHeaders = parseCSVLine(lines[0]);

                csvRows = lines.slice(1).map(line => parseCSVLine(line));

                if (
                    csvHeaders.length === 0 ||
                    csvRows.some(row => row.length !== csvHeaders.length)
                ) {
                    showMessage("CSV columns are inconsistent. Please check your file.", "error");
                    return;
                }

                renderPreview();

                importButton.disabled = false;

                showMessage("CSV file preview generated successfully.", "success");

            } catch (error) {

                showMessage("Unable to read this CSV file.", "error");

            }

        };

        reader.onerror = function () {
            showMessage("Error reading selected file.", "error");
        };

        reader.readAsText(file);

    });


    // =====================================
    // 4. SIMPLE CSV LINE PARSER
    // =====================================

    function parseCSVLine(line) {

        const result = [];
        let value = "";
        let insideQuotes = false;

        for (let i = 0; i < line.length; i++) {

            const character = line[i];

            if (character === '"') {

                if (insideQuotes && line[i + 1] === '"') {
                    value += '"';
                    i++;
                } else {
                    insideQuotes = !insideQuotes;
                }

            } else if (character === "," && !insideQuotes) {

                result.push(value.trim());
                value = "";

            } else {

                value += character;

            }
        }

        result.push(value.trim());

        return result;
    }


    // =====================================
    // 5. RENDER PREVIEW TABLE
    // =====================================

    function renderPreview() {

        previewHead.innerHTML = `
            <tr>
                ${csvHeaders.map(header =>
                    `<th>${escapeHTML(header)}</th>`
                ).join("")}
            </tr>
        `;

        previewBody.innerHTML = csvRows.slice(0, 5).map(row => {

            return `
                <tr>
                    ${row.map(value =>
                        `<td>${escapeHTML(value)}</td>`
                    ).join("")}
                </tr>
            `;

        }).join("");

        previewSummary.textContent =
            `${csvRows.length} records found. Showing first ${Math.min(5, csvRows.length)} records.`;
    }


    // =====================================
    // 6. SIMULATED IMPORT
    // =====================================

    importButton.addEventListener("click", function () {

        if (csvRows.length === 0) {
            showMessage("Please preview a valid CSV file first.", "error");
            return;
        }

        const previousCount = Number(
            localStorage.getItem("iddpImportedCount") || 125
        );

        const newCount = previousCount + csvRows.length;

        localStorage.setItem("iddpImportedCount", newCount);

        document.getElementById("totalImported").textContent = newCount;

        document.getElementById("lastImport").textContent =
            new Date().toLocaleDateString("en-IN");

        showMessage(
            `${csvRows.length} records imported successfully! (Demo only)`,
            "success"
        );

        importButton.disabled = true;

    });


    // =====================================
    // 7. HELPER FUNCTIONS
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );
    }


    function showMessage(message, type) {

        importMessage.textContent = message;
        importMessage.className = "import-message " + type;

    }


    // =====================================
    // 8. INITIAL IMPORT COUNT
    // =====================================

    document.getElementById("totalImported").textContent =
        localStorage.getItem("iddpImportedCount") || "125";

});
