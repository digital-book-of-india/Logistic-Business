const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

// Verified via web search (official hotel/restaurant sites and travel/hospitality directories).
// Sources noted in commit message / chat. No invented data; unknown fields left untouched.
const UPDATES = [
    {
        businessName: 'The Taj Mahal Hotel',
        primaryContactNumber: '+91 11 2302 6162',
        website: 'https://www.tajhotels.com/en-in/taj/taj-mahal-new-delhi',
        fullAddress: 'Number One, Mansingh Road, New Delhi, Delhi 110011',
        pincode: '110011'
    },
    {
        businessName: 'The Imperial',
        primaryContactNumber: '+91 11 4150 1234',
        website: 'https://theimperialindia.com',
        fullAddress: 'Janpath Lane, Janpath, Connaught Place, New Delhi, Delhi 110001',
        pincode: '110001'
    },
    {
        businessName: 'The Oberoi, New Delhi',
        primaryContactNumber: '+91 11 2436 3030',
        website: 'https://www.oberoihotels.com',
        fullAddress: 'Dr. Zakir Hussain Marg, New Delhi, Delhi 110003',
        pincode: '110003'
    },
    {
        businessName: 'ITC Maurya',
        primaryContactNumber: '+91 11 2611 2233',
        website: 'https://www.itchotels.com/in/en/itcmaurya-new-delhi',
        fullAddress: 'Sardar Patel Marg, Akhaura Block, Diplomatic Enclave, Chanakyapuri, New Delhi, Delhi 110021',
        pincode: '110021'
    },
    {
        businessName: 'The Leela Palace New Delhi',
        primaryContactNumber: '+91 11 3933 1234',
        website: 'https://www.theleela.com/the-leela-palace-new-delhi',
        fullAddress: 'Diplomatic Enclave, Chanakyapuri, New Delhi, Delhi 110023',
        pincode: '110023'
    },
    {
        businessName: 'Bukhara',
        // Shares ITC Maurya's reception number; left null to avoid a duplicate-key collision
        // on the unique primaryContactNumber index.
        website: 'https://www.itchotels.com/in/en/itcmaurya-new-delhi',
        fullAddress: 'ITC Maurya, Sardar Patel Marg, Akhaura Block, Diplomatic Enclave, Chanakyapuri, New Delhi, Delhi 110021',
        pincode: '110021'
    },
    {
        businessName: 'Indian Accent',
        primaryContactNumber: '+91 11 6617 5151',
        fullAddress: 'The Lodhi, Lodhi Road, CGO Complex, Pragati Vihar, New Delhi, Delhi 110003',
        pincode: '110003'
    },
    {
        businessName: "Karim's",
        primaryContactNumber: '+91 11 2326 4981',
        fullAddress: '16, Gali Kababian, Jama Masjid, New Delhi, Delhi 110006',
        pincode: '110006'
    },
    {
        businessName: 'Moti Mahal',
        primaryContactNumber: '+91 90135 25539',
        website: 'https://motimahal.in',
        fullAddress: '3704, Netaji Subhash Marg, Old Daryaganj, New Delhi, Delhi 110002',
        pincode: '110002'
    },
    {
        businessName: 'Saravana Bhavan',
        primaryContactNumber: '+91 11 2334 7755',
        fullAddress: 'P-13/90, Connaught Circus, Block B, Connaught Place, New Delhi, Delhi 110001',
        pincode: '110001'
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
        if (result.matchedCount === 0) {
            notFound.push(businessName);
        } else {
            updated++;
        }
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
