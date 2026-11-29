
const Listing = require('./models/listing.js');
const Review = require('./models/review.js');

const Expresserror = require('./utils/Expresserror.js');
const wrapAsync = require('./utils/wrapAsync.js');

const { listingSchema, reviewSchema } = require('./schema.js');

// CHECK LOGIN
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }
    next();
};

// SAVE REDIRECT URL
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

// CHECK LISTING OWNER
module.exports.isOwner = wrapAsync(async (req, res, next) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, "Listing not found");
    }

    if (!listing.owner || !listing.owner.equals(req.user._id)) {
        req.flash("error", "Permission denied! You are not the owner.");
        return res.redirect(`/listings/${id}`);
    }

    next();
});

// VALIDATE LISTING
module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map(el => el.message).join(',');
        throw new Expresserror(400, errMsg);
    }

    next();
};

// VALIDATE REVIEW
module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map(el => el.message).join(',');
        throw new Expresserror(400, errMsg);
    }

    next();
};

// CHECK REVIEW AUTHOR
module.exports.isReviewAuthor = wrapAsync(async (req, res, next) => {
    const { id, reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {
        throw new Expresserror(404, "Review not found");
    }

    // Check whether review belongs to this listing
    const listing = await Listing.exists({
        _id: id,
        reviews: reviewId
    });

    if (!listing) {
        throw new Expresserror(404, "Review not found in this listing");
    }

    // Check review author
    if (!review.author || !review.author.equals(req.user._id)) {
        req.flash("error", "Permission denied! You are not the author of this review.");
        return res.redirect(`/listings/${id}`);
    }

    next();
});
