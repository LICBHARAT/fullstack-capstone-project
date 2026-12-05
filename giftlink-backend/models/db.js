require('dotenv').config();
const MongoClient = require('mongodb').MongoClient;

let dbInstance = null;
const dbName = "giftdb";

async function connectToDatabase() {
    if (dbInstance) {
        return dbInstance;
    }

    const url = process.env.MONGO_URL;

    if (!url) {
        throw new Error("MONGO_URL is not configured");
    }

    const client = new MongoClient(url);

    await client.connect();

    dbInstance = client.db(dbName);

    return dbInstance;
}

module.exports = connectToDatabase;
