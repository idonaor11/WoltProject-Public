const mongoose = require('mongoose');

async function connectDB() {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error('Missing MONGO_URI environment variable.');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully.');
}

module.exports = connectDB;
