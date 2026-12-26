const mongoose = require('mongoose');
const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    seeker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    resumeUrl: String,
    coverLetter: String,
    status: {
        type: String,
        enum: ['Applied', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'],
        default: 'Applied'
    }
}, { timestamps: true });
applicationSchema.index(
    { job: 1, seeker: 1 },
    { unique: true }
);
applicationSchema.index({ seeker: 1, createdAt: -1 });
applicationSchema.index({ job: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);