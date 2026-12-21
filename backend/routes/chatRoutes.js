
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const Document = require("../models/Document");
const ai = require("../gemini");

// Chat with PDF API
router.post("/:id/chat", (req, res, next) => {
    next();
}, authMiddleware, async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a question."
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

        if (!document.extractedText) {
            return res.status(400).json({
                message: "No extracted text found. Please upload the PDF again."
            });
        }


        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Answer the user's question using only the PDF content below.
            If the answer is not in the PDF, clearly say so.

        PDF content:
        ${document.extractedText}

        User question:
        ${message}`
        });

        res.json({
            answer: response.text
        });

    } catch (error) {
        console.error("PDF chat error:", error);

        res.status(500).json({
            message: "Unable to answer your question right now."
        });
    }
});

module.exports = router;
