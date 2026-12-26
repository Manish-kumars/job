const Job = require('../model/Job');
const { redisClient } = require('../config/redis');

const JOBS_TTL = 300; 

const clearjoblistcache = async () => {
    for await (const keys of redisClient.scanIterator({ MATCH: 'jobs:list:*' })) {
        if (keys.length) {
            await redisClient.del(keys);
        }
    }
};


const createJob = async (req, res) => {
    try {
        const {
            title,
            companyName,
            location,
            jobType,
            workplace,
            salaryMin,
            salaryMax,
            description,
            requirements,
            skills
        } = req.body;

        const job = await Job.create({
            title,
            companyName: req.user.companyName || companyName,
            location,
            jobType,
            workplace,
            salaryMin,
            salaryMax,
            description,
            requirements,
            skills,
            recruiter: req.user._id
        });

        await clearjoblistcache();

        res.status(201).json({
            message: 'Job posted successfully',
            job
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const getAllJobs = async (req, res) => {
    try {
        const { q = '', location = '', type = '', workplace = '', page = 1 } = req.query;
        const cacheKey = `jobs:list:q=${q}:loc=${location}:type=${type}:wp=${workplace}:page=${page}`;

        const cached = await redisClient.get(cacheKey);
        if (cached) {
            res.set('X-Cache', 'HIT');
            return res.status(200).json(JSON.parse(cached));
        }

        const filter = { status: 'open' };

        if (q) {
            filter.$text = { $search: q };
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: 'i'
            };
        }

        if (type) {
            filter.jobType = type;
        }

        if (workplace) {
            filter.workplace = workplace;
        }

        const limit = 10;

        const jobs = await Job.find(filter)
            .populate('recruiter', 'name companyName')
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * limit)
            .limit(limit);

        const total = await Job.countDocuments(filter);

        const responseData = {
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            jobs
        };

        await redisClient.set(cacheKey, JSON.stringify(responseData), { EX: JOBS_TTL });

        res.set('X-Cache', 'MISS');
        res.status(200).json(responseData);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const getJobById = async (req, res) => {
    try {
        const cachekey = `jobs:detail:${req.params.id}`;
        const cached = await redisClient.get(cachekey);

        if (cached) {
            res.set('X-Cache', 'HIT');
            return res.status(200).json(JSON.parse(cached));
        }

        const job = await Job.findById(req.params.id)
            .populate('recruiter', 'name companyName companyWebsite');

        if (!job) {
            return res.status(404).json({
                message: 'Job not found'
            });
        }

        const responseData = { job };
        await redisClient.set(cachekey, JSON.stringify(responseData), { EX: JOBS_TTL });

        res.set('X-Cache', 'MISS');
        res.status(200).json(responseData);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: 'Job not found'
            });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You cannot update another recruiter job'
            });
        }

        const allowedFields = [
            'title',
            'companyName',
            'location',
            'jobType',
            'workplace',
            'salaryMin',
            'salaryMax',
            'description',
            'requirements',
            'skills',
            'status'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                job[field] = req.body[field];
            }
        });

        await job.save();
        await Promise.all([
            redisClient.del(`jobs:detail:${req.params.id}`),
            clearjoblistcache()
        ]);

        res.status(200).json({
            message: 'Job updated successfully',
            job
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: 'Job not found'
            });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You cannot delete another recruiter job'
            });
        }

        await job.deleteOne();
        await Promise.all([
            redisClient.del(`jobs:detail:${req.params.id}`),
            clearjoblistcache()
        ]);

        res.status(200).json({
            message: 'Job deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            recruiter: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({ jobs });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob,
    getMyJobs
};