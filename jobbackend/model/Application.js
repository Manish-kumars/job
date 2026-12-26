const mongoose = require('mongoose');
const applicationSchema = new mongoose.Schema({
    Job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    seeker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    resumeurl: String,
    coverletter: String,
    status: {
        type: String,
        enum: ['applied', 'rejected', 'reviewing', 'shortlisted', 'hired'],
        default: 'applied'
    }
}, { timestamps: true });
applicationSchema.index(
    { job: 1, seeker: 1 },
    { unique: true }
);
applicationSchema.index({ seeker: 1, createdAt: -1 });
applicationSchema.index({ Job: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);