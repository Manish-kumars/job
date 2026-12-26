const express = require('express');

const router = express.Router();

const protect = require('../middleware/authMiddleware');

const allowRoles = require('../middleware/roleMiddleware');

const {
    applyJob,
    getMyApplications,
    getApplicants,
    updateApplicationStatus
} = require('../controllers/applicationController');


// Seeker
router.get(
    '/mine',
    protect,
    allowRoles('seeker'),
    getMyApplications
);

router.post(
    '/:jobId',
    protect,
    allowRoles('seeker'),
    applyJob
);


// Recruiter
router.get(
    '/job/:jobId',
    protect,
    allowRoles('recruiter'),
    getApplicants
);

router.patch(
    '/:id/status',
    protect,
    allowRoles('recruiter'),
    updateApplicationStatus
);

module.exports = router;