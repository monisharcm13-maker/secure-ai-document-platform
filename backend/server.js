
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const connectDB = require("./db");


const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect frontend folder
app.use(express.static(path.join(__dirname, "../frontend")));

// Temporary file storage in memory
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        const isPDF =
            file.mimetype === "application/pdf" &&
            file.originalname.toLowerCase().endsWith(".pdf");

        if (isPDF) {
            callback(null, true);
        } else {
            callback(new Error("Only PDF files are allowed."));
        }
    }
});

// Test API
app.get("/api", (req, res) => {
    res.json({
        message: "Secure AI Document Platform API is running!"
    });
});

// PDF upload API
app.post(
    "/api/documents/upload",
    upload.single("document"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF document."
            });
        }

        res.status(200).json({
            message: "PDF received successfully by the backend!",
            document: {
                name: req.file.originalname,
                size: req.file.size,
                type: req.file.mimetype
            }
        });
    }
);

// Error handling
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "File size must be less than 10 MB."
        });
    }

    res.status(400).json({
        message: error.message || "Something went wrong."
    });
});

connectDB();

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});