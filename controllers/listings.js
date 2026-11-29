
const mongoose = require('mongoose');
const Listing = require('../models/listing.js');
const Expresserror = require('../utils/Expresserror.js');

// ===================================
// MAPBOX GEOCODING FUNCTION
// ===================================

const geocodeLocation = async (location, country) => {

    const token = process.env.MAP_TOKEN;

    if (!token) {
        throw new Expresserror(500, 'Mapbox token is missing in .env file!');
    }

    const query = `${location}, ${country}`;

    const url = new URL(
        'https://api.mapbox.com/search/geocode/v6/forward'
    );

    url.searchParams.set('q', query);
    url.searchParams.set('limit', '1');
    url.searchParams.set('access_token', token);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Expresserror(502, 'Mapbox location service failed!');
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new Expresserror(400, 'Location not found. Please enter a valid location!');
    }

    return {
        type: 'Point',
        coordinates: data.features[0].geometry.coordinates
    };
};


// ===================================
// INDEX - SEARCH AND CATEGORY FILTER
// ===================================

module.exports.index = async (req, res) => {

    const { search = '', category = '' } = req.query;

    const allowedCategories = [
        'Mountains',
        'Beach',
        'Iconic Cities',
        'Cabins',
        'Arctic',
        'Camping',
        'Lakefront'
    ];

    const filter = {};

    // SEARCH FILTER
    if (search.trim()) {

        const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        filter.$or = [
            { title: { $regex: safeSearch, $options: 'i' } },
            { location: { $regex: safeSearch, $options: 'i' } },
            { country: { $regex: safeSearch, $options: 'i' } }
        ];

    }

    // CATEGORY FILTER
    if (allowedCategories.includes(category)) {
        filter.category = category;
    }

    const allListings = await Listing.find(filter);

    res.render('listings/index.ejs', {
        allListings,
        search,
        activeCategory: category || 'Trending'
    });

};


// ===================================
// RENDER NEW FORM
// ===================================

module.exports.renderNewForm = (req, res) => {

    res.render('listings/new.ejs');

};


// ===================================
// CREATE LISTING
// ===================================

module.exports.createListing = async (req, res) => {

    if (!req.user) {
        throw new Expresserror(401, 'Please login first!');
    }

    if (!req.body.listing) {
        throw new Expresserror(400, 'Listing details are required!');
    }

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    // CLOUDINARY IMAGE
    if (req.file) {

        newListing.image = {
            filename: req.file.filename,
            url: req.file.path
        };

    }

    // MAPBOX GEOCODING
    newListing.geometry = await geocodeLocation(
        newListing.location,
        newListing.country
    );

    await newListing.save();

    req.flash('success', 'New Listing Created Successfully!');

    res.redirect('/listings');

};


// ===================================
// SHOW LISTING
// ===================================

module.exports.showListing = async (req, res) => {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Expresserror(404, 'Page Not Found');
    }

    const listing = await Listing.findById(id)

        .populate({
            path: 'reviews',
            populate: {
                path: 'author'
            }
        })

        .populate('owner');

    if (!listing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    res.render('listings/show.ejs', {
        listing,
        mapToken: process.env.MAP_TOKEN
    });

};


// ===================================
// RENDER EDIT FORM
// ===================================

module.exports.renderEditForm = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    res.render('listings/edit.ejs', {
        listing
    });

};


// ===================================
// UPDATE LISTING
// ===================================

module.exports.updateListing = async (req, res) => {

    const { id } = req.params;

    if (!req.body.listing) {
        throw new Expresserror(400, 'Listing details are required!');
    }

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    const {
        title,
        description,
        price,
        location,
        country,
        category
    } = req.body.listing;

    listing.title = title;
    listing.description = description;
    listing.price = price;
    listing.location = location;
    listing.country = country;

    // UPDATE CATEGORY IF PROVIDED
    if (category) {
        listing.category = category;
    }

    // UPDATE CLOUDINARY IMAGE
    if (req.file) {

        listing.image = {
            filename: req.file.filename,
            url: req.file.path
        };

    }

    // UPDATE MAPBOX COORDINATES
    listing.geometry = await geocodeLocation(
        listing.location,
        listing.country
    );

    await listing.save();

    req.flash('success', 'Listing Updated Successfully!');

    res.redirect(`/listings/${id}`);

};


// ===================================
// DELETE LISTING
// ===================================

module.exports.destroyListing = async (req, res) => {

    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    req.flash('success', 'Listing Deleted Successfully!');

    res.redirect('/listings');

};
