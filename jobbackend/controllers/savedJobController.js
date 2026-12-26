const SavedJob = require('../models/SavedJob');

const Job = require('../models/Job');


// SAVE JOB
const saveJob = async (req, res) => {

    try {

        const job = await Job.findById(req.params.jobId);

        if (!job) {

            return res.status(404).json({
                message: 'Job not found'
            });

        }

        await SavedJob.create({

            user: req.user._id,

            job: req.params.jobId

        });

        res.status(201).json({
            message: 'Job saved successfully'
        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                message: 'Job already saved'
            });

        }

        res.status(500).json({
            message: error.message
        });

    }

};


// GET SAVED JOBS
const getSavedJobs = async (req, res) => {

    try {

        const savedJobs = await SavedJob.find({

            user: req.user._id

        }).populate('job');

        res.status(200).json({
            savedJobs
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// REMOVE SAVED JOB
const removeSavedJob = async (req, res) => {

    try {

        const result = await SavedJob.findOneAndDelete({

            user: req.user._id,

            job: req.params.jobId

        });

        if (!result) {

            return res.status(404).json({
                message: 'Saved job not found'
            });

        }

        res.status(200).json({
            message: 'Saved job removed'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


module.exports = {
    saveJob,
    getSavedJobs,
    removeSavedJob
};