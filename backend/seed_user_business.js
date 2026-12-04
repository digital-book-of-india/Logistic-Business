const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Business = require('./models/Business');
const BusinessShift = require('./models/BusinessShift');

dotenv.config();

async function seed() {
    console.log("Starting seed...");
    
    // Connect to DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_book_of_india');
    console.log("Connected to DB");

    const email = "prabhjot9096@gmail.com";
    
    // Check if business exists, if so delete it so we can re-create fresh
    await Business.deleteMany({ officialEmailAddress: email });
    
    const businessData = {
        businessName: "DIGITAL BOOK OF INDIA PRIVATE LIMITED",
        brandName: "techentia",
        businessCategory: "Religious Organizations",
        isCustomCategory: false,
        customCategoryName: "",
        subcategory: ["Temples", "Gurudwaras"],
        isCustomSubcategory: false,
        customSubcategory: "",
        description: "Connect with trusted religious organizations, temples, gurudwaras, churches, mosques and more.",
        establishmentYear: "2015",
        businessType: "Product",
        natureOfBusiness: ["Manufacturer"],
        customNatureOfBusiness: "",
        targetMarket: ["Local"],
        keywords: ["religious", "organization"],
        serviceAreas: ["Noida", "Greater Noida", "Delhi", "Gurgaon"],
        isServiceGlobal: "PAN India",
        serviceLocations: [],
        gpsCoordinates: { lat: 28.4744, lng: 77.5040 },
        state: "Uttar Pradesh",
        city: "Greater Noida",
        pincode: "201310",
        landmark: "",
        fullAddress: "Floor No. -7, Site-IV, Surajpur, Greater Noida, Uttar Pradesh, 201310",
        registeredOfficeAddress: "Floor No. -7, Site-IV, Surajpur, Greater Noida, Uttar Pradesh, 201310",
        primaryContactNumber: "9650598120",
        secondaryContactNumber: "",
        password: "$2b$10$xBowNdsgO0MKyCNcLQ0m4u1Kwo8dHx.pkmFGaEX5EMYAUvuadU1HK",
        officialWhatsAppNumber: "9650598120",
        officialEmailAddress: "prabhjot9096@gmail.com",
        isCurrentlyOpen: false,
        approvalStatus: "approved"
    };

    const business = await Business.create(businessData);
    console.log("Created Business:", business._id);

    // Delete any old shifts for this business
    await BusinessShift.deleteMany({ businessId: business._id });

    // Create a shift starting in 5 minutes
    const now = new Date();
    
    // add 5 minutes
    now.setMinutes(now.getMinutes() + 5);
    const startHour = now.getHours();
    const startMinute = now.getMinutes();
    
    // end shift 4 hours later
    now.setHours(now.getHours() + 4);
    const endHour = now.getHours();
    const endMinute = now.getMinutes();

    const formattedStart = `${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}`;
    const formattedEnd = `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;

    const shift = await BusinessShift.create({
        businessId: business._id,
        dayOfWeek: new Date().getDay(),
        startTime: formattedStart,
        endTime: formattedEnd,
        isActive: true
    });
    
    console.log(`Created Shift: ${formattedStart} - ${formattedEnd}`);
    console.log("The shift will start in 5 minutes! Make sure your backend node server is running the cron jobs.");

    mongoose.connection.close();
}

seed().catch(err => {
    console.error(err);
    mongoose.connection.close();
});
