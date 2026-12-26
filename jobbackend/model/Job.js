import { compare } from 'bcryptjs';

const mongoose = require('mongoose');
const jobSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },
    companyname: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    jobType: {
        type: String,
        enum: ['full-time', 'internship'],
        default: 'full-time'
    },
    workplace: {
        type: String,
        enum: ['on-site', 'remote', 'hybrid'],
        default: 'on-site'
    },
    salaryMin: Number,
    salaryMax: Number,
    description: {
        type: String,
        required: true
    },
    requirements: [String],
    skills: [String],
    status: {
        type: String,
        enum: ['open', 'closed'],
        default: 'open'
    },
    recuriter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

jobSchema.index(
    { title: 'text', skills: 'text', companyname: 'text' },
    { weights: { title: 10, skills: 5, companyname: 3 }, name: 'job_search_text' }
);
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ status: 1, jobType: 1, workplace: 1, createdAt: -1 });
jobSchema.index({ recuriter: 1, createdAt: -1 });
jobSchema.index({ status: 1, location: 1 });

module.exports = mongoose.model('Job', jobSchema);