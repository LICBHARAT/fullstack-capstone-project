const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');

const router = express.Router();
const logger = require('../logger');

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

        const existingEmail = await users.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT configuration missing');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await users.insertOne({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            name: `${firstName.trim()} ${lastName.trim()}`,
            email: normalizedEmail,
            password: hashedPassword,
            createdAt: new Date()
        });

        const userId = newUser.insertedId.toString();

        const authtoken = jwt.sign(
            { userId, user: { id: userId } },
            process.env.JWT_SECRET,
            { expiresIn: '1h', algorithm: 'HS256' }
        );

        logger.info('User registered successfully');

        res.status(201).json({
            message: 'Registration successful',
            authtoken,
            email: normalizedEmail,
            name: `${firstName.trim()} ${lastName.trim()}`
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
            authtoken: token,
            userName: user.firstName,
            userEmail: user.email,
            name: user.name,
            email: user.email
        });

    } catch (error) {
        next(error);
    }
});


// Update authenticated user profile
router.put('/update', body('name').isString().bail().trim().isLength({ min: 1, max: 100 }), async (req, res, next) => {
    const authorization = req.headers.authorization || '';

    if (!authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required'
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            authorization.substring(7),
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }

    const { ObjectId } = require('mongodb');

    if (!decoded.userId || !ObjectId.isValid(decoded.userId)) {
        return res.status(401).json({
            message: 'Invalid user identity'
        });
    }

    const email = req.get("Email");
    if (!email || !email.trim()) return res.status(400).json({ message: "Email header required" });

    const { name } = req.body || {};

    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({
            message: 'Enter a valid name'
        });
    }

    try {
        const db = await connectToDatabase();

        const user = await db.collection('users').findOneAndUpdate(
            { _id: new ObjectId(decoded.userId), email: email.trim().toLowerCase() },
            { $set: { name: name.trim(), updatedAt: new Date() } },
            {
                returnDocument: 'after',
                projection: { name: 1, email: 1, _id: 0 }
            }
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'Profile updated successfully',
            authtoken: jwt.sign({ userId: decoded.userId, user: { id: decoded.userId } }, process.env.JWT_SECRET, { expiresIn: '1h', algorithm: 'HS256' }),
            name: user.name,
            email: user.email
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
