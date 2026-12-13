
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
        await loadDocuments();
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


// Store all uploaded documents
let allDocuments = [];

// Display documents on dashboard

function displayDocuments(documents) {

    const documentsList = document.getElementById("documentsList");

    documentsList.innerHTML = "";

    if (documents.length === 0) {
        documentsList.textContent = "No matching documents found.";
        return;
    }

    documents.forEach((doc) => {

        const card = document.createElement("div");
        card.className = "uploaded-document-card";

        const name = document.createElement("h3");
        name.textContent = doc.fileName;

        const size = document.createElement("p");
        size.textContent =
            "Size: " + (doc.fileSize / (1024 * 1024)).toFixed(2) + " MB";

        const type = document.createElement("p");
        type.textContent = "Type: " + doc.fileType;

        const date = document.createElement("p");
        date.textContent =
            "Uploaded: " + new Date(doc.uploadDate).toLocaleString();

            // Create Download button
const downloadBtn = document.createElement("button");
downloadBtn.textContent = "Download";
downloadBtn.className = "download-document-btn";

downloadBtn.addEventListener("click", async () => {
    downloadBtn.disabled = true;
    downloadBtn.textContent = "Preparing...";

    try {
        const response = await fetch(
            `http://localhost:5000/api/documents/${doc._id}/download`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        // Open the temporary AWS S3 download URL
        window.location.href = result.downloadUrl;

    } catch (error) {
        alert("Download failed: " + error.message);
    } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = "Download";
    }
});

        // Create Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-document-btn";

        deleteBtn.addEventListener("click", async () => {

            const confirmDelete = confirm(
                "Are you sure you want to delete " + doc.fileName + "?"
            );

            if (!confirmDelete) return;

            deleteBtn.disabled = true;
            deleteBtn.textContent = "Deleting...";

            try {
                const response = await fetch(
                    `http://localhost:5000/api/documents/${doc._id}`,
                    {
                        method: "DELETE"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                alert(result.message);

                await loadDocuments();

            } catch (error) {
                alert("Deletion failed: " + error.message);
                deleteBtn.disabled = false;
                deleteBtn.textContent = "Delete";
            }
        });

        card.append(name, size, type, date, downloadBtn, deleteBtn);
        documentsList.appendChild(card);
    });
}

// Fetch documents from backend
async function loadDocuments() {

    const documentsList = document.getElementById("documentsList");

    documentsList.textContent = "Loading your documents...";

    try {
        const response = await fetch(
            "http://localhost:5000/api/documents"
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        allDocuments = result.documents;

        displayDocuments(allDocuments);

    } catch (error) {

        console.error("Dashboard error:", error);

        documentsList.textContent =
            "Unable to load documents. Please try again.";
    }
}

// Search documents by filename
const documentSearch = document.getElementById("documentSearch");

documentSearch.addEventListener("input", () => {

    const searchText = documentSearch.value.toLowerCase().trim();

    const filteredDocuments = allDocuments.filter((doc) =>
        doc.fileName.toLowerCase().includes(searchText)
    );

    displayDocuments(filteredDocuments);
});

// Load documents when webpage opens
loadDocuments();

          