const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({

    storage: storage,
    limits: {
        filesize: 5 * 1024 * 1024,
    },
    filefilter:(req,file,cb)=>{
        const imageTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        const resumeTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];


        const isProfilephoto= req.path==='/profile-photo';
        const allowedtypes= isProfilephoto?imageTypes:resumeTypes;
        if(allowedtypes.includes(file.mimetype)){
            cb((null,true));
        }else{
            cb(new Error('Invalid file type'));
        }

    }





})
module.exports=upload;