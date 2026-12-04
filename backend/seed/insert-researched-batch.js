const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

const SEED_TAG = 'delhi-showcase-seed';
const CITY = 'Delhi';
const STATE = 'Delhi';

const filePath = process.argv[2];
if (!filePath) {
    console.error('Usage: node insert-researched-batch.js <path-to-json>');
    process.exit(1);
}

const listings = require(path.resolve(filePath));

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
    pincode: item.pincode ?? null,
    landmark: item.landmark ?? null,
    fullAddress: item.fullAddress ?? null,
    gpsCoordinates: { lat: null, lng: null, address: null },
    registeredOfficeAddress: null,
    primaryContactNumber: item.primaryContactNumber ?? null,
    password: null,
    website: item.website ?? null,
    coverImage: item.coverImage ?? null,
    approvalStatus: 'approved',
    isActive: true,
    isVerified: false,
    paymentStatus: 'pending',
    createdAt: now
});

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected. Inserting from ${filePath}`);

    const now = new Date();
    const ops = listings.map(item => ({
        updateOne: {
            filter: { businessName: item.businessName, city: CITY },
            update: { $setOnInsert: toDocument(item, now) },
            upsert: true
        }
    }));

    const result = await Business.bulkWrite(ops, { ordered: false });
    console.log(`Payload: ${listings.length}`);
    console.log(`Inserted: ${result.upsertedCount}, already present (skipped): ${listings.length - result.upsertedCount}`);

    await mongoose.disconnect();
};

run().catch(async err => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});
