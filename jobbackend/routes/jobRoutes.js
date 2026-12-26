const express = require('express');

const router = express.Router();

const protect = require('../middleware/authMiddleware');

const allowRoles = require('../middleware/roleMiddleware');

const {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob,
    getMyJobs
} = require('../controllers/jobController');


// Public routes
router.get('/', getAllJobs);

router.get('/:id', getJobById);


// Recruiter routes
router.get(
    '/recruiter/mine',
    protect,
    allowRoles('recruiter'),
    getMyJobs
);

router.post(
    '/',
    protect,
    allowRoles('recruiter'),
    createJob
);

router.patch(
    '/:id',
    protect,
    allowRoles('recruiter'),
    updateJob
);

router.delete(
    '/:id',
    protect,
    allowRoles('recruiter'),
    deleteJob
);

module.exports = router;