const crypto=require('crypto');
const generateotp=()=>{
    return crypto.randomInt(100000,1000000).toString();
};
const hashotp=(otp)=>{
    return crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
}
module.exports={generateotp,hashotp};