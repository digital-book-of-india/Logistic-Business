const mongoose = require('mongoose');

// One document per business. Built from the Pincode Partner Logistics Forms & Pricing
// Specification (Sections A-G). Phase 1 scope only: structured listing data —
// no AI matching / RFQ fields here (those live on ShipmentRequest / ProviderMatch
// / ProviderQuote models when Phase 2+ is built).

const RouteSchema = new mongoose.Schema({
    fromCity: String,
    fromState: String,
    fromPincode: String,
    toCity: String,
    toState: String,
    toPincode: String,
    frequency: { type: String, enum: ['Daily', 'Weekly', 'Occasional', 'On-request'], default: 'On-request' }
}, { _id: false });

const FleetVehicleSchema = new mongoose.Schema({
    vehicleCategory: String, // Two-wheeler, Mini pickup, 14-ft truck, Container truck, etc.
    bodyType: String, // Open body, Closed body, Container, Refrigerated / reefer, etc.
    numberOfVehicles: { type: Number, default: null }, // null = "available on request"
    payloadValue: Number,
    payloadUnit: { type: String, enum: ['kg', 'tonnes'], default: 'kg' },
    length: Number,
    width: Number,
    height: Number,
    dimensionUnit: { type: String, enum: ['cm', 'ft', 'm'], default: 'ft' },
    loadingVolume: Number,
    volumeUnit: { type: String, enum: ['cu ft', 'm3'], default: 'cu ft' },
    availability: { type: String, enum: ['Available now', 'Usually available', 'On request', 'Limited availability'], default: 'Usually available' },
    specialCapabilities: [String]
}, { _id: true, timestamps: true }); // timestamps so "last updated" is tracked, per the spec's data rules

const WarehouseLocationSchema = new mongoose.Schema({
    city: String,
    state: String,
    pincode: String
}, { _id: false });

const PricingEntrySchema = new mongoose.Schema({
    serviceName: String, // which of the selected services this rate is for
    rateType: { type: String, enum: ['Fixed price', 'Starting from', 'Price range', 'Get quotation'], default: 'Get quotation' },
    pricingUnit: String, // Per km, Per kg, Per trip, Per sq ft / month, Fixed project price, etc.
    amount: Number, // used for Fixed price / Starting from
    minPrice: Number, // Price range
    maxPrice: Number, // Price range
    minimumCharge: Number,
    minimumQuantityValue: Number,
    minimumQuantityUnit: String,
    routeApplicability: {
        anyRoute: { type: Boolean, default: true },
        originCity: String,
        originPincode: String,
        destinationCity: String,
        destinationPincode: String
    },
    vehicleApplicability: {
        anyVehicle: { type: Boolean, default: true },
        vehicleCategory: String
    },
    includedServices: [String],
    excludedExtraCharges: [String],
    validFrom: Date,
    validUntil: Date,
    notes: String,
    status: { type: String, enum: ['active', 'unavailable'], default: 'active' }
}, { _id: true, timestamps: true });

const LogisticsProfileSchema = new mongoose.Schema({
    business: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
        unique: true
    },

    // Section A — Services offered
    servicesOffered: [String],
    otherService: String,

    // Section B — Transport modes and operating model
    modesSupported: [String], // Road, Air, Rail, Sea, Multimodal
    operatingModel: String, // Own fleet, Attached/third-party fleet, Broker/aggregator, ...
    shipmentTypeAccepted: [String], // FTL, PTL, Parcel, Container, ...
    serviceCoverage: [String], // Local city, Within state, Inter-state, Pan India, International
    internationalCoverage: {
        countries: [String],
        exportSupport: { type: Boolean, default: false },
        importSupport: { type: Boolean, default: false },
        crossBorder: { type: Boolean, default: false },
        customsSupport: { type: Boolean, default: false }
    },
    routes: [RouteSchema],

    // Section C — Fleet and vehicle capacity (conditional on road transport)
    fleetVehicles: [FleetVehicleSchema],

    // Section D — Cargo types handled
    cargoTypesHandled: [String],
    handlingCapability: [String],
    restrictions: String,

    // Section E — Door-to-door and handling capabilities
    pickupService: String,
    deliveryService: String,
    doorToDoorService: { type: Boolean, default: false },
    doorToDoorAreas: String,
    packingService: { type: String, enum: ['Provided', 'Not provided', 'Third-party arrangement'], default: 'Not provided' },
    loadingUnloading: [String],
    installationAssembly: { type: String, enum: ['Available', 'Not available', 'Third-party arrangement'], default: 'Not available' },
    proofOfDelivery: [String],
    tracking: [String],
    insurance: { type: String, enum: ['Transit insurance available', 'Not available', 'Customer-arranged only'], default: 'Not available' },
    codAvailable: { type: Boolean, default: false },
    reverseLogisticsAvailable: { type: Boolean, default: false },

    // Section F — Warehouse and facilities
    warehouseAvailable: { type: Boolean, default: false },
    warehouseType: [String],
    storageCapacityValue: Number,
    storageCapacityUnit: { type: String, enum: ['sq ft', 'sq m', 'pallet positions', 'tonnes'] },
    warehouseFacilities: [String],
    warehouseLocations: [WarehouseLocationSchema],

    // Section G — Service pricing (repeatable, business-entered indicative pricing —
    // kept separate from provider-confirmed shipment quotations per the spec)
    pricingEntries: [PricingEntrySchema],

    profileStatus: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
    submittedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('LogisticsProfile', LogisticsProfileSchema);
