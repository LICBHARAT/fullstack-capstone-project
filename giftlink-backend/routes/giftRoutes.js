const express = require('express');
const router = express.Router();
const { ObjectId } = require('mongodb');
const connectToDatabase = require('../models/db');

// Get all gifts
router.get('/', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection("gifts");
        const gifts = await collection.find({}).toArray();

        res.json(gifts);
    } catch (e) {
        console.error('Error fetching gifts:', e.message);
        res.status(500).send('Error fetching gifts');
    }
});

// Get a particular gift
router.get('/:id', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection("gifts");

        const id = req.params.id;
        const filters = [{ id: id }, { _id: id }];

        if (/^\d+$/.test(id) && Number.isSafeInteger(Number(id))) {
            filters.push({ id: Number(id) });
        }

        if (/^[a-fA-F0-9]{24}$/.test(id)) {
            filters.push({ _id: new ObjectId(id) });
        }

        const gift = await collection.findOne({
            $or: filters
        });

        if (!gift) {
            return res.status(404).send('Gift not found');
        }

        res.json(gift);
    } catch (e) {
        console.error('Error fetching gift:', e.message);
        res.status(500).send('Error fetching gift');
    }
});

// Add a new gift
router.post('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection("gifts");
        const gift = await collection.insertOne(req.body);

        res.status(201).json({
            ...req.body,
            _id: gift.insertedId
        });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
