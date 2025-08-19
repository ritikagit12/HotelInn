require('dotenv').config(); // at top of the file

const express = require('express');
const mongoose = require('mongoose');
const signupRouter = require('./routes/signup');
const loginRouter = require('./routes/login');
const inventoryRouter =  require('./routes/inventory');
const bookingRoutes = require('./routes/booking');
const userRoutes = require('./routes/user');
const logoutRoute = require('./routes/logout');
const forgotPasswordRoute = require('./routes/forgotPassword');
const resetPasswordRoute = require('./routes/resetPassword');
const paymentRoute = require('./routes/payment');

const path = require('path');
const app = express();
const port = process.env.port || 3000;

const session = require('express-session');


app.use(session({
  secret: 'yourSecretKey123!', // Use strong random string
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: false, // true in production with HTTPS
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24  // 1 day
  }
}));

mongoose.connect('mongodb://localhost:27017/Hotel', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

app.use(express.json());

// Serve frontend static files from the sibling "public" folder
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/signup', signupRouter);
app.use('/api/login', loginRouter);
app.use('/api/inventory',inventoryRouter);
app.use('/api/booking', bookingRoutes);
app.use('/api/user', userRoutes);
app.use('/api/logout', logoutRoute);
app.use('/api/forgot-password', forgotPasswordRoute);
app.use('/api/reset-password', resetPasswordRoute);
app.use('/api/payment', paymentRoute);



app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
