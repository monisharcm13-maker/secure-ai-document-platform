
const fileName = "report.pdf";
const fileSize = 15;

// Check whether the file is a PDF
const isPDF = fileName.endsWith(".pdf");

// Check whether the file size is valid
const isSizeValid = fileSize <= 15;

// Validate the document
if (isPDF && isSizeValid) {
    console.log("Document uploaded successfully!");
} else if (!isPDF) {
    console.log("Only PDF files are allowed.");
} else {
    console.log("File size must be 10 MB or less.");
}
