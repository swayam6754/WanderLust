
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');
const { cloudinary } = require('../cloudConfig.js');

const MONGO_URI = 'mongodb://localhost:27017/wanderlust';

async function main() {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    for (const sample of initData.data) {
        // Check whether this sample listing already exists
        const existingListing = await Listing.findOne({
            title: sample.title,
            location: sample.location,
            country: sample.country
        });

        let imageData;

        // Reuse existing Cloudinary image if already uploaded
        if (
            existingListing &&
            existingListing.image &&
            existingListing.image.url &&
            existingListing.image.url.includes('res.cloudinary.com')
        ) {
            imageData = existingListing.image;
        } else {
            // Upload Unsplash image to Cloudinary
            const imageUrl =
                typeof sample.image === 'string'
                    ? sample.image
                    : sample.image.url;

            const publicId = sample.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');

            const uploadedImage = await cloudinary.uploader.upload(imageUrl, {
                folder: 'WanderLust',
                public_id: publicId,
                overwrite: true,
                resource_type: 'image'
            });

            imageData = {
                filename: uploadedImage.public_id,
                url: uploadedImage.secure_url
            };
        }

        // Save or update sample listing without deleting other listings
        await Listing.findOneAndUpdate(
            {
                title: sample.title,
                location: sample.location,
                country: sample.country
            },
            {
                ...sample,
                image: imageData
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        console.log(`Processed: ${sample.title}`);
    }

    console.log('All sample listings processed successfully!');
}

main()
    .then(() => mongoose.connection.close())
    .catch(err => {
        console.error('Error:', err);
        mongoose.connection.close();
    });
