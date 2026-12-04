// Quick keyword chips (10-12 per category) shown under the listing filters.
// Matching is by category name (case-insensitive "includes"), most specific first.
const RULES: { match: string; keywords: string[] }[] = [
    { match: "restaurant", keywords: ["Pure veg", "North Indian", "South Indian", "Chinese", "Biryani", "Fine dining", "Family restaurant", "Fast food", "Buffet", "Takeaway", "Home delivery", "Rooftop"] },
    { match: "nightlife", keywords: ["Pubs", "Bars", "Lounge", "Clubs", "Live music", "DJ night", "Rooftop bar", "Karaoke", "Happy hours", "Hookah", "Party venue", "Late night"] },
    { match: "hotels & travel", keywords: ["Hotels", "Resorts", "Guest house", "Travel agency", "Tour packages", "Taxi service", "Car rental", "Visa services", "Flight tickets", "Honeymoon packages", "Budget stay", "Airport transfer"] },
    { match: "hotel", keywords: ["5 star", "4 star", "Budget hotel", "Boutique hotel", "Luxury", "Banquet hall", "Business hotel", "Family rooms", "Airport hotel", "Spa", "Swimming pool", "Free parking"] },
    { match: "religious", keywords: ["Temple", "Mandir", "Gurudwara", "Masjid", "Church", "Ashram", "Pandit", "Pooja services", "Kirtan", "Dharamshala", "Langar", "Prasad"] },
    { match: "home & garden", keywords: ["Interior design", "Modular kitchen", "Furniture", "Carpenter", "Plumber", "Electrician", "Painting", "Gardening", "Pest control", "Home appliances", "Curtains", "Waterproofing"] },
    { match: "auto service", keywords: ["Car repair", "Bike repair", "Car wash", "Denting painting", "Tyres", "Battery", "Car AC", "Service centre", "Spare parts", "Towing", "Accessories", "Car insurance"] },
    { match: "health", keywords: ["Hospital", "Clinic", "Dentist", "Skin care", "Salon", "Spa", "Gym", "Yoga", "Ayurveda", "Pharmacy", "Pathology lab", "Physiotherapy"] },
    { match: "education", keywords: ["Schools", "Coaching", "Colleges", "Tuition", "Computer classes", "Spoken English", "IIT JEE", "NEET", "UPSC", "Play school", "Music classes", "Study abroad"] },
    { match: "professional", keywords: ["Chartered accountant", "Lawyer", "GST filing", "Tax consultant", "Architect", "Company registration", "Digital marketing", "Web development", "IT services", "HR consultant", "Notary", "Business consultant"] },
    { match: "software", keywords: ["Web development", "App development", "ERP", "CRM", "Cloud", "AI services", "Cyber security", "SEO", "UI UX", "SaaS", "IT support", "Data analytics"] },
    { match: "event", keywords: ["Wedding planner", "Caterers", "Decorators", "DJ", "Photographers", "Banquet hall", "Tent house", "Mehendi artist", "Makeup artist", "Birthday party", "Corporate events", "Florist"] },
    { match: "financial", keywords: ["Bank", "Loans", "Insurance", "Mutual funds", "Home loan", "Credit card", "Tax filing", "Chit fund", "Forex", "Stock broker", "Gold loan", "Accountant"] },
    { match: "arts", keywords: ["Cinema", "Theatre", "Art gallery", "Museum", "Dance classes", "Music classes", "Live shows", "Comedy", "Amusement park", "Gaming zone", "Photography", "Handicrafts"] },
    { match: "local services", keywords: ["Plumber", "Electrician", "Laundry", "Dry cleaning", "Tailor", "Courier", "Packers and movers", "Pest control", "AC repair", "Mobile repair", "Locksmith", "Cleaning services"] },
    { match: "public services", keywords: ["Police station", "Post office", "Municipal office", "Passport office", "Court", "Fire station", "Electricity office", "Water supply", "Aadhaar centre", "Tehsil", "Government school", "Railway"] },
    { match: "real estate", keywords: ["Property dealer", "Flats", "Plots", "Commercial space", "Rent", "PG", "Builder", "Home loan", "Interior", "Society", "Villa", "Office space"] },
    { match: "shopping", keywords: ["Clothing", "Footwear", "Electronics", "Jewellery", "Supermarket", "Grocery", "Gift shop", "Books", "Furniture", "Mobile store", "Sports goods", "Toys"] },
    { match: "travel & active", keywords: ["Gym", "Yoga", "Trekking", "Adventure sports", "Swimming", "Cricket academy", "Tour operator", "Camping", "Cycling", "Zumba", "Fitness trainer", "Sports club"] },
    { match: "reservation", keywords: ["Train tickets", "Bus tickets", "Flight tickets", "Hotel booking", "Table booking", "Cab booking", "Movie tickets", "Event tickets", "Doctor appointment", "Spa booking", "Tour booking", "Salon appointment"] },
    { match: "pets", keywords: ["Pet shop", "Vet clinic", "Dog training", "Pet grooming", "Pet boarding", "Pet food", "Aquarium", "Dog breeders", "Cat food", "Pet accessories", "Bird shop", "Pet adoption"] },
    { match: "mass media", keywords: ["News channel", "Newspaper", "Radio", "Advertising agency", "Printing press", "Flex printing", "Video production", "Digital media", "Magazine", "Outdoor advertising", "PR agency", "Content writing"] },
    { match: "more activities", keywords: ["Gaming zone", "Escape room", "Bowling", "Kids play area", "Workshops", "Hobby classes", "Pottery", "Painting class", "Dance", "Music", "Craft", "Community events"] },
];

const GENERIC = ["Top rated", "Open now", "Verified", "Home delivery", "Budget friendly", "Premium", "24 hours", "Family friendly", "Online booking", "Free parking"];

export function keywordsForCategory(category: string): string[] {
    const c = category.toLowerCase();
    const hit = RULES.find((r) => c.includes(r.match));
    return hit ? hit.keywords : category ? GENERIC : [];
}
