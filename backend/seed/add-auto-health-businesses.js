const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

const entries = [
    {
        businessName: 'Bagga Link Motors - Patparganj',
        businessCategory: 'Auto Service',
        description: 'Authorised Maruti Suzuki service centre offering car servicing, repairs, denting-painting and genuine spare parts in East Delhi.',
        landmark: 'Patparganj Industrial Area',
        fullAddress: 'Patparganj Industrial Area, East Delhi, New Delhi, Delhi 110092',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110092',
        primaryContactNumber: '011-46488888',
        coverImage: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Mallika_Auto_-_Maruti_Suzuki_ARENA_%26_NEXA_Authorised_Service_Center_in_Sagara%2C_Karnataka.jpg/960px-Mallika_Auto_-_Maruti_Suzuki_ARENA_%26_NEXA_Authorised_Service_Center_in_Sagara%2C_Karnataka.jpg',
        keywords: ['car service', 'maruti suzuki service centre', 'car repair', 'denting painting', 'auto service', 'auto service in delhi', 'patparganj', 'best auto service delhi', '110092'],
    },
    {
        businessName: 'AAA Vehicleades - Malviya Nagar',
        businessCategory: 'Auto Service',
        description: 'Authorised Maruti Suzuki service centre providing car maintenance, repairs, tyre and battery services in South Delhi.',
        landmark: 'Malviya Nagar',
        fullAddress: 'Malviya Nagar, New Delhi, Delhi 110017',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110017',
        primaryContactNumber: '011-46664000',
        coverImage: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Tyre_shop_Rajasthan.jpg/960px-Tyre_shop_Rajasthan.jpg',
        keywords: ['car service', 'maruti suzuki service centre', 'tyre shop', 'car repair', 'auto service', 'auto service in delhi', 'malviya nagar', 'best auto service delhi', '110017'],
    },
    {
        businessName: 'Lakme Salon - Greater Kailash II',
        businessCategory: 'Health & Beauty',
        description: 'Lakme Salon offers hair styling, skincare, bridal makeup and beauty treatments at its Greater Kailash-II outlet.',
        landmark: 'Greater Kailash-II',
        fullAddress: 'No M/61, Ground Floor, M Block Market, Greater Kailash-II, New Delhi, Delhi 110048',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110048',
        website: 'https://www.lakmesalon.in',
        coverImage: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/The_Indian_Maharaja%2C_Deccan_Odyssey_-_Beauty_Salon.jpg/960px-The_Indian_Maharaja%2C_Deccan_Odyssey_-_Beauty_Salon.jpg',
        keywords: ['beauty salon', 'hair salon', 'bridal makeup', 'skincare', 'health and beauty', 'health and beauty in delhi', 'greater kailash', 'best health and beauty delhi', '110048'],
    },
    {
        businessName: 'VLCC Wellness - Greater Kailash II',
        businessCategory: 'Health & Beauty',
        description: 'VLCC offers skin care, hair care, weight management and wellness treatments at its Greater Kailash-II centre.',
        landmark: 'Greater Kailash-II',
        fullAddress: 'M-14, Greater Kailash-II, New Delhi, Delhi 110048',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110048',
        primaryContactNumber: '011-41631975',
        website: 'https://www.vlccwellness.com',
        coverImage: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/A_barber_shop_in_Varanasi.jpg/960px-A_barber_shop_in_Varanasi.jpg',
        keywords: ['beauty clinic', 'weight management', 'skin care', 'wellness centre', 'health and beauty', 'health and beauty in delhi', 'greater kailash', 'best health and beauty delhi', '110048'],
    },
];

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected.');

    const now = new Date();
    const ops = entries.map((item) => ({
        updateOne: {
            filter: { businessName: item.businessName, city: item.city },
            update: {
                $setOnInsert: {
                    ...item,
                    businessType: 'Service',
                    approvalStatus: 'approved',
                    isActive: true,
                    isVerified: false,
                    paymentStatus: 'pending',
                    createdAt: now,
                },
            },
            upsert: true,
        },
    }));

    const result = await Business.bulkWrite(ops, { ordered: false });
    console.log(`Inserted: ${result.upsertedCount}, already present (skipped): ${entries.length - result.upsertedCount}`);

    await mongoose.disconnect();
};

run().catch(async (err) => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});
