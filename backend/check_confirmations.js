const mongoose = require('mongoose');
const dotenv = require('dotenv');
const BusinessOpeningConfirmation = require('./models/BusinessOpeningConfirmation');
const Business = require('./models/Business');

dotenv.config();

async function checkConfirmations() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_book_of_india');
    const email = "prabhjot9096@gmail.com";
    const business = await Business.findOne({ officialEmailAddress: email });
    
    if (business) {
        const pending = await BusinessOpeningConfirmation.find({
            businessId: business._id,
            status: { $in: ['pending', 'rescheduled'] }
        });
        console.log("Pending Confirmations from DB:");
        console.log(JSON.stringify(pending, null, 2));
    } else {
        console.log("Business not found.");
    }
    
    mongoose.connection.close();
}

checkConfirmations();
