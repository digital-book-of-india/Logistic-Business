// Everyday-app services shown on /services. Only the one-line taglines come from the home page
// phone mockup; extend `description` / `points` with the real product copy when it is ready.
export type DbiService = {
    slug: string;
    name: string;
    tagline: string;
    description: string;
    points: string[];
    // illustration cut from the home page phone mockup (/public/assets/services)
    image: string;
    // edge colour of the illustration, so the image never shows bars when it is fitted whole
    bg: string;
    // CSS gradient (kept as a fallback accent)
    gradient: string;
    // dedicated product page, when there is one (otherwise /services/<slug>)
    href?: string;
};

export const DBI_SERVICES: DbiService[] = [
    {
        slug: "hercare",
        href: "/hercare",
        image: "/assets/services/hercare.webp",
        bg: "#fdeff8",
        name: "Logistics HerCare",
        tagline: "Women's Wellness & Period Tracker",
        description: "Logistics HerCare is a private wellness companion made for women: period tracking, gentle reminders and daily self-care.",
        points: ["Women only", "Period tracker", "Private"],
        gradient: "linear-gradient(135deg, #f472b6, #e11d48)",
    },
    {
        slug: "rakshak",
        href: "/rakshak",
        image: "/assets/services/selfcare-sos.webp",
        bg: "#f4faf9",
        name: "Logistics Rakshak",
        tagline: "One-Tap SOS • Live Location",
        description: "Logistics Rakshak is a personal safety app: one tap sends an SOS with your live location to the people you trust.",
        points: ["One-tap SOS", "Live location", "Trusted contacts"],
        gradient: "linear-gradient(135deg, #f87171, #f97316)",
    },
    {
        slug: "medimate",
        href: "/medimate",
        image: "/assets/services/medicine-reminder.webp",
        bg: "#ebf5fd",
        name: "Logistics MediMate",
        tagline: "Never Miss Your Medicine",
        description: "Logistics MediMate is a private medicine diary for you and your family: schedules, dose history and refill alerts.",
        points: ["Dose tracking", "Refill alerts", "Family profiles"],
        gradient: "linear-gradient(135deg, #38bdf8, #2563eb)",
    },
    {
        slug: "tripkhata",
        href: "/tripkhata",
        image: "/assets/services/travel-expense-slip.webp",
        bg: "#eef1fd",
        name: "Logistics TripKhata",
        tagline: "Split Trip & Group Expenses",
        description: "Logistics TripKhata is a shared ledger for trips and groups: everyone logs expenses and balances are calculated automatically.",
        points: ["Shared expenses", "Auto balances", "Group ledger"],
        gradient: "linear-gradient(135deg, #fbbf24, #f97316)",
    },
    {
        slug: "yaaddilao",
        href: "/yaaddilao",
        image: "/assets/services/yaaddilayo-reminder.webp",
        bg: "#fefaf4",
        name: "Logistics YaadDilao",
        tagline: "Say it. Save it. Get reminded.",
        description: "Logistics YaadDilao is a reminder app that understands Hindi, Hinglish and English. Speak or type, and get reminded on time.",
        points: ["Voice & text", "Hindi • Hinglish", "No sign-up"],
        gradient: "linear-gradient(135deg, #a78bfa, #4f46e5)",
    },
];

export const getService = (slug: string) => DBI_SERVICES.find((s) => s.slug === slug);

// Services that also have a full standalone top-level page (app/<slug>/page.tsx).
// /services/<slug> for these is a thin duplicate: it canonicalises to the standalone page
// and is left out of the sitemap.
export const STANDALONE_SERVICE_SLUGS: string[] = ["hercare", "rakshak", "medimate", "tripkhata", "yaaddilao"];
