
const express = require('express');
const router = express.Router();

const wrapAsync = require('../utils/wrapAsync.js');
const upload = require('../utils/upload.js');

const {
    isLoggedIn,
    isOwner,
    validateListing
} = require('../middleware.js');

const listingController = require('../controllers/listings.js');

// INDEX AND CREATE ROUTES
router.route('/')
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,
        upload.single('image'),
        validateListing,
        wrapAsync(listingController.createListing)
    );

// NEW ROUTE
router.route('/new')
    .get(
        isLoggedIn,
        listingController.renderNewForm
    );

// SHOW, UPDATE AND DELETE ROUTES
router.route('/:id')
    .get(wrapAsync(listingController.showListing))
    .put(
        isLoggedIn,
        isOwner,
        upload.single('image'),
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    .delete(
        isLoggedIn,
        isOwner,
        wrapAsync(listingController.destroyListing)
    );

// EDIT ROUTE
router.route('/:id/edit')
    .get(
        isLoggedIn,
        isOwner,
        wrapAsync(listingController.renderEditForm)
    );

module.exports = router;
