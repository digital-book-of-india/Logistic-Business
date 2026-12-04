// What a visitor (not the owner, not an admin) may see of a business. The full business record holds private things:
// Aadhaar and PAN numbers and their scans, the owner's photo and date of birth, KYC documents, the email OTP, payment and
// subscription ids, the partner who registered it, edits waiting for approval. None of that may leave the server on a
// public page. The public pages only need the listing itself and a few yes/no badges (aadhaarVerified, gstVerified, isVerified).
//
// This removes the private fields from the record. Add any NEW private field of the Business model here.
const PRIVATE_BUSINESS_FIELDS = [
    // login and security
    'password', 'twoFactorSecret', 'isTwoFactorEnabled', 'passwordResetToken', 'passwordResetExpire',
    'emailVerificationOTP', 'emailVerificationOTPExpire', 'isEmailVerified', 'googleId', 'registrationIp',
    // identity and KYC (the yes/no badges aadhaarVerified and gstVerified stay)
    'aadhaarNumber', 'aadhaarCard', 'aadhaarBack', 'aadhaarAddress', 'aadhaarName',
    'panNumber', 'panCard', 'dob', 'gender',
    'gstNumber', 'gstProof', 'ownerIdentityProof', 'establishmentProof', 'msmeCertificate', 'electricityBill',
    'ownerPhoto', 'ownerPhotoLeft', 'ownerPhotoRight', 'annualTurnover',
    'kycStatus', 'kycCompletedAt',
    // payments and subscription
    'razorpayOrderId', 'razorpayPaymentId', 'razorpaySignature', 'razorpayCustomerId', 'amountPaid', 'paymentStatus',
    'subscriptionId', 'subscriptionStatus', 'planType', 'subscriptionStartDate', 'subscriptionExpiryDate',
    // partner, review and internal state
    'registeredByPartner', 'registrationSource', 'commissionPaid',
    'pendingUpdates', 'hasPendingChanges', 'rejectionReason',
    'joinBulkBuying', 'joinFraudAlerts',
    '__v',
];

/** A plain copy of the business without the private fields. `doc` may be a Mongoose document or a plain object. */
function toPublicBusiness(doc) {
    const plain = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...(doc || {}) };
    for (const field of PRIVATE_BUSINESS_FIELDS) delete plain[field];
    return plain;
}

module.exports = { toPublicBusiness, PRIVATE_BUSINESS_FIELDS };
