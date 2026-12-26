const IORedis = require('ioredis');

const bullmqConnection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null // Required by BullMQ
});

bullmqConnection.on('error', (err) => {
    console.error('BullMQ Redis Error:', err.message);
});

module.exports = bullmqConnection;