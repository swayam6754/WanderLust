
const mongoose = require('mongoose');
const Listing = require('../models/listing.js');
const Expresserror = require('../utils/Expresserror.js');
const { cloudinary } = require('../cloudConfig.js');

// ===================================
// CLOUDINARY IMAGE DELETE FUNCTION
// ===================================

const deleteCloudinaryImage = async (filename) => {
    if (!filename || filename === 'listingimage') {
        return;
    }

    const result = await cloudinary.uploader.destroy(filename);

    if (result.result !== 'ok' && result.result !== 'not found') {
        throw new Error('Cloudinary image deletion failed');
    }
};

// ===================================
// MAPBOX GEOCODING FUNCTION
// ===================================

const geocodeLocation = async (location, country) => {
    const token = process.env.MAP_TOKEN;

    if (!token) {
        throw new Expresserror(500, 'Mapbox token is missing!');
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
        throw new Expresserror(
            400,
            'Location not found. Please enter a valid location!'
        );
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
        'Trending',
        'Mountains',
        'Beach',
        'Iconic Cities',
        'Cabins',
        'Arctic',
        'Camping',
        'Lakefront'
    ];

    const filter = {};

    if (search.trim()) {
        const safeSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        filter.$or = [
            { title: { $regex: safeSearch, $options: 'i' } },
            { location: { $regex: safeSearch, $options: 'i' } },
            { country: { $regex: safeSearch, $options: 'i' } }
        ];
    }

    if (allowedCategories.includes(category)) {
        if (category !== 'Trending') {
            filter.category = category;
        }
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

    if (req.file) {
        newListing.image = {
            filename: req.file.filename,
            url: req.file.path
        };
    }

    try {
        newListing.geometry = await geocodeLocation(
            newListing.location,
            newListing.country
        );

        await newListing.save();
    } catch (error) {
        if (req.file) {
            try {
                await deleteCloudinaryImage(req.file.filename);
            } catch (deleteError) {
                console.error('Cloudinary cleanup error:', deleteError);
            }
        }

        throw error;
    }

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

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    res.render('listings/edit.ejs', { listing });
};

// ===================================
// UPDATE LISTING
// ===================================

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Expresserror(404, 'Listing Not Found');
    }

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

    const oldImageFilename = listing.image?.filename;

    listing.title = title;
    listing.description = description;
    listing.price = price;
    listing.location = location;
    listing.country = country;
    listing.category = category;

    if (req.file) {
        listing.image = {
            filename: req.file.filename,
            url: req.file.path
        };
    }

    try {
        listing.geometry = await geocodeLocation(
            listing.location,
            listing.country
        );

        await listing.save();
    } catch (error) {
        if (req.file) {
            try {
                await deleteCloudinaryImage(req.file.filename);
            } catch (deleteError) {
                console.error('Cloudinary cleanup error:', deleteError);
            }
        }

        throw error;
    }

    // Delete OLD image only after successful database update
    if (req.file && oldImageFilename) {
        try {
            await deleteCloudinaryImage(oldImageFilename);
        } catch (error) {
            console.error('Old image deletion error:', error);
        }
    }

    req.flash('success', 'Listing Updated Successfully!');
    res.redirect(`/listings/${id}`);
};

// ===================================
// DELETE LISTING
// ===================================

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        throw new Expresserror(404, 'Listing Not Found');
    }

    // Delete listing image from Cloudinary
    try {
        await deleteCloudinaryImage(
            deletedListing.image?.filename
        );
    } catch (error) {
        console.error('Listing image deletion error:', error);
    }

    req.flash('success', 'Listing Deleted Successfully!');
    res.redirect('/listings');
};
