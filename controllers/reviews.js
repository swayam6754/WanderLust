
const Listing = require('../models/listing.js');
const Review = require('../models/review.js');
const Expresserror = require('../utils/Expresserror.js');

// CREATE REVIEW
module.exports.createReview = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, 'Listing not found');
    }

    if (!req.body.review) {
        throw new Expresserror(400, 'Review details are required');
    }

    // Create new review
    const newReview = new Review(req.body.review);

    // Assign logged-in user as review author
    newReview.author = req.user._id;

    // Save review first
    await newReview.save();

    try {
        // Add review ID without validating unrelated listing fields
        const updatedListing = await Listing.findByIdAndUpdate(
            id,
            {
                $push: {
                    reviews: newReview._id
                }
            },
            { new: true }
        );

        if (!updatedListing) {
            await Review.findByIdAndDelete(newReview._id);
            throw new Expresserror(404, 'Listing not found');
        }

    } catch (error) {
        // Remove review if adding it to listing fails
        await Review.findByIdAndDelete(newReview._id);
        throw error;
    }

    req.flash('success', 'New Review Created Successfully!');
    res.redirect(`/listings/${id}`);
};

// DELETE REVIEW
module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, 'Listing not found');
    }

    // Check whether review belongs to this listing
    const reviewExists = listing.reviews.some(
        (review) => review.equals(reviewId)
    );

    if (!reviewExists) {
        throw new Expresserror(404, 'Review not found in this listing');
    }

    await Review.findByIdAndDelete(reviewId);

    await Listing.findByIdAndUpdate(id, {
        $pull: {
            reviews: reviewId
        }
    });

    req.flash('success', 'Review Deleted Successfully!');
    res.redirect(`/listings/${id}`);
};
