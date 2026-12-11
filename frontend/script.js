
const loginBtn = document.getElementById("loginBtn");
const getStartedBtn = document.getElementById("getStartedBtn");
const documentInput = document.getElementById("documentInput");

const documentCard = document.getElementById("documentCard");
const documentTitle = document.getElementById("documentTitle");
const documentSize = document.getElementById("documentSize");
const documentType = document.getElementById("documentType");
const removeBtn = document.getElementById("removeBtn");

// Login button
loginBtn.addEventListener("click", () => {
    alert("Login functionality will be added soon!");
});

// Open PDF selector
getStartedBtn.addEventListener("click", () => {
    documentInput.click();
});

// Create upload button
const uploadBtn = document.createElement("button");
uploadBtn.textContent = "Upload to Server";
uploadBtn.type = "button";
uploadBtn.style.cssText = `
    background: #2563eb;
    color: white;
    padding: 12px 22px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    margin: 15px 0 0 15px;
    font-size: 16px;
`;

documentCard.appendChild(uploadBtn);

// Select PDF
documentInput.addEventListener("change", () => {
    const file = documentInput.files[0];

    if (!file) return;

    if (
        file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        alert("Please select a valid PDF file.");
        documentInput.value = "";
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10 MB.");
        documentInput.value = "";
        return;
    }

    documentTitle.textContent = file.name;
    documentSize.textContent =
        "Size: " + (file.size / (1024 * 1024)).toFixed(2) + " MB";
    documentType.textContent = "Type: " + file.type;
documentCard.hidden = false;
documentCard.style.display = "flex";
uploadBtn.style.display = "inline-block";
});

// Upload PDF to backend
uploadBtn.addEventListener("click", async () => {
    const file = documentInput.files[0];

    if (!file) {
        alert("Please select a PDF first.");
        return;
    }

    const formData = new FormData();
    formData.append("document", file);

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading...";

    try {
        const response = await fetch(
            "http://localhost:5000/api/documents/upload",
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);
        uploadBtn.textContent = "Uploaded Successfully!";
    } catch (error) {
        alert("Upload failed: " + error.message);
        uploadBtn.textContent = "Upload to Server";
    } finally {
        uploadBtn.disabled = false;
    }
});

// Remove selected PDF
removeBtn.addEventListener("click", () => {
    documentInput.value = "";
    documentCard.style.display = "none";
    uploadBtn.style.display = "none";
});
