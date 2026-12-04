const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

// coverImage URLs pulled from each business's own official site (hero/banner image).
// Hotlinked, not re-hosted. Verify these still resolve before relying on them in production.
const UPDATES = [
    {
        businessName: 'The Imperial',
        coverImage: 'https://tablecells.com/api/v1/files/public/01M33R4BW0FQMXPYRVKQBV7EFB-imperial-images-2-.png?quality=80&width=1920'
    },
    {
        businessName: 'ITC Maurya',
        coverImage: 'https://content.dam.itchotels.in/umbrella/itc/hotels/itcmaurya-new-delhi/images/overview-landing-page/headmast/desktop/exterior-night.png'
    },
    {
        businessName: 'Bukhara',
        // Housed inside ITC Maurya; reusing the hotel's own official exterior photo.
        coverImage: 'https://content.dam.itchotels.in/umbrella/itc/hotels/itcmaurya-new-delhi/images/overview-landing-page/headmast/desktop/exterior-night.png'
    },
    {
        businessName: 'The Leela Palace New Delhi',
        coverImage: 'https://www.theleela.com/prod/content/assets/2026-01/Hero-image-leela-new-delhi.webp?VersionId=eaYoYPgYfN3pXpnWsT4AIhQ8UnOw7OkY'
    },
    {
        businessName: 'Moti Mahal',
        coverImage: 'https://motimahal.in/wp-content/uploads/2020/12/Banner-1-Moti-Mahal-.jpg'
    },
    {
        businessName: 'Indian Accent',
        coverImage: 'https://static.wixstatic.com/media/bbc2f7_95e7d6788a2642b6adc1a6b200b647d6~mv2.jpg'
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
