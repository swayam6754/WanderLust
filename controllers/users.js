
const User = require('../models/user.js');

// RENDER SIGNUP FORM
module.exports.renderSignupForm = (req, res) => {
    res.render('users/signup.ejs');
};


// SIGNUP USER
module.exports.signup = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            req.flash('error', 'All fields are required!');
            return res.redirect('/signup');
        }

        const newUser = new User({
            email: email.trim().toLowerCase(),
            username: username.trim()
        });

        const registeredUser = await User.register(
            newUser,
            password
        );

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash('success', 'Welcome to WanderLust!');
            res.redirect('/listings');
        });

    } catch (error) {
        req.flash('error', error.message);
        res.redirect('/signup');
    }
};


// RENDER LOGIN FORM
module.exports.renderLoginForm = (req, res) => {
    res.render('users/login.ejs');
};


// LOGIN USER
module.exports.login = (req, res) => {
    req.flash(
        'success',
        `Welcome back, ${req.user.username}!`
    );

    const redirectUrl = res.locals.redirectUrl || '/listings';

    res.redirect(redirectUrl);
};


// LOGOUT USER
module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.flash('success', 'You are logged out!');
        res.redirect('/listings');
    });
};
