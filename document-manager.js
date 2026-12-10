
const documents = [
    { name: "resume.pdf", size: 2 },
    { name: "report.pdf", size: 5 },
    { name: "invoice.pdf", size: 3 },
    { name: "notes.pdf", size: 4 }
];

// Function to display documents
function displayDocuments() {
    console.log("Uploaded Documents:");

    for (let i = 0; i < documents.length; i++) {
        console.log(
            i + 1,
            documents[i].name,
            "-",
            documents[i].size,
            "MB"
        );
    }
}

// Function to calculate total size
function calculateTotalSize() {
    let total = 0;

    for (let i = 0; i < documents.length; i++) {
        total = total + documents[i].size;
    }

    return total;
}

// Execute functions
displayDocuments();

const totalSize = calculateTotalSize();

console.log("Total Storage:", totalSize, "MB");

