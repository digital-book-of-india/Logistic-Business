const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

// coverImage sourced from travel/directory listing sites (trip.com, LBB), hotlinked.
// Saravana Bhavan's photo is a community/user-submitted photo on LBB, not an official site photo.
const UPDATES = [
    {
        businessName: 'The Taj Mahal Hotel',
        coverImage: 'https://ak-d.tripcdn.com/images/0223h12000cjrb7lt4978_R_960_274_R5_Q10.webp'
    },
    {
        businessName: 'The Oberoi, New Delhi',
        coverImage: 'https://ak-d.tripcdn.com/images/220j10000000oxys3ABA0_R_960_660_R5_D.jpg'
    },
    {
        businessName: 'Saravana Bhavan',
        coverImage: 'https://imgmediagumlet.lbb.in/media/2019/01/5c40e433be7e1e7f850cd909_1547756595801.jpg'
    }
];

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    let updated = 0;
    let notFound = [];

    for (const item of UPDATES) {
        const { businessName, ...fields } = item;
        const result = await Business.updateOne(
            { businessName, city: 'Delhi' },
            { $set: fields }
        );
        if (result.matchedCount === 0) notFound.push(businessName);
        else updated++;
    }

    console.log(`Updated: ${updated}/${UPDATES.length}`);
    if (notFound.length) console.log('Not found:', notFound);

    await mongoose.disconnect();
};

run().catch(async err => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});
