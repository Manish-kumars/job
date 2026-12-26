const Application = require('../models/Application');

const Job = require('../models/Job');


// APPLY FOR JOB
const applyJob = async (req, res) => {

    try {

        const { coverLetter } = req.body;

        const job = await Job.findById(req.params.jobId);

        if (!job || job.status !== 'open') {

            return res.status(404).json({
                message: 'Job not available'
            });

        }

        if (job.recruiter.toString() === req.user._id.toString()) {

            return res.status(400).json({
                message: 'You cannot apply to your own job'
            });

        }

        const application = await Application.create({

            job: job._id,

            seeker: req.user._id,

            resumeUrl: req.user.resume?.url,

            coverLetter

        });

        res.status(201).json({

            message: 'Application submitted successfully',

            application

        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                message: 'Already applied for this job'
            });

        }

        res.status(500).json({
            message: error.message
        });

    }

};


// GET MY APPLICATIONS
const getMyApplications = async (req, res) => {

    try {

        const applications = await Application.find({

            seeker: req.user._id

        })

        .populate('job')

        .sort({ createdAt: -1 });

        res.status(200).json({
            applications
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// RECRUITER VIEW APPLICANTS
const getApplicants = async (req, res) => {

    try {

        const job = await Job.findById(req.params.jobId);

        if (!job) {

            return res.status(404).json({
                message: 'Job not found'
            });

        }

        if (job.recruiter.toString() !== req.user._id.toString()) {

            return res.status(403).json({
                message: 'Not your job'
            });

        }

        const applications = await Application.find({

            job: job._id

        })

        .populate(
            'seeker',
            'name email phone skills experience profilePhoto resume location'
        )

        .sort({ createdAt: -1 });

        res.status(200).json({
            applications
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// UPDATE APPLICATION STATUS
const updateApplicationStatus = async (req, res) => {

    try {

        const { status } = req.body;

        const allowedStatuses = [
            'Reviewing',
            'Shortlisted',
            'Rejected',
            'Hired'
        ];

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                message: 'Invalid status'
            });

        }

        const application = await Application.findById(
            req.params.id
        ).populate('job');

        if (!application) {

            return res.status(404).json({
                message: 'Application not found'
            });

        }

        if (application.job.recruiter.toString() !== req.user._id.toString()) {

            return res.status(403).json({
                message: 'Not authorized'
            });

        }

        application.status = status;

        await application.save();

        res.status(200).json({

            message: 'Application status updated',

            application

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


module.exports = {
    applyJob,
    getMyApplications,
    getApplicants,
    updateApplicationStatus
};