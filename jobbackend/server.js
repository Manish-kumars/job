require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const { apiLimiter } = require('./middleware/ratelimitMiddleware');

const app = express();

app.set('trust proxy', 1);


app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true 
}));

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Job Portal Backend Running');
});


app.use('/api', apiLimiter);


app.use('/api/auth', require('./routes/authroutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/saved-jobs', require('./routes/savedJobRoutes'));
app.use('/api/admin', require('./routes/adminroutes'));


app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error'
    });
});


const PORT = process.env.PORT || 5000;

Promise.all([connectDB(), connectRedis()])
    .then(() => {
        require('./workers/emailWorker');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Startup failed:', error.message);
        process.exit(1);
    });