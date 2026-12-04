
const mongoose = require('mongoose');

const TempRegistrationSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    otpCode: { type: String, required: true }, // 6-digit code
    partnerId: { type: String, required: true },
    clientData: {
        businessName: String,
        brandName: String,
        establishmentYear: Number,
        businessType: String,
        businessCategory: String,
        subcategory: [String],
        description: String,
        keywords: [String],
        natureOfBusiness: [String],
        targetMarket: [String],
        isServiceGlobal: String,
        serviceAreas: [String],
        serviceLocations: [{
            type: { type: String, enum: ['Warehouse', 'Office', 'Retail Shop', 'Factory', 'Other'] },
            address: String,
            isGlobal: Boolean
        }],
        officialEmailAddress: String,
        primaryContactNumber: String,
        whatsappNumber: String,
        secondaryContactNumber: String,
        website: String,
        panNumber: String,
        aadhaarNumber: String,
        aadhaarName: String,
        dob: String,
        gstNumber: String,
        digilockerVerified: { type: Boolean, default: false },
        gstVerified: { type: Boolean, default: false },
        password: String,
        businessHours: mongoose.Schema.Types.Mixed,
        ownerPhoto: String,
        aadhaarCard: String,
        aadhaarBack: String,
        gstProof: String,
        panCard: String,
        msmeCertificate: String,
        electricityBill: String,
    },
    status: { type: String, enum: ['pending', 'completed', 'expired'], default: 'pending' },
    expiresAt: { type: Date, default: () => new Date(+new Date() + 2 * 60 * 60 * 1000) } // 2 hours
}, { timestamps: true });

TempRegistrationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('TempRegistration', TempRegistrationSchema);
