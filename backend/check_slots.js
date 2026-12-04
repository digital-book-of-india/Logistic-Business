const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Business = require('./models/Business');

dotenv.config();

async function checkHours() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_book_of_india');
    const email = "prabhjot9096@gmail.com";
    const business = await Business.findOne({ officialEmailAddress: email });
    
    if (business && business.businessHours && business.businessHours.thursday) {
        console.log("Thursday slots from database:");
        console.log(JSON.stringify(business.businessHours.thursday.slots, null, 2));
    } else {
        console.log("No Thursday slots found for this business.");
    }
    
    mongoose.connection.close();
}

checkHours();
