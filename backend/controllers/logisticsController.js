const Business = require('../models/Business');
const LogisticsProfile = require('../models/LogisticsProfile');

const ARRAY_FIELDS = [
    'servicesOffered', 'modesSupported', 'shipmentTypeAccepted', 'serviceCoverage',
    'cargoTypesHandled', 'handlingCapability', 'loadingUnloading', 'proofOfDelivery',
    'tracking', 'warehouseType', 'warehouseFacilities'
];


// The form sends every numeric/date field as a string (including "" when a user
// hasn't filled it in yet). Mongoose casts "" to Number/Date as a hard CastError,
// so blank strings must become undefined (field omitted) before they reach the model.
const NUMERIC_FLEET_FIELDS = ['numberOfVehicles', 'payloadValue', 'length', 'width', 'height', 'loadingVolume'];
const NUMERIC_PRICING_FIELDS = ['amount', 'minPrice', 'maxPrice', 'minimumCharge', 'minimumQuantityValue'];
const DATE_PRICING_FIELDS = ['validFrom', 'validUntil'];

const blankToUndefined = (value) => (value === '' || value === null ? undefined : value);

// Mirrors the frontend wizard's getStepErrors (LogisticsForm.tsx) so a direct API
// call can't publish an empty/incomplete profile just because the UI's own checks
// were bypassed.
const ROAD_TRANSPORT_TRIGGER_SERVICES = [
    'Road transportation', 'Full Truck Load (FTL)', 'Part Truck Load (PTL)', 'Container transportation',
    'Heavy / ODC cargo', 'Project cargo', 'Household shifting', 'Office relocation', 'Industrial shifting',
    'Car transportation', 'Bike transportation', 'Furniture moving', 'Last-mile delivery', 'Hyperlocal delivery'
];

const getSubmitErrors = (data) => {
    const errs = [];

    if ((data.servicesOffered || []).length === 0 && !(data.otherService || '').trim()) errs.push('at least one service');
    if ((data.modesSupported || []).length === 0) errs.push('modes supported');
    if (!data.operatingModel) errs.push('operating model');
    if ((data.serviceCoverage || []).length === 0) errs.push('service coverage');

    const needsFleetSection =
        (data.servicesOffered || []).some((s) => ROAD_TRANSPORT_TRIGGER_SERVICES.includes(s)) ||
        (data.modesSupported || []).includes('Road');
    if (needsFleetSection) {
        const fleetVehicles = data.fleetVehicles || [];
        if (fleetVehicles.length === 0) errs.push('at least one vehicle');
        fleetVehicles.forEach((v, i) => {
            if (!v.vehicleCategory) errs.push(`vehicle #${i + 1}: category`);
            if (!v.bodyType) errs.push(`vehicle #${i + 1}: body type`);
            if (!v.payloadValue) errs.push(`vehicle #${i + 1}: max payload`);
        });
    }

    if ((data.cargoTypesHandled || []).length === 0) errs.push('at least one cargo type');
    if (!data.pickupService) errs.push('pickup service');
    if (!data.deliveryService) errs.push('delivery service');

    if (data.warehouseAvailable) {
        if ((data.warehouseType || []).length === 0) errs.push('warehouse type');
        if (data.storageCapacityValue && !data.storageCapacityUnit) errs.push('storage capacity unit');
        if (!data.storageCapacityValue && data.storageCapacityUnit) errs.push('storage capacity value');
    }

    (data.pricingEntries || []).forEach((p, i) => {
        if (!p.serviceName) errs.push(`rate #${i + 1}: service`);
        if (!p.pricingUnit) errs.push(`rate #${i + 1}: pricing unit`);
        if ((p.rateType === 'Fixed price' || p.rateType === 'Starting from') && !p.amount) errs.push(`rate #${i + 1}: amount`);
        if (p.rateType === 'Price range' && (!p.minPrice || !p.maxPrice)) errs.push(`rate #${i + 1}: min/max price`);
    });

    return errs;
};

const cleanFleetVehicle = (v) => {
    const cleaned = { ...v };
    NUMERIC_FLEET_FIELDS.forEach((f) => { cleaned[f] = blankToUndefined(cleaned[f]); });
    return cleaned;
};

const cleanPricingEntry = (p) => {
    const cleaned = { ...p };
    NUMERIC_PRICING_FIELDS.forEach((f) => { cleaned[f] = blankToUndefined(cleaned[f]); });
    DATE_PRICING_FIELDS.forEach((f) => { cleaned[f] = blankToUndefined(cleaned[f]); });
    return cleaned;
};

// Keeps incoming payloads honest: only known fields reach the document,
// arrays stay arrays even if a client sends a single string.
const sanitizeProfileBody = (body) => {
    const data = {};

    ARRAY_FIELDS.forEach((field) => {
        if (body[field] === undefined) return;
        data[field] = Array.isArray(body[field]) ? body[field] : [body[field]].filter(Boolean);
    });

    const passthroughFields = [
        'otherService', 'operatingModel', 'restrictions', 'pickupService', 'deliveryService',
        'doorToDoorService', 'doorToDoorAreas', 'packingService', 'installationAssembly',
        'insurance', 'codAvailable', 'reverseLogisticsAvailable', 'warehouseAvailable',
        'storageCapacityValue', 'storageCapacityUnit'
    ];
    passthroughFields.forEach((field) => {
        if (body[field] !== undefined) data[field] = body[field];
    });
    if (data.storageCapacityValue !== undefined) data.storageCapacityValue = blankToUndefined(data.storageCapacityValue);
    // Enum fields: an unselected ChipToggle sends "", which fails enum validation
    // (unlike a plain String, Mongoose does NOT skip enum checks for "" — only for
    // undefined) — so these must be blanked out the same way as the numeric/date fields.
    ['storageCapacityUnit', 'packingService', 'installationAssembly', 'insurance'].forEach((field) => {
        if (data[field] !== undefined) data[field] = blankToUndefined(data[field]);
    });

    if (body.internationalCoverage && typeof body.internationalCoverage === 'object') {
        data.internationalCoverage = {
            countries: Array.isArray(body.internationalCoverage.countries) ? body.internationalCoverage.countries : [],
            exportSupport: !!body.internationalCoverage.exportSupport,
            importSupport: !!body.internationalCoverage.importSupport,
            crossBorder: !!body.internationalCoverage.crossBorder,
            customsSupport: !!body.internationalCoverage.customsSupport
        };
    }

    if (Array.isArray(body.routes)) data.routes = body.routes;
    if (Array.isArray(body.fleetVehicles)) data.fleetVehicles = body.fleetVehicles.map(cleanFleetVehicle);
    if (Array.isArray(body.warehouseLocations)) data.warehouseLocations = body.warehouseLocations;
    if (Array.isArray(body.pricingEntries)) data.pricingEntries = body.pricingEntries.map(cleanPricingEntry);

    return data;
};

// @desc    Get the logged-in business's own logistics profile (or null if none yet)
// @route   GET /api/logistics/profile
// @access  Private (business)
exports.getMyLogisticsProfile = async (req, res) => {
    try {
        const profile = await LogisticsProfile.findOne({ business: req.user.id });
        res.json({ success: true, data: profile || null });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Create or update the logged-in business's logistics profile and
//          (when submitted) publish it to the public logistics listing
// @route   POST /api/logistics/profile
// @access  Private (business)
exports.saveLogisticsProfile = async (req, res) => {
    try {
        const submit = req.body.submit === true || req.body.submit === 'true';
        const data = sanitizeProfileBody(req.body);

        if (submit) {
            const errs = getSubmitErrors(data);
            if (errs.length > 0) {
                return res.status(400).json({ success: false, error: `Please fill: ${errs.join(', ')}` });
            }
            data.profileStatus = 'submitted';
            data.submittedAt = new Date();
        }

        const profile = await LogisticsProfile.findOneAndUpdate(
            { business: req.user.id },
            { $set: data, $setOnInsert: { business: req.user.id } },
            { new: true, upsert: true, runValidators: true }
        );

        if (submit) {
            await Business.findByIdAndUpdate(req.user.id, {
                isLogisticsPartner: true,
                logisticsProfileStatus: 'submitted'
            });
        }

        res.json({ success: true, data: profile });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// Shapes one profile + its business record into a listing card payload
const toListingCard = (profile) => {
    const biz = profile.business;
    if (!biz) return null;
    return {
        businessId: biz._id,
        businessName: biz.businessName,
        brandName: biz.brandName,
        city: biz.city,
        state: biz.state,
        coverImage: biz.coverImage || null,
        isVerified: !!biz.isVerified,
        approvalStatus: biz.approvalStatus,
        servicesOffered: profile.servicesOffered,
        otherService: profile.otherService,
        modesSupported: profile.modesSupported,
        operatingModel: profile.operatingModel,
        shipmentTypeAccepted: profile.shipmentTypeAccepted,
        serviceCoverage: profile.serviceCoverage,
        internationalCoverage: profile.internationalCoverage,
        routes: profile.routes,
        cargoTypesHandled: profile.cargoTypesHandled,
        handlingCapability: profile.handlingCapability,
        restrictions: profile.restrictions,
        pickupService: profile.pickupService,
        deliveryService: profile.deliveryService,
        doorToDoorService: profile.doorToDoorService,
        doorToDoorAreas: profile.doorToDoorAreas,
        packingService: profile.packingService,
        loadingUnloading: profile.loadingUnloading,
        installationAssembly: profile.installationAssembly,
        tracking: profile.tracking,
        insurance: profile.insurance,
        proofOfDelivery: profile.proofOfDelivery,
        codAvailable: profile.codAvailable,
        reverseLogisticsAvailable: profile.reverseLogisticsAvailable,
        fleetVehicleCount: (profile.fleetVehicles || []).length,
        vehicleCategories: [...new Set((profile.fleetVehicles || []).map(v => v.vehicleCategory).filter(Boolean))],
        fleetVehicles: profile.fleetVehicles,
        warehouseAvailable: profile.warehouseAvailable,
        warehouseType: profile.warehouseType,
        storageCapacityValue: profile.storageCapacityValue,
        storageCapacityUnit: profile.storageCapacityUnit,
        warehouseFacilities: profile.warehouseFacilities,
        warehouseLocations: profile.warehouseLocations,
        // Spec: "Expired rates should not be shown as current" — a rate stays current only
        // while it's marked active AND (no expiry, or expiry is still in the future).
        // Valid from / until dates and profileStatus / submittedAt stay internal — not sent here.
        pricingEntries: (profile.pricingEntries || []).filter(
            (p) => p.status === 'active' && (!p.validUntil || new Date(p.validUntil) >= new Date())
        ).map((p) => ({
            serviceName: p.serviceName, rateType: p.rateType, pricingUnit: p.pricingUnit,
            amount: p.amount, minPrice: p.minPrice, maxPrice: p.maxPrice,
            minimumCharge: p.minimumCharge, minimumQuantityValue: p.minimumQuantityValue, minimumQuantityUnit: p.minimumQuantityUnit,
            includedServices: p.includedServices, excludedExtraCharges: p.excludedExtraCharges, notes: p.notes
        })),
    };
};

// @desc    Public logistics partner directory listing
// @route   GET /api/logistics/listings
// @access  Public
exports.getLogisticsListings = async (req, res) => {
    try {
        const profiles = await LogisticsProfile.find({ profileStatus: 'submitted' })
            .populate('business', 'businessName brandName city state coverImage isVerified approvalStatus')
            .sort({ submittedAt: -1 })
            .limit(100);

        const cards = profiles
            .filter(p => p.business && p.business.approvalStatus !== 'rejected')
            .map(toListingCard)
            .filter(Boolean);

        res.json({ success: true, data: cards });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Public single logistics partner listing (used right after submission too)
// @route   GET /api/logistics/listing/:businessId
// @access  Public
exports.getLogisticsListingByBusiness = async (req, res) => {
    try {
        const profile = await LogisticsProfile.findOne({
            business: req.params.businessId,
            profileStatus: 'submitted'
        }).populate('business', 'businessName brandName city state coverImage isVerified approvalStatus');

        if (!profile || !profile.business || profile.business.approvalStatus === 'rejected') {
            return res.status(404).json({ success: false, error: 'No logistics profile found for this business' });
        }

        res.json({ success: true, data: toListingCard(profile) });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
