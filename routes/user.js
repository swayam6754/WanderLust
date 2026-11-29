
const express = require('express');
const router = express.Router();

const passport = require('passport');
const wrapAsync = require('../utils/wrapAsync.js');

const userController = require('../controllers/users.js');
const { saveRedirectUrl } = require('../middleware.js');

// SIGNUP ROUTES
router.route('/signup')
    .get(userController.renderSignupForm)
    .post(wrapAsync(userController.signup));

// LOGIN ROUTES
router.route('/login')
    .get(userController.renderLoginForm)
    .post(
        saveRedirectUrl,
        passport.authenticate('local', {
            failureRedirect: '/login',
            failureFlash: true
        }),
        userController.login
    );

// LOGOUT ROUTE
router.route('/logout')
    .post(userController.logout);

module.exports = router;
