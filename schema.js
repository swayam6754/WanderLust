
const Joi = require('joi');

// Listing Validation Schema
const listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string()
            .trim()
            .required()
            .min(3)
            .max(50)
            .pattern(/^[a-zA-Z0-9][a-zA-Z0-9 '&.,()-]*$/),

        description: Joi.string()
            .trim()
            .required()
            .min(10),

        image: Joi.string()
            .allow('')
            .optional(),

        price: Joi.number()
            .required()
            .min(1),

        location: Joi.string()
            .trim()
            .required()
            .min(2),

        country: Joi.string()
            .trim()
            .required()
            .min(2),

        category: Joi.string()
            .valid(
                'Trending',
                'Mountains',
                'Beach',
                'Iconic Cities',
                'Cabins',
                'Arctic',
                'Camping',
                'Lakefront'
            )
            .required()
    }).required(),

    unknown: false
});

// Review Validation Schema
const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number()
            .required()
            .min(1)
            .max(5),

        comment: Joi.string()
            .trim()
            .required()
            .min(5)
    }).required(),

    unknown: false
});

module.exports = { listingSchema, reviewSchema };
