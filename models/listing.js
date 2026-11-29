
const mongoose = require('mongoose');
const Review = require('./review');
const Schema = mongoose.Schema;

const listingSchema = new Schema({

    title: {
        type: String,
        required: [true, "Title is required"],
        minlength: [3, "Title must be at least 3 characters"],
        maxlength: [50, "Title cannot exceed 50 characters"],
        trim: true,
        match: [
            /^[a-zA-Z0-9][a-zA-Z0-9 '&.,()-]*$/,
            "Please enter a valid title"
        ]
    },

    description: {
        type: String,
        required: [true, "Description is required"],
        minlength: [10, "Description must be at least 10 characters"],
        trim: true
    },

    image: {
        filename: {
            type: String,
            default: "listingimage"
        },
        url: {
            type: String,
            default: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85"
        }
    },

    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [1, "Price must be greater than 0"]
    },

    location: {
        type: String,
        required: [true, "Location is required"],
        minlength: [2, "Location must be at least 2 characters"],
        trim: true
    },

    country: {
        type: String,
        required: [true, "Country is required"],
        minlength: [2, "Country must be at least 2 characters"],
        trim: true
    },

    category: {
        type: String,
        enum: [
            'Trending',
            'Mountains',
            'Beach',
            'Iconic Cities',
            'Cabins',
            'Arctic',
            'Camping',
            'Lakefront'
        ],
        default: 'Trending'
    },

    geometry: {
        type: {
            type: String,
            enum: ['Point']
        },
        coordinates: {
            type: [Number],
            validate: {
                validator: function (coordinates) {
                    return !coordinates ||
                        coordinates.length === 2;
                },
                message: "Coordinates must contain longitude and latitude"
            }
        }
    },

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ]

});

listingSchema.index({ geometry: '2dsphere' });

listingSchema.post('findOneAndDelete', async function (listing) {
    if (listing) {
        await Review.deleteMany({
            _id: { $in: listing.reviews }
        });
    }
});

const Listing = mongoose.model('Listing', listingSchema);

module.exports = Listing;
