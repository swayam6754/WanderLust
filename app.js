
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const Expresserror = require('./utils/Expresserror.js');

const session = require('express-session');
const flash = require('connect-flash');
const MongoStore = require('connect-mongo').MongoStore;

// Passport Authentication
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

// Routers
const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

// MongoDB Atlas Connection
const MONGO_URI = process.env.ATLASDB_URL;

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('MongoDB Atlas connected successfully');
    })
    .catch((err) => {
        console.log('MongoDB Atlas connection error:', err);
    });

// Basic Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// EJS Configuration
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Session Store
const store = MongoStore.create({
    mongoUrl: MONGO_URI,
    collectionName: 'sessions',
    ttl: 7 * 24 * 60 * 60
});

store.on('error', (err) => {
    console.log('Session Store Error:', err);
});

// Session Middleware
app.use(session({
    store: store,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'lax'
    }
}));

// Passport Configuration
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash Middleware
app.use(flash());

// Local Variables
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.failure = req.flash('failure');
    res.locals.error = req.flash('error');
    res.locals.currentUser = req.user;
    next();
});

// Root Route
app.get('/', (req, res) => {
    res.redirect('/listings');
});

// User Routes
app.use('/', userRouter);

// Listing Routes
app.use('/listings', listingRouter);

// Review Routes
app.use('/listings/:id/reviews', reviewRouter);

// Page Not Found
app.use((req, res, next) => {
    next(new Expresserror(404, 'Page Not Found'));
});

// Error Handler
app.use((err, req, res, next) => {
    const {
        statusCode = 500,
        message = 'Something went wrong!'
    } = err;

    res.status(statusCode).render('error.ejs', { message });
});

// Server
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});