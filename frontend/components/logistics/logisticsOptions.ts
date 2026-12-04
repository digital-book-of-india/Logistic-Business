// Option lists taken verbatim from the Pincode Partner Logistics Forms & Pricing Specification
// (Sections A-G). Kept as plain data so the form stays easy to keep in sync with
// the spec, and so the public listing card can render the same labels back.

export const SERVICE_CATEGORIES: { category: string; options: string[] }[] = [
    {
        category: "Transportation & freight",
        options: [
            "Road transportation", "Full Truck Load (FTL)", "Part Truck Load (PTL)", "Air freight",
            "Rail freight", "Sea freight", "Domestic freight", "International freight",
            "Container transportation", "Heavy / ODC cargo", "Project cargo"
        ]
    },
    {
        category: "Courier & parcel",
        options: [
            "Document courier", "Parcel delivery", "Bulk courier", "Domestic courier",
            "International courier", "E-commerce logistics", "B2B delivery", "B2C delivery",
            "COD delivery", "Hyperlocal delivery"
        ]
    },
    {
        category: "Door-to-door & delivery",
        options: [
            "Door-to-door delivery", "Pickup and delivery", "First-mile delivery", "Middle-mile transportation",
            "Last-mile delivery", "Same-day delivery", "Next-day delivery", "Express delivery",
            "Scheduled delivery", "Reverse pickup / returns", "Door-to-port", "Door-to-warehouse"
        ]
    },
    {
        category: "Packers & movers",
        options: [
            "Household shifting", "Office relocation", "Industrial shifting", "Car transportation",
            "Bike transportation", "Furniture moving", "Packing", "Unpacking", "Loading", "Unloading"
        ]
    },
    {
        category: "Warehousing & supply chain",
        options: [
            "Warehousing", "Storage and distribution", "Fulfilment", "Inventory management",
            "Cold storage", "Bonded warehouse", "Cross-docking", "3PL", "4PL", "Supply chain management"
        ]
    },
    {
        category: "Specialised cargo",
        options: [
            "Refrigerated transport / cold chain", "Perishable goods", "Pharmaceutical logistics", "Electronics",
            "Automobile logistics", "Heavy machinery", "Hazardous goods (only with applicable licences)",
            "Fragile cargo", "Import/export handling", "Customs clearance", "Cargo handling"
        ]
    }
];

export const MODES_SUPPORTED = ["Road", "Air", "Rail", "Sea", "Multimodal"];

export const OPERATING_MODELS = [
    "Own fleet", "Attached / third-party fleet", "Own + attached fleet",
    "Broker / aggregator", "Freight forwarder", "Courier network", "Not applicable"
];

export const SHIPMENT_TYPES = ["FTL", "PTL", "Parcel", "Single item", "Bulk cargo", "Container", "Palletised cargo", "Project cargo"];

export const SERVICE_COVERAGE = ["Local city", "Within state", "Inter-state", "Pan India", "International"];

export const FREQUENCIES = ["Daily", "Weekly", "Occasional", "On-request"];

export const VEHICLE_CATEGORIES = [
    "Two-wheeler", "Three-wheeler", "Mini pickup", "Tata Ace / mini truck", "Pickup", "LCV",
    "14-ft truck", "17-ft truck", "19-ft truck", "20-ft truck", "22-ft truck", "24-ft truck",
    "32-ft multi-axle truck", "Trailer", "Container truck", "Refrigerated truck", "Tanker", "Flatbed", "Other"
];

export const VEHICLE_BODY_TYPES = [
    "Open body", "Closed body", "Container", "Trailer", "Flatbed", "Refrigerated / reefer", "Insulated", "Tanker", "Other"
];

export const VEHICLE_AVAILABILITY = ["Available now", "Usually available", "On request", "Limited availability"];

export const SPECIAL_CAPABILITIES = [
    "GPS", "Hydraulic lift", "Tail lift", "Loading ramp", "Temperature control",
    "Air suspension", "Fragile cargo handling", "Lockable cargo body"
];

export const CARGO_TYPES = [
    "General goods", "Electronics", "TVs / appliances", "Furniture", "FMCG", "Food / perishables",
    "Fruits / vegetables", "Pharmaceuticals", "Industrial goods", "Construction material", "Cement / steel",
    "Heavy machinery", "Automobiles", "Fragile goods", "Temperature-sensitive goods", "Documents / parcels",
    "Hazardous goods (licence verification required)", "Other"
];

export const HANDLING_CAPABILITIES = [
    "Fragile handling", "Palletised cargo", "Stackable cartons", "Non-stackable cargo", "Oversized cargo",
    "Heavy lifting", "Temperature-controlled", "High-value cargo", "Secure / sealed transport"
];

export const PICKUP_SERVICE_OPTIONS = ["Doorstep pickup", "Business / factory pickup", "Warehouse pickup", "Port / airport pickup", "Customer drop-off only"];
export const DELIVERY_SERVICE_OPTIONS = ["Doorstep delivery", "Business / factory delivery", "Warehouse delivery", "Port / airport delivery", "Pickup-point delivery"];
export const PACKING_SERVICE_OPTIONS = ["Provided", "Not provided", "Third-party arrangement"];
export const LOADING_UNLOADING_OPTIONS = ["Loading included", "Unloading included", "Both", "Not provided", "Extra charge"];
export const INSTALLATION_OPTIONS = ["Available", "Not available", "Third-party arrangement"];
export const PROOF_OF_DELIVERY_OPTIONS = ["OTP", "Signature", "Photo", "E-POD", "Not available"];
export const TRACKING_OPTIONS = ["Live GPS", "Tracking link", "Status updates", "Phone / WhatsApp updates", "Not available"];
export const INSURANCE_OPTIONS = ["Transit insurance available", "Not available", "Customer-arranged only"];

export const WAREHOUSE_TYPES = ["General", "Fulfilment centre", "Cold storage", "Bonded", "Hazardous-material certified", "Other"];
export const WAREHOUSE_FACILITIES = ["Loading dock", "CCTV", "Fire safety", "Racking", "Temperature control", "Inventory system", "24x7 access"];
export const STORAGE_CAPACITY_UNITS = ["sq ft", "sq m", "pallet positions", "tonnes"];

export const RATE_TYPES = ["Fixed price", "Starting from", "Price range", "Get quotation"] as const;

export const PRICING_UNITS = [
    "Per km", "Per kg", "Per tonne", "Per trip", "Per shipment", "Per parcel", "Per item", "Per vehicle",
    "Per hour", "Per day", "Per month", "Per pallet", "Per container", "Per cubic foot", "Per cubic metre",
    "Per route", "Fixed project price"
];

export const INCLUDED_SERVICES_OPTIONS = ["Pickup", "Delivery", "Packing", "Loading", "Unloading", "Toll", "Fuel", "Insurance", "Tracking", "Taxes", "Other"];
export const EXCLUDED_CHARGES_OPTIONS = ["Toll", "Fuel surcharge", "Waiting", "Loading/unloading", "Packing", "Remote-area surcharge", "Insurance", "GST", "Other"];

// Only these service categories require the vehicle/fleet section (Section C)
export const ROAD_TRANSPORT_TRIGGER_SERVICES = [
    "Road transportation", "Full Truck Load (FTL)", "Part Truck Load (PTL)", "Container transportation",
    "Heavy / ODC cargo", "Project cargo", "Household shifting", "Office relocation", "Industrial shifting",
    "Car transportation", "Bike transportation", "Furniture moving", "Last-mile delivery", "Hyperlocal delivery"
];

export type LogisticsVehicle = {
    vehicleCategory: string;
    bodyType: string;
    numberOfVehicles: string;
    payloadValue: string;
    payloadUnit: 'kg' | 'tonnes';
    length: string;
    width: string;
    height: string;
    dimensionUnit: 'cm' | 'ft' | 'm';
    loadingVolume: string;
    volumeUnit: 'cu ft' | 'm3';
    availability: string;
    specialCapabilities: string[];
};

export type LogisticsRoute = {
    fromCity: string;
    fromState: string;
    fromPincode: string;
    toCity: string;
    toState: string;
    toPincode: string;
    frequency: string;
};

export type LogisticsWarehouseLocation = { city: string; state: string; pincode: string };

export type LogisticsPricingEntry = {
    serviceName: string;
    rateType: typeof RATE_TYPES[number];
    pricingUnit: string;
    amount: string;
    minPrice: string;
    maxPrice: string;
    minimumCharge: string;
    minimumQuantityValue: string;
    minimumQuantityUnit: string;
    routeApplicability: { anyRoute: boolean; originCity: string; destinationCity: string };
    vehicleApplicability: { anyVehicle: boolean; vehicleCategory: string };
    includedServices: string[];
    excludedExtraCharges: string[];
    validFrom: string;
    validUntil: string;
    notes: string;
    status: 'active' | 'unavailable';
};

export type LogisticsProfileFormData = {
    servicesOffered: string[];
    otherService: string;
    modesSupported: string[];
    operatingModel: string;
    shipmentTypeAccepted: string[];
    serviceCoverage: string[];
    internationalCoverage: {
        countries: string[];
        exportSupport: boolean;
        importSupport: boolean;
        crossBorder: boolean;
        customsSupport: boolean;
    };
    routes: LogisticsRoute[];
    fleetVehicles: LogisticsVehicle[];
    cargoTypesHandled: string[];
    handlingCapability: string[];
    restrictions: string;
    pickupService: string;
    deliveryService: string;
    doorToDoorService: boolean;
    doorToDoorAreas: string;
    packingService: string;
    loadingUnloading: string[];
    installationAssembly: string;
    proofOfDelivery: string[];
    tracking: string[];
    insurance: string;
    codAvailable: boolean;
    reverseLogisticsAvailable: boolean;
    warehouseAvailable: boolean;
    warehouseType: string[];
    storageCapacityValue: string;
    storageCapacityUnit: string;
    warehouseFacilities: string[];
    warehouseLocations: LogisticsWarehouseLocation[];
    pricingEntries: LogisticsPricingEntry[];
};

export const emptyVehicle = (): LogisticsVehicle => ({
    vehicleCategory: '', bodyType: '', numberOfVehicles: '', payloadValue: '', payloadUnit: 'kg',
    length: '', width: '', height: '', dimensionUnit: 'ft', loadingVolume: '', volumeUnit: 'cu ft',
    availability: 'Usually available', specialCapabilities: []
});

export const emptyRoute = (): LogisticsRoute => ({
    fromCity: '', fromState: '', fromPincode: '', toCity: '', toState: '', toPincode: '', frequency: 'On-request'
});

export const emptyWarehouseLocation = (): LogisticsWarehouseLocation => ({ city: '', state: '', pincode: '' });

export const emptyPricingEntry = (): LogisticsPricingEntry => ({
    serviceName: '', rateType: 'Get quotation', pricingUnit: '', amount: '', minPrice: '', maxPrice: '',
    minimumCharge: '', minimumQuantityValue: '', minimumQuantityUnit: '',
    routeApplicability: { anyRoute: true, originCity: '', destinationCity: '' },
    vehicleApplicability: { anyVehicle: true, vehicleCategory: '' },
    includedServices: [], excludedExtraCharges: [], validFrom: '', validUntil: '', notes: '', status: 'active'
});

export const emptyLogisticsProfile = (): LogisticsProfileFormData => ({
    servicesOffered: [],
    otherService: '',
    modesSupported: [],
    operatingModel: '',
    shipmentTypeAccepted: [],
    serviceCoverage: [],
    internationalCoverage: { countries: [], exportSupport: false, importSupport: false, crossBorder: false, customsSupport: false },
    routes: [],
    fleetVehicles: [],
    cargoTypesHandled: [],
    handlingCapability: [],
    restrictions: '',
    pickupService: '',
    deliveryService: '',
    doorToDoorService: false,
    doorToDoorAreas: '',
    packingService: 'Not provided',
    loadingUnloading: [],
    installationAssembly: 'Not available',
    proofOfDelivery: [],
    tracking: [],
    insurance: 'Not available',
    codAvailable: false,
    reverseLogisticsAvailable: false,
    warehouseAvailable: false,
    warehouseType: [],
    storageCapacityValue: '',
    storageCapacityUnit: '',
    warehouseFacilities: [],
    warehouseLocations: [],
    pricingEntries: []
});
