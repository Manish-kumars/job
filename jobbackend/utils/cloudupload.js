const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const cloudinarytoupload = (buffer, folder, resourceType) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: resourceType
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                } resolve(result);
            }
        );
        streamifier.createReadStream(buffer).pipe(stream);
    });
};
module.exports=cloudinarytoupload;