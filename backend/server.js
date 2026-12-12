
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Document = require("./models/Document");
const path = require("path");
const connectDB = require("./db");
const s3 = require("./s3");
const {
    HeadBucketCommand,
    PutObjectCommand,
    DeleteObjectCommand
} = require("@aws-sdk/client-s3");

const crypto = require("crypto");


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


app.post(
    "/api/documents/upload",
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

            // Upload the actual PDF to AWS S3
            await s3.send(new PutObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET,
                Key: s3Key,
                Body: req.file.buffer,
                ContentType: req.file.mimetype,
                ServerSideEncryption: "AES256"
            }));

            // Save PDF details and S3 key in MongoDB
            const newDocument = await Document.create({
                fileName: req.file.originalname,
                fileSize: req.file.size,
                fileType: req.file.mimetype,
                s3Key: s3Key
            });

            res.status(201).json({
                message: "PDF uploaded to AWS S3 and details saved successfully!",
                document: newDocument
            });

        } catch (error) {
            console.error("Document upload error:", error);

            // Delete S3 file if MongoDB saving fails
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


app.get("/api/test-s3", async (req, res) => {
    try {
        const data = await s3.send(new ListBucketsCommand({}));

        res.json({
            message: "AWS S3 connected successfully!",
            buckets: data.Buckets.map(bucket => bucket.Name)
        });

    } catch (error) {
        console.error("S3 connection error:", error.message);
        res.status(500).json({
            message: "S3 connection failed",
            error: error.message
        });
    }
});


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