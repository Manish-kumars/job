const {Worker}=require('bullmq');
const connection = require('../config/bullmqConnnection');
const sendemail=require('../utils/sendemail');

const emailWorker = new Worker(
    'email-queue',async(job)=>{
        const{to,subject,html}=job.data;
        await sendemail({to,subject,html});
    },{connection,
        concurrency:5
    }
);
emailWorker.on('completed', (job) => {
    console.log(`Email job ${job.id} sent to ${job.data.to}`);
});

emailWorker.on('failed', (job, err) => {
    console.error(`Email job ${job?.id} failed:`, err.message);
});

module.exports = emailWorker;