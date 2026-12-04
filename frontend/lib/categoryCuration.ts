// Display-layer curation for the public "Explore Categories" directory.
// The database is NOT touched: categories that don't apply to the Indian market are
// hidden here, and commonly used Indian / B2B categories are added on top.

// Categories that are specific to other countries or not used in India.
const EXCLUDE_PATTERNS: RegExp[] = [
    // Foreign / indigenous-population specific
    /aborigin|torres strait|maori|native american|first nations|inuit/i,
    // Christian denominations & Western places of worship (Indian equivalents are kept: temple, mandir, gurudwara, masjid, church)
    /\b(anglican|apostolic|assemblies of god|baptist|calvary chapel|church of christ|church of jesus christ|church of the nazarene|disciples of christ|eastern orthodox|episcopal|evangelical|foursquare|friends church|full gospel|gospel church|greek orthodox|lutheran|mennonite|messianic|methodist|moravian|non-denominational|orthodox church|orthodox synagogue|pentecostal|presbyterian|protestant|quaker|reform synagogue|reformed church|russian orthodox|seventh-day adventist|unitarian|united church|vineyard church|new age church|hispanic church|korean church|deaf church|bible church|abbey|synagogue|cathedral|parish)\b/i,
    // US/UK/AU government & civic offices that don't exist in India
    /\b(county|sheriff|township|borough|medicaid|medicare|veterans?|social security|irs|dmv)\b/i,
    // Not applicable / sensitive in the Indian market
    /\b(cannabis|marijuana|casino|bail bond|pawn shop|adult dvd|adult entertainment|firearm|gun club|gun shop|ammunition)\b/i,
];

// Always keep these even if a pattern above matches.
const KEEP = new Set(["church", "catholic church", "christian church", "church supply store", "post office"]);

// Commonly used categories in the Indian market (B2C local services, retail, B2B / industrial,
// agriculture and professional services). Added only when not already present.
export const INDIAN_MARKET_CATEGORIES: string[] = [
    // Everyday retail & food
    "Kirana Store", "General Store", "Departmental Store", "Sweet Shop", "Mithai Shop", "Halwai", "Namkeen & Snacks Shop",
    "Dhaba", "Tiffin Service", "Chaat Corner", "Pav Bhaji Stall", "Pan Shop", "Dairy & Milk Booth", "Paneer & Dairy Products",
    "Dry Fruits Shop", "Masala & Spices Shop", "Atta Chakki", "Rice Mill", "Oil Mill", "Cloud Kitchen", "Catering Services",
    "Wedding Caterers", "Fruit & Vegetable Shop", "Mandi Vendors", "Poultry & Egg Shop", "Fish & Chicken Shop",
    // Fashion & lifestyle
    "Saree Shop", "Lehenga & Ethnic Wear Store", "Kurti Manufacturers", "Boutique", "Tailor", "Ladies Tailor", "Embroidery Services",
    "Readymade Garments Shop", "Fabric & Cloth Merchants", "School Uniform Suppliers", "Jewellery Shop", "Gold & Silver Jewellers",
    "Artificial Jewellery Shop", "Footwear Shop", "Bag & Luggage Shop", "Optical Shop", "Watch Shop",
    // Home, repairs & services
    "Plumber", "Electrician", "Carpenter", "Painter & Contractor", "Pest Control Services", "RO Water Purifier Service",
    "AC Repair & Services", "Washing Machine Repair", "Refrigerator Repair", "Mobile Repair Shop", "Laptop Repair Services",
    "Inverter & Battery Dealers", "Generator Dealers", "CCTV Installation Services", "Interior Designers", "Modular Kitchen Dealers",
    "Waterproofing Contractors", "Borewell Contractors", "Tent House", "Event Decorators", "DJ & Sound Services", "Mandap Decorators",
    "Packers and Movers", "Courier Services", "Transport Services", "Tempo & Mini Truck Booking", "Cab Services", "Auto Rickshaw Stand",
    "Bike Showroom", "Bike Repair & Service", "Car Accessories Shop", "Tyre Shop", "Puncture Repair Shop", "Car Wash & Detailing",
    "Driving School", "Second Hand Car Dealers", "E-Rickshaw Dealers",
    // Health & wellness
    "Ayurvedic Doctor", "Ayurvedic Clinic", "Homeopathic Doctor", "Unani Clinic", "Naturopathy Centre", "Yoga Classes", "Gym & Fitness Centre",
    "Medical Store", "Chemist & Druggist", "Pathology Lab", "Diagnostic Centre", "Physiotherapy Clinic", "Nursing Home", "Eye Hospital",
    "Dental Clinic", "Skin & Hair Clinic", "Ladies Beauty Parlour", "Gents Salon", "Mehndi Artist", "Spa & Massage Centre",
    // Education
    "Coaching Institute", "IIT-JEE Coaching", "NEET Coaching", "UPSC Coaching", "Bank Exam Coaching", "Computer Training Institute",
    "Spoken English Classes", "Tuition Classes", "Play School", "Nursery School", "Music Classes", "Dance Classes", "Study Abroad Consultants",
    // Professional & financial
    "Chartered Accountant", "Company Secretary", "GST Consultants", "Income Tax Consultants", "Tax Return Filing Services",
    "Company Registration Services", "Trademark Registration Consultants", "Insurance Agent", "LIC Agent", "Mutual Fund Distributors",
    "Loan Providers", "Chit Fund", "Passport Agent", "Visa Consultants", "Notary Public", "Advocate", "Property Dealers", "Real Estate Agents",
    "Architects", "Civil Contractors", "Surveyors", "Digital Marketing Agency", "Web Development Company", "Graphic Designers",
    "Printing Press", "Flex & Banner Printing", "Photo Studio", "Wedding Photographers", "Videographers",
    // IT & software services
    "IT Services", "IT Company", "IT Consulting Services", "Software Development Company", "Custom Software Development", "Website Development Company",
    "Website Designers", "E-commerce Website Development", "Mobile App Development Company", "Android App Developers", "SEO Services", "Social Media Marketing Services",
    "Web Hosting Services", "Domain Registration Services", "Cloud Computing Services", "Cyber Security Services", "ERP Software Company", "CRM Software Company",
    "AI & Machine Learning Services", "Data Analytics Services", "Blockchain Development Company", "SaaS Companies", "UI UX Design Agency", "Software Testing Services",
    "IT Support & AMC Services", "Computer AMC Services", "Networking Services", "Computer Hardware Dealers", "Laptop Dealers", "Computer Sales & Service",
    "BPO & Call Centre Services", "Data Entry Services", "Digital Marketing Training", "Software Training Institute",
    // Religious & cultural
    "Temple", "Mandir", "Gurudwara", "Masjid", "Pandit & Pooja Services", "Astrologer", "Vastu Consultants", "Pooja Samagri Shop", "Agarbatti Manufacturers",
    // Hotels & travel
    "Dharamshala", "Guest House", "Lodge", "Banquet Hall", "Marriage Hall", "Farmhouse for Events", "Travel Agency", "Tour Operators", "Taxi Service",
    // Agriculture
    "Fertilizer Dealers", "Seed Dealers", "Pesticide Dealers", "Tractor Dealers", "Agricultural Equipment Dealers", "Cattle Feed Suppliers",
    "Dairy Farm", "Poultry Farm", "Cold Storage", "Warehouse & Godown", "Organic Farming Products",
    // B2B / industrial (IndiaMART style)
    "Industrial Machinery Manufacturers", "CNC Machine Dealers", "Packaging Machine Manufacturers", "Corrugated Box Manufacturers",
    "Plastic Product Manufacturers", "PVC Pipe Manufacturers", "Steel & Iron Traders", "TMT Bar Dealers", "Cement Dealers", "Building Material Suppliers",
    "Hardware & Sanitary Shop", "Paint Dealers", "Tiles & Marble Dealers", "Plywood & Laminates Dealers", "Electrical Goods Wholesalers",
    "LED Light Manufacturers", "Solar Panel Dealers", "Solar Installation Services", "Industrial Safety Equipment Suppliers", "Fasteners Manufacturers",
    "Valves Manufacturers", "Hydraulic Equipment Suppliers", "Chemical Suppliers", "Textile Manufacturers", "Garment Exporters", "Handicraft Exporters",
    "Medical Equipment Suppliers", "Surgical Instruments Suppliers", "Pharmaceutical Manufacturers", "Pharma Distributors", "Food Processing Machinery",
    "Printing Machinery Dealers", "Lab Instruments Suppliers", "Wholesale Traders", "Importers & Exporters", "Commission Agents",
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function curateCategories(names: string[]): string[] {
    const kept = names.filter((n) => {
        if (KEEP.has(norm(n))) return true;
        return !EXCLUDE_PATTERNS.some((p) => p.test(n));
    });

    const seen = new Set(kept.map(norm));
    for (const extra of INDIAN_MARKET_CATEGORIES) {
        const key = norm(extra);
        if (!seen.has(key)) {
            seen.add(key);
            kept.push(extra);
        }
    }
    return Array.from(new Set(kept)).sort((a, b) => a.localeCompare(b));
}

// Most-used categories in the Indian market, shown first on the Explore Categories page.
// Names match the directory wording so each one links to a real search.
export const POPULAR_CATEGORIES: string[] = [
    "Restaurants", "Hospitals", "Hotels", "Medical Store", "Pharmacy", "Dentists", "Schools", "Coaching Center",
    "Gyms", "Beauty Parlours", "Salons", "Plumbers", "Electricians", "Mobile Phone Dealers", "Car Repair & Services",
    "Real Estate Agents", "Property Dealers", "Banks", "Insurance Agency", "Jewellery Showrooms", "Bakery", "Sweet Shop",
    "Kirana Store", "Grocery Stores", "Supermarket", "Travel Agency", "Taxi Services", "Packers And Movers", "Courier Services",
    "Banquet Halls", "Wedding Photographer", "Interior Designers", "Architects", "Chartered Accountant", "Advocate",
    "IT Services", "Software Development Company", "Website Development Company", "Mobile App Development Company", "Digital Marketing Agency", "SEO Services",
    "Tailor", "Boutique", "Electronics Store", "Hardware Store", "Pathology Lab", "Ayurvedic Doctors", "Homeopathic Doctors",
    "Eye Clinics", "Skin Care Clinics", "Yoga Classes", "Driving School", "Computer Training Institute", "Printing Press",
    "Tent House", "Event Decorators", "Catering Services", "Dhaba", "Tiffin Service", "Cab Services", "Bike Showroom",
    "Tyre Shop", "Car Wash & Detailing", "Furniture Store", "Packaging Machine Manufacturers", "Steel & Iron Traders",
];
