const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Business = require('./models/Business');

dotenv.config();

async function runTest() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_book_of_india');
    const email = "prabhjot9096@gmail.com";
    const business = await Business.findOne({ officialEmailAddress: email });
    
    if (business && business.businessHours && business.businessHours.thursday) {
        business.businessHours.thursday.slots = [{
            open: "09:00",
            close: "18:00",
            _id: new mongoose.Types.ObjectId()
        }];
        business.markModified('businessHours');
        await business.save();
        console.log("Restored Thursday hours back to 9:00 - 18:00");
    }
    
    mongoose.connection.close();
}

runTest();
