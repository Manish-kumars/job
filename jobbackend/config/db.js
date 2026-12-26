const mongoose=require('mongoose');
const connectDb=async()=>{
    try {
         if (!process.env.MONGO_URI) {
             throw new Error('MONGO_URI environment variable is missing');
         }
         await mongoose.connect(process.env.MONGO_URI);
         console.log('mongo db connected');
    } catch (error) {
        console.error('database not connected:', error.name, '-', error.message.replace(/\/\/[^@]+@/, '//***@'));
        throw error;
    }
   
}
module.exports=connectDb;