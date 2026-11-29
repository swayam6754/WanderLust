
require('dotenv').config();

const mongoose = require('mongoose');
const Listing = require('./models/listing.js');

const countryCodes = {
    'United States': 'US',
    'Italy': 'IT',
    'United Kingdom': 'GB',
    'Mexico': 'MX',
    'Switzerland': 'CH',
    'Tanzania': 'TZ',
    'Fiji': 'FJ',
    'Indonesia': 'ID',
    'Canada': 'CA',
    'Thailand': 'TH',
    'United Arab Emirates': 'AE',
    'Netherlands': 'NL',
    'Greece': 'GR',
    'Costa Rica': 'CR',
    'Japan': 'JP',
    'Maldives': 'MV',
    'India': 'IN'
};

async function geocodeLocation(location, country) {
    const token = process.env.MAP_TOKEN;
    const countryCode = countryCodes[country];

    if (!token) throw new Error('MAP_TOKEN missing in .env');
    if (!countryCode) throw new Error(`Country code missing: ${country}`);

    const url = new URL(
        'https://api.mapbox.com/search/geocode/v6/forward'
    );

    url.searchParams.set('q', location);
    url.searchParams.set('country', countryCode);
    url.searchParams.set('limit', '1');
    url.searchParams.set('access_token', token);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Mapbox API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new Error(`Location not found: ${location}, ${country}`);
    }

    const feature = data.features[0];
    const resultCountry =
        feature.properties?.context?.country?.country_code;

    if (resultCountry &&
        resultCountry.toUpperCase() !== countryCode) {
        throw new Error('Country mismatch');
    }

    return {
        type: 'Point',
        coordinates: feature.geometry.coordinates
    };
}

async function main() {
    try {
        await mongoose.connect('mongodb://localhost:27017/wanderlust');

        console.log('MongoDB connected!');

        const listings = await Listing.find({});

        for (const listing of listings) {
            try {
                const geometry = await geocodeLocation(
                    listing.location,
                    listing.country
                );

                // Direct MongoDB update; Mongoose validation bypass
                await Listing.collection.updateOne(
                    { _id: listing._id },
                    { $set: { geometry } }
                );

                console.log(`Updated: ${listing.title}`);
                console.log(geometry.coordinates);

            } catch (error) {
                console.log(`Skipped: ${listing.title}`);
                console.log(error.message);
            }
        }

        console.log('Geocoding completed!');

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
}

main();
