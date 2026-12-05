const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');

const router = express.Router();

// Register a user
router.post('/register', async (req, res, next) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        if (![firstName, lastName, email, password].every(
            value => typeof value === 'string' && value.trim()
        )) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: 'Use at least 8 characters and at most 72 bytes'
            });
        }

        const db = await connectToDatabase();
        const users = db.collection('users');

        await users.createIndex({ email: 1 }, { unique: true });

        const hashedPassword = await bcrypt.hash(password, 12);

        await users.insertOne({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            name: `${firstName.trim()} ${lastName.trim()}`,
            email: normalizedEmail,
            password: hashedPassword,
            createdAt: new Date()
        });

        res.status(201).json({
            message: 'Registration successful'
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }
        next(error);
    }
});

// Login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' ||
            typeof password !== 'string' ||
            Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: 'Invalid login details'
            });
        }

        const db = await connectToDatabase();

        const user = await db.collection('users').findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: '1h', algorithm: 'HS256' }
        );

        res.json({
            token,
            name: user.name,
            email: user.email
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
