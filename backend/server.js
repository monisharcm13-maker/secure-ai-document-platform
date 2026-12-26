require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const cors = require("cors");
const multer = require("multer");
const mongoose = require("mongoose");
const { PDFParse } = require("pdf-parse");
const Document = require("./models/Document");
const path = require("path");
const connectDB = require("./db");
const s3 = require("./s3");
const ai = require("./gemini");

const {
    HeadBucketCommand,
    PutObjectCommand,
    DeleteObjectCommand,
    GetObjectCommand
} = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;

// API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many requests. Please try again later."
    }
});

// Middleware
// Security middleware
app.use(helmet());

// CORS configuration
// CORS configuration
const allowedOrigins = [
    "http://127.0.0.1:5500",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON requests
app.use(express.json());

// Apply rate limiting to API routes
app.use("/api", apiLimiter);

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", (req, res, next) => {
    next();
}, chatRoutes);

// Serve frontend files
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

// Get all uploaded documents
app.get("/api/documents", authMiddleware, async (req, res) => {
    try {
        const documents = await Document.find({
    userId: req.userId
}).sort({ uploadDate: -1 });

        res.status(200).json({
            message: "Documents retrieved successfully!",
            documents: documents
        });

    } catch (error) {
        console.error("Fetch documents error:", error);

        res.status(500).json({
            message: "Failed to retrieve documents."
        });
    }
});

// Delete document from AWS S3 and MongoDapp.
app.delete("/api/documents/:id", authMiddleware, async (req, res) => {
    try {
        // Validate MongoDB document ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID."
            });
        }

        // Find document in MongoDB
        const document = await Document.findOne({
    _id: req.params.id,
    userId: req.userId
});

        if (!document) {
            return res.status(404).json({
                message: "Document not found."
            });
        }

        // Delete PDF from AWS S3
        if (document.s3Key) {
            await s3.send(new DeleteObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET,
                Key: document.s3Key
            }));
        }

        // Delete document details from MongoDB
        await document.deleteOne();

        res.status(200).json({
            message: "Document deleted successfully!"
        });

    } catch (error) {
        console.error("Document deletion error:", error);

        res.status(500).json({
            message: "Failed to delete document."
        });
    }
});

// Generate secure temporary download URL

// Download PDF directly from AWS S3
app.get("/api/documents/:id/download", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID."
            });
        }

        const document = await Document.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found."
            });
        }

        if (!document.s3Key) {
            return res.status(404).json({
                message: "Document file is not available in AWS S3."
            });
        }

        const command = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET,
            Key: document.s3Key
        });

        const s3Response = await s3.send(command);

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${document.fileName.replace(/["\\]/g, "_")}"`
        );

        if (s3Response.ContentLength !== undefined) {
            res.setHeader("Content-Length", s3Response.ContentLength);
        }

        s3Response.Body.pipe(res);

    } catch (error) {
        console.error("Document download error:", error);

        if (!res.headersSent) {
            res.status(500).json({
                message: "Failed to download document."
            });
        }
    }
});


// Test AWS S3 connection
app.get("/api/test-s3", async (req, res) => {
    try {
        await s3.send(new HeadBucketCommand({
            Bucket: process.env.AWS_S3_BUCKET
        }));

        res.json({
            message: "AWS S3 connected successfully!",
            bucket: process.env.AWS_S3_BUCKET
        });

    } catch (error) {
        console.error("S3 connection error:", error);

        res.status(500).json({
            message: "S3 connection failed",
            errorName: error.name,
            errorMessage: error.message,
            statusCode: error.$metadata?.httpStatusCode,
            requestId: error.$metadata?.requestId
        });
    }
});


// Test Gemini API
app.get("/api/ai/test", async (req, res) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Explain artificial intelligence in two simple sentences."
        });

        res.json({
            message: "Gemini API connected successfully!",
            result: response.text
        });

    } catch (error) {
        console.error("Gemini API error:", error);

        res.status(500).json({
            message: "Gemini API test failed.",
            error: error.message
        });
    }
});


// Generate AI document summary
app.post("/api/documents/:id/summarize", authMiddleware, async (req, res) => {
    try {
        // Validate MongoDB document ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID."
            });
        }

        // Find document belonging to logged-in user
        const document = await Document.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found."
            });
        }

        // Check whether PDF text is available
        if (!document.extractedText || !document.extractedText.trim()) {
            return res.status(400).json({
                message: "No extracted text available for summarization."
            });
        }

        // Ask Gemini to summarize the document
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Summarize the following document in simple English.
Include the main topic, important points, and conclusion.

Document:
${document.extractedText}`
        });

        const summary = response.text;

        if (!summary) {
            return res.status(502).json({
                message: "Gemini did not return a summary."
            });
        }

        // Save summary in MongoDB
        document.summary = summary;
        await document.save();

        res.status(200).json({
            message: "Document summarized successfully!",
            summary: summary
        });

    } catch (error) {
        console.error("Document summarization error:", error);

        res.status(500).json({
            message: "Failed to generate document summary."
        });
    }
});

// PDF upload API
app.post(
    "/api/documents/upload",
    authMiddleware,
    upload.single("document"),
    async (req, res) => {
        let s3Key;

        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select a PDF document."
                });
            }

            // Generate a unique S3 file key
            const safeFileName = path
                .basename(req.file.originalname)
                .replace(/[^a-zA-Z0-9._-]/g, "_");

            s3Key = `documents/${crypto.randomUUID()}-${safeFileName}`;

            // Upload PDF to AWS S3
            await s3.send(new PutObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET,
                Key: s3Key,
                Body: req.file.buffer,
                ContentType: req.file.mimetype,
                ServerSideEncryption: "AES256"
            }));

            // Save document details in MongoDB
           
// Extract text from uploaded PDF
const parser = new PDFParse({
    data: req.file.buffer
});

let extractedText = "";

try {
    const result = await parser.getText();
    extractedText = result.text;

    console.log("PDF text extracted successfully!");
    console.log("Extracted text length:", extractedText.length);

} finally {
    await parser.destroy();
}

// Save document details and extracted text in MongoDB
const newDocument = await Document.create({
    userId: req.userId,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    fileType: req.file.mimetype,
    s3Key: s3Key,
    extractedText: extractedText
});

res.status(201).json({
    message: "PDF uploaded and text extracted successfully!",
    document: newDocument
});

} catch (error) {
    console.error("Document upload error:", error);

    if (s3Key) {
        try {
            await s3.send(new DeleteObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET,
                Key: s3Key
            }));
        } catch (deleteError) {
            console.error("S3 cleanup failed:", deleteError);
        }
    }

    res.status(500).json({
        message: "PDF upload failed. Please try again."
    });
}
}
);


// Error handling middleware (keep this last)
app.use((error, req, res, next) => {
    if (
        error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE"
    ) {
        return res.status(400).json({
            message: "File size must be less than 10 MB."
        });
    }

    res.status(400).json({
        message: error.message || "Something went wrong."
    });
});

// Connect MongoDB
connectDB();

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});