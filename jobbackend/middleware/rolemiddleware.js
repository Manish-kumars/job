const allowroles=(...roles)=>{
    return(req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(400).json({
                message:'you are not  authorized'
            });
        }
        next();
    };
};
module.exports=allowroles;