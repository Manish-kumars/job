const User = require('../model/User');
const cloudinary = require('../config/cloudinary');
const cloudinarytoupload = require('../utils/cloudupload');
const updateprofile = async (req, res) => {
    try {
        const allowedFields = [
            'name',
            'phone',
            'location',
            'headline',
            'skills',
            'experience',
            'companyName',
            'companyWebsite',
            'companyDescription'
        ];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                req.user[field] = req.body[field]
            }
        }

        );
        await req.user.save();
        res.status(200).json({
            message: 'updated succesfully'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const uploadprofilepic = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'profile photo to daal do '
            });
        }


        const result = await cloudinarytoupload(req.file.buffer, 'job-portal/profile-photos', 'image');
        if (req.user.profilePhoto?.publicId) {
            await cloudinary.uploader.destroy(
                req.user.profilePhoto.publicId,
                { resource_type: 'image' }
            );
        };

        req.user.profilePhoto = {
            url: result.secure_url,
            publicId: result.public_id
        }

        await req.user.save();
        res.status(200).json({
            message: 'profile photo uploaded',
            profilePhoto: req.user.profilePhoto
        });


    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};
const uploadResume = async (req, res) => {

    try {

        if (!req.file) {

            return res.status(400).json({
                message: 'Please select resume'
            });

        }

        const result = await cloudinarytoupload(

            req.file.buffer,

            'job-portal/resumes',

            'raw'

        );

        // Delete previous resume
        if (req.user.resume?.publicId) {

            await cloudinary.uploader.destroy(
                req.user.resume.publicId,
                { resource_type: 'raw' }
            );

        }

        req.user.resume = {

            url: result.secure_url,

            publicId: result.public_id

        };

        await req.user.save();

        res.status(200).json({

            message: 'Resume uploaded successfully',

            resume: req.user.resume

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


module.exports = {
    updateProfile: updateprofile,
    uploadProfilePhoto: uploadprofilepic,
    uploadResume
};