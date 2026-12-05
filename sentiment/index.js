require('dotenv').config();

const express = require('express');
const logger = require('./logger');
const expressPino = require('express-pino-logger')({ logger });

// Task 1: Import Natural library
const natural = require('natural');

// Task 2: Initialize Express server
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '32kb' }));
app.use(expressPino);

// Initialize sentiment analyzer
const Analyzer = natural.SentimentAnalyzer;
const stemmer = natural.PorterStemmer;
const analyzer = new Analyzer("English", stemmer, "afinn");

// Task 3: Create POST sentiment route
app.post('/sentiment', async (req, res) => {

    // Task 4: Extract sentence parameter
    const { sentence } = req.body || {};

    if (typeof sentence !== 'string' || !sentence.trim()) {
        logger.error('No valid sentence provided');

        return res.status(400).json({
            error: 'No sentence provided'
        });
    }

    try {
        const analysisResult = analyzer.getSentiment(
            sentence.trim().toLowerCase().split(/\s+/)
        );

        let sentiment = "neutral";

        // Task 5: Classify sentiment
        if (analysisResult > 0) {
            sentiment = "positive";
        } else if (analysisResult < 0) {
            sentiment = "negative";
        }

        logger.info(`Sentiment analysis result: ${analysisResult}`);

        // Task 6: Return successful response
        return res.status(200).json({
            sentimentScore: analysisResult,
            sentiment: sentiment
        });

    } catch (error) {

        logger.error('Error performing sentiment analysis');

        // Task 7: Handle errors
        return res.status(500).json({
            message: 'Error performing sentiment analysis'
        });
    }
});

app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
});
