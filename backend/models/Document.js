
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    fileName: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },

    fileType: {
        type: String,
        default: "application/pdf"
    },

    s3Key: {
        type: String,
        required: true
    },

    extractedText: {
        type: String,
        default: ""
    },

    summary: {
    type: String,
    default: ""
},

    uploadDate: {
        type: Date,
        default: Date.now
    }
});

const Document = mongoose.model("Document", documentSchema);

module.exports = Document;
