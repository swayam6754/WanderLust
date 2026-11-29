
require('dotenv').config();

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const Expresserror = require('./utils/Expresserror.js');

const session = require('express-session');
const flash = require('connect-flash');

const MongoStoreModule = require('connect-mongo');
const MongoStore =
    MongoStoreModule.default ||
    MongoStoreModule.MongoStore ||
    MongoStoreModule;

// Passport Authentication
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

// Routers
const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

// Environment Variables
const MONGO_URI = process.env.ATLASDB_URL;
const SESSION_SECRET = process.env.SESSION_SECRET;
const PORT = process.env.PORT || 8080;

if (!MONGO_URI) {
    throw new Error('ATLASDB_URL is missing in environment variables');
}

if (!SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing in environment variables');
}

// Trust Render Proxy
app.set('trust proxy', 1);

// Basic Middlewares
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
    console.error('Session Store Error:', err);
});

// Session Middleware
app.use(session({
    store,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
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
    const statusCode = err.statusCode || 500;

    const message = statusCode === 500
        ? 'Something went wrong! Please try again later.'
        : err.message;

    console.error(err);

    res.status(statusCode).render('error.ejs', {
        message
    });
});

// Start Server After MongoDB Connection
async function startServer() {
    try {
        await mongoose.connect(MONGO_URI);

        console.log('MongoDB Atlas connected successfully');

        app.listen(PORT, () => {
            console.log(`Server is listening on port ${PORT}`);
        });

    } catch (err) {
        console.error('MongoDB connection failed:', err);
        process.exit(1);
    }
}

startServer();
