const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');
const listings = require('./delhi-showcase-listings.json');

const SEED_TAG = 'delhi-showcase-seed';
const CITY = 'Delhi';
const STATE = 'Delhi';
const REMOVE = process.argv.includes('--remove');

const toDocument = (item, now) => ({
    businessName: item.businessName,
    brandName: null,
    businessCategory: item.businessCategory,
    subcategory: [],
    description: null,
    businessType: 'Service',
    keywords: [SEED_TAG],
    city: CITY,
    state: STATE,
    pincode: null,
    landmark: item.landmark ?? null,
    fullAddress: null,
    gpsCoordinates: { lat: null, lng: null, address: null },
    registeredOfficeAddress: null,
    password: null,
    website: null,
    approvalStatus: 'approved',
    isActive: true,
    isVerified: false,
    paymentStatus: 'pending',
    createdAt: now
});

const ensureSparseUniqueIndexes = async () => {
    for (const name of ['primaryContactNumber_1', 'officialEmailAddress_1']) {
        try {
            await Business.collection.dropIndex(name);
        } catch (err) {
            if (err.codeName !== 'IndexNotFound') throw err;
        }
    }
    await Business.syncIndexes();
};

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    if (REMOVE) {
        const result = await Business.deleteMany({ keywords: SEED_TAG, primaryContactNumber: null });
        console.log(`Removed ${result.deletedCount} showcase listings`);
    } else {
        await ensureSparseUniqueIndexes();
        const now = new Date();
        const ops = listings.map(item => ({
            updateOne: {
                filter: { businessName: item.businessName, city: CITY },
                update: { $setOnInsert: toDocument(item, now) },
                upsert: true
            }
        }));
        const result = await Business.bulkWrite(ops, { ordered: false });
        console.log(`Listings in payload: ${listings.length}`);
        console.log(`Inserted: ${result.upsertedCount}, already present (skipped): ${listings.length - result.upsertedCount}`);
    }

    await mongoose.disconnect();
};

run().catch(async err => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});
