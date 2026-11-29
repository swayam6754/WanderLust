
const Joi = require('joi');

// Listing Validation Schema
const listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string()
            .required()
            .min(3)
            .max(50)
            .pattern(/^[a-zA-Z]+(?:[ -][a-zA-Z]+)*$/),

        description: Joi.string()
            .required()
            .min(10),

        image: Joi.string()
            .allow('')
            .optional(),

        price: Joi.number()
            .required()
            .min(0),

        location: Joi.string()
            .required()
            .min(2),

        country: Joi.string()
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
    }).required()
});

// Review Validation Schema
const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number()
            .required()
            .min(1)
            .max(5),

        comment: Joi.string()
            .required()
            .min(5)
    }).required()
});

module.exports = { listingSchema, reviewSchema };
