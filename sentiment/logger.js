const pino = require('pino');

const logger = pino({
    level: 'info',
    redact: {
        paths: ['req.headers', 'res.headers'],
        remove: true
    }
});

module.exports = logger;
