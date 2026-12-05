const pino = require('pino');

const options = {
    redact: {
        paths: ['req.headers', 'res.headers'],
        remove: true
    }
};

if (process.env.NODE_ENV !== 'production') {
    options.level = 'debug';
    options.transport = {
        target: 'pino-pretty'
    };
}

const logger = pino(options);

module.exports = logger;
