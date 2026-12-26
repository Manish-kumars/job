const { Queue } = require('bullmq');
const connection = require('../config/bullmqConnnection');

const emailQueue = new Queue('email-queue', {
    connection,
    defaultJobOptions: {
        attempts: 3, // Retry up to 3 times if SMTP fails
        backoff: {
            type: 'exponential',
            delay: 2000 // Wait 2s, then 4s, then 8s
        },
        removeOnComplete: true, // Keep Redis memory clean
        removeOnFail: false     // Keep failed jobs so you can inspect them
    }
});

module.exports = emailQueue;