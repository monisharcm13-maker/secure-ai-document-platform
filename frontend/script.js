
const API_URL = "https://secure-ai-document-platform.onrender.com/api";

// Authentication token
let authToken = sessionStorage.getItem("documindToken");

// Main elements
const loginBtn = document.getElementById("loginBtn");
const getStartedBtn = document.getElementById("getStartedBtn");
const documentInput = document.getElementById("documentInput");

const documentCard = document.getElementById("documentCard");
const documentTitle = document.getElementById("documentTitle");
const documentSize = document.getElementById("documentSize");
const documentType = document.getElementById("documentType");
const removeBtn = document.getElementById("removeBtn");

// Authentication elements
const authSection = document.getElementById("authSection");
const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const authMessage = document.getElementById("authMessage");

const loginNav = document.getElementById("loginNav");
const registerNav = document.getElementById("registerNav");
const logoutNav = document.getElementById("logoutNav");

const uploadSection = document.querySelector(".upload-section");
const dashboardSection = document.querySelector(".documents-dashboard");

// Store all uploaded documents
let allDocuments = [];

// Attach authentication token to API requests
function getAuthHeaders() {
    return {
        Authorization: `Bearer ${authToken}`
    };
}

// Show or hide protected sections
function updateAuthUI() {
    const loggedIn = Boolean(authToken);

    if (uploadSection) {
        uploadSection.style.display = loggedIn ? "block" : "none";
    }

    if (dashboardSection) {
        dashboardSection.style.display = loggedIn ? "block" : "none";
    }

    if (authSection) {
        authSection.style.display = loggedIn ? "none" : "block";
    }

    if (loginNav) {
        loginNav.style.display = loggedIn ? "none" : "inline";
    }

    if (registerNav) {
        registerNav.style.display = loggedIn ? "none" : "inline";
    }

    if (logoutNav) {
        logoutNav.style.display = loggedIn ? "inline" : "none";
    }

    if (!loggedIn) {
        allDocuments = [];

        const documentsList = document.getElementById("documentsList");

        if (documentsList) {
            documentsList.innerHTML = "";
        }
    }
}

// Switch between login and registration
function showLoginForm() {
    loginSection.style.display = "block";
    registerSection.style.display = "none";
    authMessage.textContent = "";
}

function showRegisterForm() {
    loginSection.style.display = "none";
    registerSection.style.display = "block";
    authMessage.textContent = "";
}

// Navigation links
if (loginNav) {
    loginNav.addEventListener("click", () => {
        showLoginForm();
    });
}

if (registerNav) {
    registerNav.addEventListener("click", () => {
        showRegisterForm();
    });
}

document.getElementById("showRegister").addEventListener("click", (event) => {
    event.preventDefault();
    showRegisterForm();
});

document.getElementById("showLogin").addEventListener("click", (event) => {
    event.preventDefault();
    showLoginForm();
});

// Existing hero Login button
if (loginBtn) {
    loginBtn.addEventListener("click", () => {
        showLoginForm();
        authSection.scrollIntoView({ behavior: "smooth" });
    });
}

// Existing Get Started button
if (getStartedBtn) {
    getStartedBtn.addEventListener("click", () => {
        if (!authToken) {
            showLoginForm();
            authSection.scrollIntoView({ behavior: "smooth" });
            return;
        }

        documentInput.click();
    });
}

// User registration
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        authMessage.textContent =
            "Registration successful! Please login.";

        authMessage.style.color = "green";

        registerForm.reset();

        showLoginForm();

        document.getElementById("loginEmail").value = email;

    } catch (error) {
        authMessage.textContent = error.message;
        authMessage.style.color = "red";
    }
});

// User login
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        authToken = result.token;

        sessionStorage.setItem("documindToken", authToken);

        loginForm.reset();

        authMessage.textContent = "Login successful!";
        authMessage.style.color = "green";

        updateAuthUI();

        await loadDocuments();

    } catch (error) {
        authMessage.textContent = error.message;
        authMessage.style.color = "red";
    }
});

// User logout
if (logoutNav) {
    logoutNav.addEventListener("click", (event) => {
        event.preventDefault();

        authToken = null;

        sessionStorage.removeItem("documindToken");

        updateAuthUI();

        showLoginForm();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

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
        const response = await fetch(`${API_URL}/documents/upload`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);

        uploadBtn.textContent = "Uploaded Successfully!";

        documentInput.value = "";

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

        // Download button
        const downloadBtn = document.createElement("button");

// AI Summarize button
const summarizeBtn = document.createElement("button");

summarizeBtn.textContent = doc.summary
    ? "Regenerate Summary"
    : "AI Summarize";

summarizeBtn.className = "summarize-document-btn";

summarizeBtn.addEventListener("click", async () => {
    summarizeBtn.disabled = true;
    summarizeBtn.textContent = "Generating Summary...";

    try {
        const response = await fetch(
            `${API_URL}/documents/${doc._id}/summarize`,
            {
                method: "POST",
                headers: getAuthHeaders()
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        // Update saved summary in frontend
        doc.summary = result.summary;

        summaryContainer.textContent = result.summary;
        summaryContainer.style.display = "block";

    } catch (error) {
        alert("Summarization failed: " + error.message);

    } finally {
        summarizeBtn.disabled = false;

        summarizeBtn.textContent = doc.summary
            ? "Regenerate Summary"
            : "AI Summarize";
    }
});



// Summary display area
const summaryContainer = document.createElement("div");

summaryContainer.className = "document-summary";

if (doc.summary) {
    summaryContainer.textContent = doc.summary;
    summaryContainer.style.display = "block";
} else {
    summaryContainer.style.display = "none";
}


        downloadBtn.textContent = "Download";
        downloadBtn.className = "download-document-btn";


downloadBtn.addEventListener("click", async () => {
    downloadBtn.disabled = true;
    downloadBtn.textContent = "Downloading...";

    try {
        const response = await fetch(
            `${API_URL}/documents/${doc._id}/download`,
            {
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || "Download failed.");
        }

        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = doc.fileName;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(url);

    } catch (error) {
        alert("Download failed: " + error.message);

    } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = "Download";
    }
});

       


// Chat with PDF interface
const chatSection = document.createElement("div");
chatSection.className = "pdf-chat-section";

const chatTitle = document.createElement("h3");
chatTitle.textContent = "Chat with this PDF";

const chatMessages = document.createElement("div");
chatMessages.className = "pdf-chat-messages";

const chatInput = document.createElement("input");
chatInput.type = "text";
chatInput.placeholder = "Ask a question about this PDF...";

const chatBtn = document.createElement("button");
chatBtn.textContent = "Send";
chatBtn.className = "pdf-chat-button";

chatBtn.addEventListener("click", async () => {
    const message = chatInput.value.trim();

    if (!message) {
        alert("Please enter a question.");
        return;
    }

    chatBtn.disabled = true;
    chatBtn.textContent = "Thinking...";

   try {
    const response = await fetch(
        `${API_URL}/chat/${doc._id}/chat`,
        {
            method: "POST",
            headers: {
                ...getAuthHeaders(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message);
    }

        const question = document.createElement("p");
        question.textContent = "You: " + message;

        const answer = document.createElement("p");
        answer.textContent = "AI: " + result.answer;

        chatMessages.appendChild(question);
        chatMessages.appendChild(answer);

        chatInput.value = "";

    } catch (error) {
        alert("Chat failed: " + error.message);

    } finally {
        chatBtn.disabled = false;
        chatBtn.textContent = "Send";
    }
});

        // Delete button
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
                    `${API_URL}/documents/${doc._id}`,
                    {
                        method: "DELETE",
                        headers: getAuthHeaders()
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

       card.append(
    name,
    size,
    type,
    date,
    downloadBtn,
    summarizeBtn,
    summaryContainer,
    deleteBtn
);

// Add Chat with PDF elements
chatSection.appendChild(chatTitle);
chatSection.appendChild(chatMessages);
chatSection.appendChild(chatInput);
chatSection.appendChild(chatBtn);

card.appendChild(chatSection);
        documentsList.appendChild(card);
    });
}

// Fetch documents from backend
async function loadDocuments() {
    const documentsList = document.getElementById("documentsList");

    if (!authToken) return;

    documentsList.textContent = "Loading your documents...";

    try {
        const response = await fetch(`${API_URL}/documents`, {
            headers: getAuthHeaders()
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        allDocuments = result.documents;

        displayDocuments(allDocuments);

    } catch (error) {
        console.error("Dashboard error:", error);

        documentsList.textContent =
            "Unable to load documents. Please login again if your session expired.";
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

// Initial page setup
updateAuthUI();

if (authToken) {
    loadDocuments();
}

