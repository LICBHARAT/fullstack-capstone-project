const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');

// Search for gifts
router.get('/', async (req, res, next) => {
    try {
        // Connect to MongoDB
        const db = await connectToDatabase();
        const collection = db.collection("gifts");

        // Initialize query
        let query = {};

        // Filter by gift name
        if (typeof req.query.name === "string" &&
            req.query.name.trim() !== "") {
            const name = req.query.name.trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            query.name = {
                $regex: name,
                $options: "i"
            };
        }

        // Filter by category
        if (typeof req.query.category === "string" &&
            req.query.category) {
            query.category = req.query.category;
        }

        // Filter by condition
        if (typeof req.query.condition === "string" &&
            req.query.condition) {
            query.condition = req.query.condition;
        }

        // Filter by maximum age
        if (req.query.age_years !== undefined) {
            const age = Number(req.query.age_years);

            if (!Number.isFinite(age) || age < 0) {
                return res.status(400).json({
                    message: "Invalid age"
                });
            }

            query.age_years = { $lte: age };
        }

        // Fetch filtered gifts
        const gifts = await collection.find(query).toArray();

        // Return results as JSON
        res.json(gifts);

    } catch (e) {
        next(e);
    }
});

module.exports = router;
