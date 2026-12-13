
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Document = require("./models/Document");

const migrateDocuments = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected!");

        const user = await User.findOne({
            email: "testuser@gmail.com"
        });

        if (!user) {
            throw new Error("Test user account not found.");
        }

        const result = await Document.updateMany(
            {
                $or: [
                    { userId: { $exists: false } },
                    { userId: null }
                ]
            },
            {
                $set: { userId: user._id }
            }
        );

        console.log("Migration completed!");
        console.log("Documents matched:", result.matchedCount);
        console.log("Documents updated:", result.modifiedCount);

    } catch (error) {
        console.error("Migration failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

migrateDocuments();
