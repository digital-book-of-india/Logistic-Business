export interface FunnelOption {
    label: string;
    icon: string;
    color: string;
}

export interface FunnelStep {
    _id: string;
    question: string;
    options: FunnelOption[];
}

export const QUESTION_DIRECTORY: Record<string, FunnelStep[]> = {
    // --- UPCOMING CATEGORIES ---
    "Grow Your Existing Business": [
        {
            _id: "growth_1",
            question: "What is your primary goal for growth?",
            options: [
                { label: "Increase Daily Sales", icon: "TrendingUp", color: "from-blue-500 to-cyan-400" },
                { label: "Expand to New Cities", icon: "Globe", color: "from-purple-500 to-pink-500" },
                { label: "Build Brand Awareness", icon: "Megaphone", color: "from-emerald-500 to-teal-400" },
                { label: "Automate Operations", icon: "Cpu", color: "from-amber-500 to-orange-400" }
            ]
        },
        {
            _id: "growth_2",
            question: "Where do you face the most friction?",
            options: [
                { label: "Marketing & Reach", icon: "Target", color: "from-rose-500 to-orange-400" },
                { label: "Customer Retention", icon: "Users", color: "from-indigo-500 to-blue-400" },
                { label: "High Operational Costs", icon: "DollarSign", color: "from-green-500 to-emerald-400" },
                { label: "Technical Limitations", icon: "Database", color: "from-slate-500 to-slate-400" }
            ]
        },
        {
            _id: "growth_3",
            question: "What is your current digital presence level?",
            options: [
                { label: "No Digital Presence", icon: "Circle", color: "from-slate-400 to-slate-500" },
                { label: "Basic (Social Media/GMB)", icon: "Layout", color: "from-blue-400 to-blue-500" },
                { label: "Intermediate (Website/SEO)", icon: "Globe", color: "from-purple-400 to-purple-600" },
                { label: "Advanced (E-commerce/Ads)", icon: "Zap", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "growth_4",
            question: "How much can you invest in growth monthly?",
            options: [
                { label: "Under ₹10,000", icon: "Wallet", color: "from-emerald-400 to-green-500" },
                { label: "₹10,000 - ₹50,000", icon: "CreditCard", color: "from-blue-400 to-blue-600" },
                { label: "₹50,000 - ₹2 Lakhs", icon: "Building2", color: "from-purple-500 to-indigo-600" },
                { label: "Custom / High Budget", icon: "TrendingUp", color: "from-amber-500 to-rose-600" }
            ]
        },
        {
            _id: "growth_5",
            question: "What is your target timeline for results?",
            options: [
                { label: "Immediate (1 Month)", icon: "Zap", color: "from-orange-400 to-red-500" },
                { label: "Short Term (3 Months)", icon: "TrendingUp", color: "from-blue-400 to-cyan-500" },
                { label: "Medium Term (6 Months)", icon: "CalendarClock", color: "from-indigo-400 to-purple-500" },
                { label: "Long Term Strategy", icon: "Target", color: "from-emerald-400 to-teal-500" }
            ]
        }
    ],
    "Start Ready To Kick Start Business": [
        {
            _id: "startup_1",
            question: "What stage is your startup in?",
            options: [
                { label: "Ideation Phase", icon: "Sparkles", color: "from-yellow-400 to-orange-500" },
                { label: "MVP (Product Ready)", icon: "Rocket", color: "from-blue-500 to-indigo-600" },
                { label: "Ready to Scale", icon: "TrendingUp", color: "from-emerald-400 to-teal-600" },
                { label: "Looking for Funding", icon: "DollarSign", color: "from-pink-500 to-rose-600" }
            ]
        },
        {
            _id: "startup_2",
            question: "What support do you need most?",
            options: [
                { label: "Legal & Compliance", icon: "Shield", color: "from-slate-600 to-slate-800" },
                { label: "Market Research", icon: "Search", color: "from-cyan-400 to-blue-500" },
                { label: "Technical Team", icon: "Cpu", color: "from-purple-500 to-indigo-500" },
                { label: "Initial Customer Base", icon: "Users", color: "from-green-400 to-emerald-600" }
            ]
        },
        {
            _id: "startup_3",
            question: "Which industry are you targeting?",
            options: [
                { label: "Retail / E-commerce", icon: "ShoppingCart", color: "from-blue-500 to-indigo-500" },
                { label: "Tech / Software", icon: "Cpu", color: "from-slate-700 to-slate-900" },
                { label: "Food / Hospitality", icon: "Utensils", color: "from-orange-400 to-red-500" },
                { label: "Services / Others", icon: "Briefcase", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "startup_4",
            question: "Do you have a registered legal entity?",
            options: [
                { label: "Not Yet", icon: "X", color: "from-rose-400 to-red-500" },
                { label: "Sole Proprietorship", icon: "User", color: "from-blue-400 to-blue-600" },
                { label: "LLP / Private Limited", icon: "Building2", color: "from-purple-500 to-indigo-600" },
                { label: "In Process", icon: "Loader2", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "startup_5",
            question: "What is your primary funding source?",
            options: [
                { label: "Self Funded / Bootstrapped", icon: "Wallet", color: "from-emerald-500 to-green-600" },
                { label: "Friends & Family", icon: "Users", color: "from-blue-400 to-cyan-500" },
                { label: "Looking for Angels/VCs", icon: "TrendingUp", color: "from-purple-500 to-pink-500" },
                { label: "Government Schemes", icon: "Building", color: "from-amber-500 to-orange-600" }
            ]
        }
    ],
    "Pre-Book(Anything)": [
        {
            _id: "book_1",
            question: "What type of inventory do you handle?",
            options: [
                { label: "Physical Products", icon: "Package", color: "from-amber-500 to-orange-600" },
                { label: "Service Appointments", icon: "CalendarClock", color: "from-blue-400 to-indigo-500" },
                { label: "Digital Assets", icon: "Cloud", color: "from-cyan-400 to-blue-600" },
                { label: "Event Tickets", icon: "Gift", color: "from-pink-500 to-purple-600" }
            ]
        },
        {
            _id: "book_2",
            question: "What's your biggest booking challenge?",
            options: [
                { label: "No-shows/Cancellations", icon: "X", color: "from-rose-500 to-red-600" },
                { label: "Double Bookings", icon: "Layers", color: "from-orange-400 to-amber-500" },
                { label: "Payment Collection", icon: "CreditCard", color: "from-emerald-500 to-green-600" },
                { label: "Manual Management", icon: "User", color: "from-slate-400 to-slate-600" }
            ]
        },
        {
            _id: "book_3",
            question: "How do you currently take bookings?",
            options: [
                { label: "Phone Calls / WhatsApp", icon: "Phone", color: "from-green-500 to-emerald-600" },
                { label: "Manual Registers", icon: "File", color: "from-amber-400 to-orange-500" },
                { label: "Basic Online Form", icon: "Layout", color: "from-blue-400 to-blue-600" },
                { label: "No system yet", icon: "Circle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "book_4",
            question: "Preferred customer notification method?",
            options: [
                { label: "WhatsApp Alerts", icon: "MessageCircle", color: "from-emerald-400 to-green-600" },
                { label: "SMS Notifications", icon: "Mail", color: "from-blue-400 to-indigo-500" },
                { label: "Email Confirmation", icon: "Mail", color: "from-purple-400 to-pink-500" },
                { label: "Push Notifications", icon: "Bell", color: "from-orange-400 to-rose-500" }
            ]
        },
        {
            _id: "book_5",
            question: "Estimated daily booking volume?",
            options: [
                { label: "Low (1-10)", icon: "TrendingDown", color: "from-slate-400 to-slate-600" },
                { label: "Moderate (10-50)", icon: "BarChart3", color: "from-blue-400 to-cyan-500" },
                { label: "High (50-200)", icon: "TrendingUp", color: "from-purple-400 to-indigo-500" },
                { label: "Enterprise (200+)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        }
    ],
    "Sale In Your Zone": [
        {
            _id: "local_1",
            question: "What is your target neighborhood type?",
            options: [
                { label: "Residential Society", icon: "Home", color: "from-blue-400 to-indigo-500" },
                { label: "Commercial Hub", icon: "Building2", color: "from-slate-500 to-slate-700" },
                { label: "Educational Zone", icon: "GraduationCap", color: "from-emerald-400 to-teal-500" },
                { label: "Industrial Area", icon: "Cpu", color: "from-orange-400 to-amber-600" }
            ]
        },
        {
            _id: "local_2",
            question: "How do you currently reach locals?",
            options: [
                { label: "Pamphlets/Offline", icon: "File", color: "from-amber-400 to-orange-500" },
                { label: "Social Media Groups", icon: "Users", color: "from-blue-500 to-blue-700" },
                { label: "Word of Mouth", icon: "Smile", color: "from-pink-400 to-rose-500" },
                { label: "No Active Marketing", icon: "MoreHorizontal", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "local_3",
            question: "Can you provide door-step delivery?",
            options: [
                { label: "Yes, fully capable", icon: "Truck", color: "from-emerald-500 to-green-600" },
                { label: "Limited range only", icon: "MapPin", color: "from-blue-400 to-cyan-500" },
                { label: "Need delivery partner", icon: "Handshake", color: "from-amber-500 to-orange-600" },
                { label: "Store-pickup only", icon: "Store", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "local_4",
            question: "What's the competition level in your zone?",
            options: [
                { label: "Low (Monopoly)", icon: "Target", color: "from-emerald-400 to-teal-500" },
                { label: "Moderate (3-5 competitors)", icon: "Users", color: "from-blue-400 to-indigo-500" },
                { label: "High (Crowded market)", icon: "BarChart3", color: "from-orange-400 to-rose-500" },
                { label: "Intense (Price wars)", icon: "Zap", color: "from-rose-600 to-red-800" }
            ]
        },
        {
            _id: "local_5",
            question: "Main focus for local sales?",
            options: [
                { label: "Acquiring New Leads", icon: "Target", color: "from-blue-500 to-cyan-400" },
                { label: "Customer Loyalty", icon: "Heart", color: "from-pink-500 to-rose-500" },
                { label: "Increasing Order Value", icon: "TrendingUp", color: "from-emerald-500 to-teal-500" },
                { label: "Clearing Inventory", icon: "Package", color: "from-amber-500 to-orange-500" }
            ]
        }
    ],
    "Live Route Guide": [
        {
            _id: "logistics_1",
            question: "What is your primary delivery mode?",
            options: [
                { label: "Two-Wheelers", icon: "Navigation", color: "from-blue-400 to-cyan-500" },
                { label: "Light Commercial (Vans)", icon: "Truck", color: "from-emerald-500 to-teal-600" },
                { label: "Heavy Logistics", icon: "Layers", color: "from-slate-600 to-slate-800" },
                { label: "Self-Pickup Model", icon: "MapPin", color: "from-orange-400 to-amber-500" }
            ]
        },
        {
            _id: "logistics_2",
            question: "What is your main routing pain point?",
            options: [
                { label: "High Fuel Costs", icon: "DollarSign", color: "from-rose-500 to-red-600" },
                { label: "Delayed Deliveries", icon: "CalendarClock", color: "from-amber-500 to-orange-600" },
                { label: "Lack of Real-time Tracking", icon: "Map", color: "from-blue-500 to-indigo-600" },
                { label: "Poor Route Optimization", icon: "Route", color: "from-emerald-500 to-green-600" }
            ]
        },
        {
            _id: "logistics_3",
            question: "How many vehicles do you manage?",
            options: [
                { label: "1 - 5 Vehicles", icon: "Truck", color: "from-slate-400 to-slate-600" },
                { label: "6 - 20 Vehicles", icon: "Truck", color: "from-blue-400 to-indigo-500" },
                { label: "21 - 100 Vehicles", icon: "Truck", color: "from-purple-500 to-purple-700" },
                { label: "100+ (Fleet Owner)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "logistics_4",
            question: "Target geographical coverage?",
            options: [
                { label: "Intra-City (Local)", icon: "MapPin", color: "from-blue-400 to-cyan-500" },
                { label: "Inter-City (Regional)", icon: "Map", color: "from-emerald-400 to-green-600" },
                { label: "Pan India (National)", icon: "Globe", color: "from-indigo-500 to-purple-600" },
                { label: "Hyperlocal (Sub-3KM)", icon: "Target", color: "from-orange-400 to-rose-500" }
            ]
        },
        {
            _id: "logistics_5",
            question: "Importance of live tracking?",
            options: [
                { label: "Critical (For Customers)", icon: "Users", color: "from-blue-500 to-indigo-600" },
                { label: "Operational (For Management)", icon: "Cpu", color: "from-slate-600 to-slate-800" },
                { label: "Legal/Compliance Need", icon: "Shield", color: "from-emerald-500 to-teal-600" },
                { label: "Bonus Feature", icon: "Sparkles", color: "from-amber-400 to-orange-500" }
            ]
        }
    ],
    "Education Gallery": [
        {
            _id: "edu_1",
            question: "What is your target audience?",
            options: [
                { label: "K-12 Students", icon: "BookOpen", color: "from-blue-400 to-indigo-500" },
                { label: "Job Seekers", icon: "Briefcase", color: "from-emerald-400 to-teal-500" },
                { label: "Working Professionals", icon: "TrendingUp", color: "from-purple-500 to-pink-500" },
                { label: "Hobbyists", icon: "Smile", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "edu_2",
            question: "What type of content do you offer?",
            options: [
                { label: "Video Courses", icon: "Film", color: "from-rose-500 to-red-600" },
                { label: "Live Workshops", icon: "Monitor", color: "from-blue-500 to-cyan-500" },
                { label: "E-books/Study Material", icon: "File", color: "from-amber-500 to-orange-600" },
                { label: "Certification Programs", icon: "Award", color: "from-emerald-500 to-green-600" }
            ]
        },
        {
            _id: "edu_3",
            question: "Primary monetization model?",
            options: [
                { label: "One-time Purchase", icon: "ShoppingCart", color: "from-blue-500 to-indigo-600" },
                { label: "Monthly Subscription", icon: "CalendarClock", color: "from-purple-500 to-pink-600" },
                { label: "Freemium / Ad-supported", icon: "Megaphone", color: "from-emerald-500 to-teal-600" },
                { label: "Free / Community Service", icon: "Heart", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "edu_4",
            question: "Level of interactivity needed?",
            options: [
                { label: "Passive Reading/Viewing", icon: "BookOpen", color: "from-slate-400 to-slate-600" },
                { label: "Quizzes & Assessments", icon: "Target", color: "from-blue-400 to-cyan-500" },
                { label: "Live Chat / Mentorship", icon: "MessageCircle", color: "from-purple-400 to-indigo-500" },
                { label: "Gamified Experience", icon: "Sparkles", color: "from-orange-400 to-red-500" }
            ]
        },
        {
            _id: "edu_5",
            question: "Goal for your students?",
            options: [
                { label: "Skill Certification", icon: "Award", color: "from-emerald-500 to-green-600" },
                { label: "Job Placement", icon: "Briefcase", color: "from-blue-500 to-indigo-600" },
                { label: "Academic Excellence", icon: "GraduationCap", color: "from-purple-500 to-pink-500" },
                { label: "Self Improvement", icon: "Smile", color: "from-amber-400 to-orange-500" }
            ]
        }
    ],
    "Gem Tenders Info": [
        {
            _id: "tender_1",
            question: "Is your business registered on GeM?",
            options: [
                { label: "Yes, fully registered", icon: "CheckCircle2", color: "from-emerald-500 to-green-600" },
                { label: "Started registration", icon: "Loader2", color: "from-blue-400 to-indigo-500" },
                { label: "No, need assistance", icon: "Handshake", color: "from-amber-400 to-orange-500" },
                { label: "Just exploring info", icon: "Search", color: "from-slate-400 to-slate-600" }
            ]
        },
        {
            _id: "tender_2",
            question: "What's your primary category?",
            options: [
                { label: "Product Supply", icon: "Package", color: "from-blue-500 to-cyan-500" },
                { label: "Service Provider", icon: "Briefcase", color: "from-purple-500 to-indigo-500" },
                { label: "Manufacturing", icon: "Building", color: "from-slate-600 to-slate-800" },
                { label: "Construction/Infra", icon: "Building2", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "tender_3",
            question: "Target average tender value?",
            options: [
                { label: "Small (Under ₹5 Lakhs)", icon: "DollarSign", color: "from-slate-400 to-slate-600" },
                { label: "Medium (₹5 - ₹50 Lakhs)", icon: "DollarSign", color: "from-blue-400 to-indigo-500" },
                { label: "Large (₹50 Lakhs - ₹5 Cr)", icon: "DollarSign", color: "from-purple-500 to-pink-500" },
                { label: "Mega Projects (₹5 Cr+)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "tender_4",
            question: "Current compliance readiness?",
            options: [
                { label: "All Docs Ready (KYC, ITR)", icon: "FileCheck", color: "from-emerald-500 to-green-600" },
                { label: "Partial Docs", icon: "File", color: "from-blue-400 to-cyan-500" },
                { label: "Need Audit / Prep", icon: "Search", color: "from-amber-400 to-orange-500" },
                { label: "Brand New Entity", icon: "Sparkles", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "tender_5",
            question: "Primary goal for GeM/Tenders?",
            options: [
                { label: "Steady Govt. Revenue", icon: "TrendingUp", color: "from-blue-500 to-indigo-600" },
                { label: "Clear Surplus Stock", icon: "Package", color: "from-orange-400 to-rose-500" },
                { label: "Build Brand Authority", icon: "Award", color: "from-purple-500 to-pink-500" },
                { label: "Regional Expansion", icon: "Globe", color: "from-emerald-500 to-teal-600" }
            ]
        }
    ],
    "Govt. Contractual Job Openings": [
        {
            _id: "jobs_1",
            question: "What is your qualification level?",
            options: [
                { label: "High School / Diploma", icon: "GraduationCap", color: "from-blue-400 to-blue-600" },
                { label: "Graduate / Post-Grad", icon: "Award", color: "from-purple-500 to-pink-500" },
                { label: "Technical / IT Expert", icon: "Cpu", color: "from-emerald-500 to-teal-600" },
                { label: "Ex-Serviceman", icon: "Shield", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "jobs_2",
            question: "Preferred job location?",
            options: [
                { label: "Within my Home State", icon: "MapPin", color: "from-rose-500 to-red-600" },
                { label: "Pan India (Metros)", icon: "Globe", color: "from-blue-500 to-indigo-600" },
                { label: "Remote/Hybrid Work", icon: "Monitor", color: "from-cyan-400 to-blue-500" },
                { label: "No preference", icon: "Target", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "jobs_3",
            question: "Primary skill specialization?",
            options: [
                { label: "Admin / Clerical", icon: "File", color: "from-blue-400 to-indigo-500" },
                { label: "Technical / Engineering", icon: "Cpu", color: "from-slate-700 to-slate-900" },
                { label: "Medical / Health", icon: "Heart", color: "from-rose-400 to-red-500" },
                { label: "Security / Defense", icon: "Shield", color: "from-slate-800 to-black" }
            ]
        },
        {
            _id: "jobs_4",
            question: "Years of professional experience?",
            options: [
                { label: "Fresher (0 Years)", icon: "Sparkles", color: "from-emerald-400 to-teal-500" },
                { label: "Junior (1-3 Years)", icon: "User", color: "from-blue-400 to-cyan-500" },
                { label: "Experienced (3-10 Years)", icon: "TrendingUp", color: "from-purple-500 to-indigo-600" },
                { label: "Expert (10+ Years)", icon: "Award", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "jobs_5",
            question: "Expected monthly salary range?",
            options: [
                { label: "₹20,000 - ₹40,000", icon: "Wallet", color: "from-slate-400 to-slate-600" },
                { label: "₹40,000 - ₹80,000", icon: "DollarSign", color: "from-blue-400 to-indigo-500" },
                { label: "₹80,000 - ₹1.5 Lakhs", icon: "DollarSign", color: "from-purple-500 to-pink-500" },
                { label: "₹1.5 Lakhs+", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        }
    ],
    "Earning Options": [
        {
            _id: "earn_1",
            question: "How do you want to earn?",
            options: [
                { label: "Referral Commission", icon: "Users", color: "from-blue-500 to-indigo-600" },
                { label: "Direct Sales/Reselling", icon: "ShoppingCart", color: "from-emerald-500 to-teal-600" },
                { label: "Platform Partnering", icon: "Handshake", color: "from-amber-500 to-orange-600" },
                { label: "Content Monetization", icon: "Film", color: "from-pink-500 to-rose-600" }
            ]
        },
        {
            _id: "earn_2",
            question: "Available time commitment?",
            options: [
                { label: "Full Time (8+ hours)", icon: "Briefcase", color: "from-slate-700 to-slate-900" },
                { label: "Part Time (3-4 hours)", icon: "CalendarClock", color: "from-blue-400 to-blue-600" },
                { label: "Passive / Weekends", icon: "Smile", color: "from-emerald-400 to-green-500" },
                { label: "One-time Tasks", icon: "Zap", color: "from-amber-400 to-yellow-500" }
            ]
        },
        {
            _id: "earn_3",
            question: "What is your primary skill set?",
            options: [
                { label: "Marketing / Sales", icon: "Megaphone", color: "from-blue-500 to-cyan-400" },
                { label: "Technical / IT", icon: "Cpu", color: "from-slate-600 to-slate-800" },
                { label: "Operations / Logistics", icon: "Truck", color: "from-emerald-500 to-teal-600" },
                { label: "General / Learning", icon: "BookOpen", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "earn_4",
            question: "Preferred payout frequency?",
            options: [
                { label: "Instant (Real-time)", icon: "Zap", color: "from-orange-400 to-red-500" },
                { label: "Weekly Payouts", icon: "CalendarClock", color: "from-blue-400 to-cyan-500" },
                { label: "Monthly Settlements", icon: "Wallet", color: "from-indigo-400 to-purple-500" },
                { label: "Project Based", icon: "Target", color: "from-emerald-400 to-teal-500" }
            ]
        },
        {
            _id: "earn_5",
            question: "Monthly earning goal?",
            options: [
                { label: "Pocket Money (₹5K-10K)", icon: "Smile", color: "from-slate-400 to-slate-600" },
                { label: "Second Income (₹20K-50K)", icon: "TrendingUp", color: "from-blue-500 to-indigo-600" },
                { label: "Main Business (₹1 Lakh+)", icon: "Building2", color: "from-purple-500 to-pink-500" },
                { label: "Wealth Building (₹5 Lakh+)", icon: "Zap", color: "from-orange-500 to-rose-600" }
            ]
        }
    ],
    "Verify People (vendors & employees)": [
        {
            _id: "verify_1",
            question: "Who do you need to verify?",
            options: [
                { label: "New Employees", icon: "User", color: "from-blue-500 to-indigo-600" },
                { label: "Business Vendors", icon: "Store", color: "from-slate-600 to-slate-800" },
                { label: "Domestic Help/Staff", icon: "Home", color: "from-amber-500 to-orange-600" },
                { label: "Tenants/Guests", icon: "Users", color: "from-pink-500 to-purple-600" }
            ]
        },
        {
            _id: "verify_2",
            question: "What's the level of scrutiny?",
            options: [
                { label: "Identity Check (Aadhaar/PAN)", icon: "IdCard", color: "from-blue-400 to-blue-600" },
                { label: "Police Verification", icon: "Shield", color: "from-slate-800 to-black" },
                { label: "Work History Check", icon: "Briefcase", color: "from-emerald-500 to-teal-600" },
                { label: "Financial Stability Check", icon: "DollarSign", color: "from-green-500 to-emerald-600" }
            ]
        },
        {
            _id: "verify_3",
            question: "Urgency of verification?",
            options: [
                { label: "Instant (Real-time)", icon: "Zap", color: "from-orange-400 to-red-500" },
                { label: "Standard (24-48 Hours)", icon: "CalendarClock", color: "from-blue-400 to-cyan-500" },
                { label: "Deep Dive (7+ Days)", icon: "Search", color: "from-indigo-400 to-purple-500" },
                { label: "Routine Audit", icon: "Shield", color: "from-emerald-400 to-teal-500" }
            ]
        },
        {
            _id: "verify_4",
            question: "What is your data privacy priority?",
            options: [
                { label: "Max Security / Encrypted", icon: "Lock", color: "from-slate-800 to-black" },
                { label: "Compliance (Govt. Rules)", icon: "ShieldCheck", color: "from-blue-500 to-indigo-600" },
                { label: "Easy Sharing / Access", icon: "Globe", color: "from-emerald-500 to-teal-600" },
                { label: "Basic Records Only", icon: "File", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "verify_5",
            question: "Number of verifications per month?",
            options: [
                { label: "Single / Occasional", icon: "User", color: "from-slate-400 to-slate-600" },
                { label: "Small Team (10-50)", icon: "Users", color: "from-blue-500 to-indigo-600" },
                { label: "Large Workforce (50-200)", icon: "Building2", color: "from-purple-500 to-pink-500" },
                { label: "Enterprise Volume (200+)", icon: "Zap", color: "from-orange-500 to-rose-600" }
            ]
        }
    ],
    "Business Suites": [
        {
            _id: "suite_1",
            question: "Primary software need?",
            options: [
                { label: "CRM & Lead Management", icon: "Users", color: "from-blue-500 to-indigo-600" },
                { label: "Inventory & Billing", icon: "Package", color: "from-emerald-500 to-teal-600" },
                { label: "Digital Marketing Tools", icon: "Megaphone", color: "from-pink-500 to-rose-600" },
                { label: "Project Management", icon: "Target", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "suite_2",
            question: "Business size / Scale?",
            options: [
                { label: "Solo / Individual", icon: "User", color: "from-amber-400 to-orange-500" },
                { label: "Small Team (2-10)", icon: "Users", color: "from-cyan-400 to-blue-500" },
                { label: "Mid-size (10-50)", icon: "Building2", color: "from-indigo-500 to-purple-600" },
                { label: "Large Enterprise", icon: "Building", color: "from-slate-700 to-slate-900" }
            ]
        },
        {
            _id: "suite_3",
            question: "Primary platform preference?",
            options: [
                { label: "Mobile-first (App)", icon: "Smartphone", color: "from-blue-400 to-blue-600" },
                { label: "Desktop-first (Web)", icon: "Monitor", color: "from-slate-600 to-slate-800" },
                { label: "Multi-device Sync", icon: "Cloud", color: "from-purple-500 to-pink-500" },
                { label: "Offline-first capability", icon: "Shield", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "suite_4",
            question: "Budget for business software?",
            options: [
                { label: "Free / Open Source", icon: "Sparkles", color: "from-slate-400 to-slate-500" },
                { label: "₹500 - ₹2,000 / month", icon: "Wallet", color: "from-blue-400 to-blue-600" },
                { label: "₹2,000 - ₹10,000 / month", icon: "CreditCard", color: "from-purple-500 to-indigo-600" },
                { label: "Custom Enterprise Plan", icon: "Building2", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "suite_5",
            question: "Primary goal for using Suite?",
            options: [
                { label: "Automation / Efficiency", icon: "Cpu", color: "from-blue-500 to-indigo-600" },
                { label: "Reducing Data Errors", icon: "FileX", color: "from-rose-500 to-red-600" },
                { label: "Better Team Collaboration", icon: "Users", color: "from-emerald-500 to-teal-600" },
                { label: "Detailed Analytics / Reports", icon: "BarChart3", color: "from-amber-400 to-orange-500" }
            ]
        }
    ],
    "Pincode Partner Pay": [
        {
            _id: "pay_1",
            question: "Primary transaction type?",
            options: [
                { label: "Retail / Shop Payments", icon: "Store", color: "from-blue-500 to-blue-700" },
                { label: "Online Gateway / Checkout", icon: "Globe", color: "from-indigo-500 to-purple-600" },
                { label: "B2B Bulk Transfers", icon: "Building", color: "from-slate-700 to-slate-900" },
                { label: "Subscription Billings", icon: "CalendarClock", color: "from-pink-500 to-rose-600" }
            ]
        },
        {
            _id: "pay_2",
            question: "Most important feature?",
            options: [
                { label: "Zero MDR / Low Fees", icon: "DollarSign", color: "from-green-500 to-emerald-600" },
                { label: "Instant Settlements", icon: "Zap", color: "from-amber-400 to-yellow-500" },
                { label: "High-level Security", icon: "ShieldCheck", color: "from-blue-600 to-blue-800" },
                { label: "Multi-currency Support", icon: "Globe", color: "from-cyan-500 to-blue-500" }
            ]
        },
        {
            _id: "pay_3",
            question: "Expected monthly volume?",
            options: [
                { label: "Micro (₹0 - ₹1 Lakh)", icon: "Wallet", color: "from-slate-400 to-slate-600" },
                { label: "Mid (₹1 - ₹10 Lakhs)", icon: "BarChart3", color: "from-blue-400 to-indigo-500" },
                { label: "High (₹10 - ₹50 Lakhs)", icon: "TrendingUp", color: "from-purple-500 to-pink-500" },
                { label: "Enterprise (₹50 Lakhs+)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "pay_4",
            question: "Multi-store requirement?",
            options: [
                { label: "Single Store/Terminal", icon: "Store", color: "from-blue-500 to-cyan-500" },
                { label: "Chain of 5-10 Stores", icon: "Layers", color: "from-purple-500 to-indigo-600" },
                { label: "E-commerce Only", icon: "Globe", color: "from-emerald-500 to-teal-600" },
                { label: "Omnichannel (All of above)", icon: "Layout", color: "from-orange-400 to-rose-500" }
            ]
        },
        {
            _id: "pay_5",
            question: "Current payment pain point?",
            options: [
                { label: "High Transaction Charges", icon: "DollarSign", color: "from-rose-500 to-red-600" },
                { label: "Delayed Reconciliation", icon: "FileX", color: "from-amber-500 to-orange-600" },
                { label: "Payment Failures / Refunds", icon: "ShieldX", color: "from-slate-600 to-slate-800" },
                { label: "Lack of Integration", icon: "Cpu", color: "from-blue-500 to-indigo-600" }
            ]
        }
    ],

    // --- FEATURE CATEGORIES ---
    "Business Core Listings": [
        {
            _id: "core_1",
            question: "Is your business already listed online?",
            options: [
                { label: "Not Yet", icon: "X", color: "from-slate-400 to-slate-500" },
                { label: "Listed but outdated", icon: "Clock", color: "from-amber-400 to-orange-500" },
                { label: "Yes, well-maintained", icon: "Check", color: "from-emerald-400 to-green-600" },
                { label: "Looking for better platform", icon: "Target", color: "from-blue-400 to-blue-600" }
            ]
        },
        {
            _id: "core_2",
            question: "Primary business category?",
            options: [
                { label: "Retail / Shop", icon: "Store", color: "from-blue-500 to-indigo-600" },
                { label: "Professional Services", icon: "Briefcase", color: "from-emerald-500 to-teal-600" },
                { label: "Healthcare / Medical", icon: "Heart", color: "from-rose-500 to-red-600" },
                { label: "Education / Coaching", icon: "GraduationCap", color: "from-orange-500 to-amber-600" }
            ]
        },
        {
            _id: "core_3",
            question: "Target customer reach?",
            options: [
                { label: "Hyperlocal (City)", icon: "MapPin", color: "from-blue-400 to-cyan-500" },
                { label: "Regional (State)", icon: "Map", color: "from-emerald-400 to-green-600" },
                { label: "National (Pan India)", icon: "Globe", color: "from-indigo-500 to-purple-600" },
                { label: "International", icon: "Globe", color: "from-orange-400 to-rose-500" }
            ]
        },
        {
            _id: "core_4",
            question: "What's the main goal of listing?",
            options: [
                { label: "Discoverability / Visibility", icon: "Search", color: "from-blue-500 to-indigo-600" },
                { label: "Collecting Reviews", icon: "Star", color: "from-amber-400 to-orange-500" },
                { label: "Direct Inquiries / Calls", icon: "Phone", color: "from-emerald-500 to-teal-600" },
                { label: "SEO / Google Ranking", icon: "TrendingUp", color: "from-purple-500 to-pink-500" }
            ]
        },
        {
            _id: "core_5",
            question: "Current advertising budget?",
            options: [
                { label: "None / Zero Budget", icon: "Wallet", color: "from-slate-400 to-slate-500" },
                { label: "Under ₹5,000 / month", icon: "CreditCard", color: "from-blue-400 to-blue-600" },
                { label: "₹5,000 - ₹25,000 / month", icon: "BarChart3", color: "from-purple-500 to-indigo-600" },
                { label: "Enterprise Scale", icon: "Building2", color: "from-orange-500 to-red-600" }
            ]
        }
    ],
    "Enterprise & Data Solutions": [
        {
            _id: "enterprise_1",
            question: "Primary data challenge?",
            options: [
                { label: "Data Silos / Fragmented", icon: "Layers", color: "from-slate-600 to-slate-800" },
                { label: "Poor Data Accuracy", icon: "FileX", color: "from-rose-500 to-red-600" },
                { label: "Difficult to Scale", icon: "TrendingUp", color: "from-blue-500 to-indigo-600" },
                { label: "High Integration Cost", icon: "DollarSign", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "enterprise_2",
            question: "Current data volume?",
            options: [
                { label: "Under 100K Records", icon: "Database", color: "from-blue-400 to-blue-600" },
                { label: "100K - 1 Million", icon: "Database", color: "from-purple-500 to-indigo-600" },
                { label: "1 Million - 10 Million", icon: "Database", color: "from-orange-500 to-rose-600" },
                { label: "Big Data / 10 Million+", icon: "Zap", color: "from-red-600 to-black" }
            ]
        },
        {
            _id: "enterprise_3",
            question: "Primary target for automation?",
            options: [
                { label: "Lead Processing", icon: "Target", color: "from-blue-500 to-cyan-500" },
                { label: "Compliance Monitoring", icon: "Shield", color: "from-slate-600 to-slate-800" },
                { label: "Marketing Attribution", icon: "BarChart3", color: "from-purple-500 to-pink-500" },
                { label: "Logistics Optimization", icon: "Truck", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "enterprise_4",
            question: "Cloud provider preference?",
            options: [
                { label: "AWS / Azure / GCP", icon: "Cloud", color: "from-blue-400 to-indigo-600" },
                { label: "Private Cloud / On-prem", icon: "Building", color: "from-slate-700 to-slate-900" },
                { label: "Hybrid Cloud", icon: "Layers", color: "from-purple-500 to-pink-500" },
                { label: "No preference", icon: "Circle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "enterprise_5",
            question: "Implementation timeline requirement?",
            options: [
                { label: "Rapid (Under 1 Month)", icon: "Zap", color: "from-orange-400 to-red-500" },
                { label: "Standard (3 Months)", icon: "CalendarClock", color: "from-blue-400 to-cyan-500" },
                { label: "Strategic (6+ Months)", icon: "Target", color: "from-indigo-400 to-purple-500" },
                { label: "Ongoing Transformation", icon: "TrendingUp", color: "from-emerald-400 to-teal-500" }
            ]
        }
    ],
    "Lead Generation & Conversion Tools": [
        {
            _id: "leads_1",
            question: "Current lead source efficiency?",
            options: [
                { label: "High Volume / Low Quality", icon: "BarChart3", color: "from-slate-400 to-slate-600" },
                { label: "Low Volume / High Quality", icon: "Target", color: "from-emerald-500 to-teal-600" },
                { label: "Unpredictable / Inconsistent", icon: "Activity", color: "from-amber-400 to-orange-500" },
                { label: "No Active Lead Gen", icon: "X", color: "from-rose-500 to-red-600" }
            ]
        },
        {
            _id: "leads_2",
            question: "Main conversion bottleneck?",
            options: [
                { label: "Delayed Lead Follow-up", icon: "Clock", color: "from-orange-400 to-red-500" },
                { label: "Poor Lead qualification", icon: "Filter", color: "from-blue-400 to-indigo-500" },
                { label: "Inadequate Sales Collateral", icon: "FileText", color: "from-purple-400 to-pink-500" },
                { label: "Technical Drop-offs", icon: "Zap", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "leads_3",
            question: "Primary digital channel for ads?",
            options: [
                { label: "Google Search / SEO", icon: "Search", color: "from-blue-500 to-cyan-500" },
                { label: "Social Media (FB/Insta)", icon: "Users", color: "from-purple-500 to-pink-500" },
                { label: "B2B / LinkedIn", icon: "Briefcase", color: "from-slate-700 to-slate-900" },
                { label: "Influencer Marketing", icon: "Star", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "leads_4",
            question: "Target Cost Per Lead (CPL)?",
            options: [
                { label: "Ultra Low (₹10 - ₹50)", icon: "DollarSign", color: "from-emerald-400 to-green-500" },
                { label: "Standard (₹50 - ₹200)", icon: "DollarSign", color: "from-blue-400 to-indigo-500" },
                { label: "High Value (₹500+)", icon: "DollarSign", color: "from-purple-500 to-pink-500" },
                { label: "Volume over Cost", icon: "Zap", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "leads_5",
            question: "Goal for lead increase (%)?",
            options: [
                { label: "Conservative (20-30%)", icon: "TrendingUp", color: "from-slate-400 to-slate-600" },
                { label: "Aggressive (50-100%)", icon: "Rocket", color: "from-blue-500 to-indigo-600" },
                { label: "Exponential (2x - 5x)", icon: "Zap", color: "from-purple-500 to-rose-600" },
                { label: "Market Dominance", icon: "Target", color: "from-red-600 to-black" }
            ]
        }
    ],
    "Performance & Advertising": [
        {
            _id: "perf_1",
            question: "Primary advertising objective?",
            options: [
                { label: "Sales / ROAS focus", icon: "ShoppingCart", color: "from-emerald-500 to-green-600" },
                { label: "Brand Impression / Reach", icon: "Eye", color: "from-blue-500 to-indigo-600" },
                { label: "Lead Quantity", icon: "Users", color: "from-purple-500 to-pink-600" },
                { label: "App Installs / Clicks", icon: "Smartphone", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "perf_2",
            question: "Current Monthly Ad Spend?",
            options: [
                { label: "Under ₹25K", icon: "Wallet", color: "from-slate-400 to-slate-600" },
                { label: "₹25K - ₹1 Lakh", icon: "CreditCard", color: "from-blue-400 to-cyan-500" },
                { label: "₹1 Lakh - ₹10 Lakhs", icon: "Building2", color: "from-purple-500 to-indigo-500" },
                { label: "₹10 Lakhs+", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "perf_3",
            question: "Most effective creative format?",
            options: [
                { label: "Static Graphics", icon: "Image", color: "from-blue-400 to-blue-600" },
                { label: "Short Video (Reels/Shorts)", icon: "Video", color: "from-rose-500 to-orange-500" },
                { label: "User Generated Content", icon: "User", color: "from-emerald-500 to-teal-500" },
                { label: "Interactive / Carousel", icon: "Layers", color: "from-purple-500 to-pink-500" }
            ]
        },
        {
            _id: "perf_4",
            question: "Which platform yields best ROI?",
            options: [
                { label: "Google Ads (Search/PMAX)", icon: "Search", color: "from-blue-500 to-indigo-600" },
                { label: "Meta (FB/Instagram)", icon: "Users", color: "from-purple-500 to-pink-500" },
                { label: "YouTube Video Ads", icon: "Video", color: "from-rose-600 to-red-800" },
                { label: "Local / Marketplace Ads", icon: "Store", color: "from-orange-400 to-amber-600" }
            ]
        },
        {
            _id: "perf_5",
            question: "Advertising target geography?",
            options: [
                { label: "Pin-code specific", icon: "MapPin", color: "from-blue-400 to-cyan-500" },
                { label: "City / District Wide", icon: "Map", color: "from-emerald-400 to-green-600" },
                { label: "Multi-State / National", icon: "Globe", color: "from-indigo-500 to-purple-600" },
                { label: "International Markets", icon: "Globe", color: "from-orange-500 to-rose-600" }
            ]
        }
    ],
    "Reputation & Review Management": [
        {
            _id: "reputation_1",
            question: "Current average rating across platforms?",
            options: [
                { label: "Excellent (4.5+ Stars)", icon: "Star", color: "from-emerald-500 to-green-600" },
                { label: "Good (3.5 - 4.5 Stars)", icon: "Star", color: "from-blue-500 to-cyan-500" },
                { label: "Needs Improvement (< 3.5)", icon: "Star", color: "from-amber-400 to-orange-500" },
                { label: "No Reviews Yet", icon: "Circle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "reputation_2",
            question: "Main source of negative feedback?",
            options: [
                { label: "Product Quality", icon: "Package", color: "from-rose-500 to-red-600" },
                { label: "Customer Service Delay", icon: "Clock", color: "from-orange-400 to-amber-500" },
                { label: "Pricing / Value", icon: "DollarSign", color: "from-slate-600 to-slate-800" },
                { label: "Delivery / Logistics", icon: "Truck", color: "from-blue-500 to-indigo-600" }
            ]
        },
        {
            _id: "reputation_3",
            question: "Frequency of monitoring reviews?",
            options: [
                { label: "Real-time (Automated)", icon: "Zap", color: "from-blue-500 to-indigo-600" },
                { label: "Daily Manual Check", icon: "Calendar", color: "from-emerald-400 to-teal-500" },
                { label: "Weekly / Occasionally", icon: "Clock", color: "from-slate-400 to-slate-600" },
                { label: "Only when notified", icon: "Bell", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "reputation_4",
            question: "Review request strategy?",
            options: [
                { label: "Automated SMS/WhatsApp", icon: "Zap", color: "from-blue-500 to-indigo-600" },
                { label: "QR Codes in-store", icon: "Scan", color: "from-emerald-500 to-green-600" },
                { label: "Manual Ask by Staff", icon: "User", color: "from-amber-400 to-orange-500" },
                { label: "No Active Collection", icon: "X", color: "from-rose-500 to-red-600" }
            ]
        },
        {
            _id: "reputation_5",
            question: "Impact of reviews on your sales?",
            options: [
                { label: "Decisive (Most important)", icon: "TrendingUp", color: "from-emerald-500 to-green-600" },
                { label: "Significant (Influences many)", icon: "BarChart3", color: "from-blue-500 to-indigo-600" },
                { label: "Minor (Small influence)", icon: "Minus", color: "from-slate-400 to-slate-600" },
                { label: "Unknown / Hard to measure", icon: "HelpCircle", color: "from-amber-400 to-orange-500" }
            ]
        }
    ],
    "Trust & Data Accuracy": [
        {
            _id: "trust_1",
            question: "Primary trust marker for customers?",
            options: [
                { label: "Verified Badge", icon: "ShieldCheck", color: "from-blue-500 to-indigo-600" },
                { label: "Industry Certifications", icon: "Award", color: "from-emerald-500 to-green-600" },
                { label: "Secure Payment Seal", icon: "Lock", color: "from-purple-500 to-pink-600" },
                { label: "Large Client List", icon: "Users", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "trust_2",
            question: "Data accuracy audit frequency?",
            options: [
                { label: "Monthly Full Audit", icon: "FileSearch", color: "from-emerald-500 to-green-600" },
                { label: "Quarterly Review", icon: "Calendar", color: "from-blue-400 to-indigo-500" },
                { label: "Annual / Rare Check", icon: "Clock", color: "from-slate-400 to-slate-600" },
                { label: "No Formal Process", icon: "X", color: "from-rose-500 to-red-600" }
            ]
        },
        {
            _id: "trust_3",
            question: "Biggest risk to customer trust?",
            options: [
                { label: "Data Leak / Security", icon: "ShieldAlert", color: "from-rose-600 to-red-800" },
                { label: "Misleading Product Info", icon: "FileX", color: "from-orange-500 to-rose-600" },
                { label: "Fake Reviews / Spam", icon: "Trash2", color: "from-slate-600 to-slate-800" },
                { label: "Payment Safety Concerns", icon: "CreditCard", color: "from-blue-500 to-indigo-600" }
            ]
        },
        {
            _id: "trust_4",
            question: "Which verification level is needed?",
            options: [
                { label: "Basic (Identity/KYC)", icon: "IdCard", color: "from-blue-400 to-blue-600" },
                { label: "Standard (Compliance/Tax)", icon: "Briefcase", color: "from-purple-500 to-pink-500" },
                { label: "Advanced (Background/Legal)", icon: "Shield", color: "from-slate-700 to-black" },
                { label: "On-site Physical Audit", icon: "Building", color: "from-orange-500 to-rose-600" }
            ]
        },
        {
            _id: "trust_5",
            question: "Budget for building trust (Cert/Audit)?",
            options: [
                { label: "Under ₹10,000 / year", icon: "Wallet", color: "from-slate-400 to-slate-600" },
                { label: "₹10K - ₹50K / year", icon: "CreditCard", color: "from-blue-400 to-indigo-500" },
                { label: "₹50K - ₹2 Lakhs / year", icon: "Award", color: "from-purple-500 to-pink-500" },
                { label: "Unlimited for Quality", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        }
    ],
    "Visibility & Marketing": [
        {
            _id: "visibility_1",
            question: "Primary channel for visibility?",
            options: [
                { label: "Organic Search (SEO)", icon: "Search", color: "from-blue-500 to-indigo-600" },
                { label: "Social Media (Organic)", icon: "Users", color: "from-pink-500 to-rose-600" },
                { label: "Paid Search Ads (SEM)", icon: "TrendingUp", color: "from-emerald-500 to-teal-600" },
                { label: "Local Directory Listings", icon: "Layout", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "visibility_2",
            question: "Current website traffic (monthly)?",
            options: [
                { label: "0 - 1,000 Visitors", icon: "User", color: "from-slate-400 to-slate-500" },
                { label: "1,000 - 10,000 Visitors", icon: "Users", color: "from-blue-400 to-blue-600" },
                { label: "10,000 - 1 Lakh", icon: "TrendingUp", color: "from-purple-500 to-pink-500" },
                { label: "1 Lakh+ (Scale)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "visibility_3",
            question: "Marketing team size?",
            options: [
                { label: "Solo / Founder Managed", icon: "User", color: "from-blue-500 to-cyan-500" },
                { label: "Small Team (2-5 people)", icon: "Users", color: "from-emerald-500 to-teal-500" },
                { label: "Full Dept (10+ people)", icon: "Building2", color: "from-purple-500 to-indigo-600" },
                { label: "External Agency Model", icon: "Handshake", color: "from-orange-400 to-amber-500" }
            ]
        },
        {
            _id: "visibility_4",
            question: "Brand personality target?",
            options: [
                { label: "Premium / Luxurious", icon: "Award", color: "from-purple-600 to-indigo-800" },
                { label: "Friendly / Accessible", icon: "Smile", color: "from-blue-400 to-cyan-500" },
                { label: "Expert / Authoritative", icon: "Shield", color: "from-slate-700 to-slate-900" },
                { label: "Innovative / Fast", icon: "Zap", color: "from-orange-400 to-red-500" }
            ]
        },
        {
            _id: "visibility_5",
            question: "Visibility goal for next 6 months?",
            options: [
                { label: "Top 3 in Google Search", icon: "Target", color: "from-blue-500 to-indigo-600" },
                { label: "100K Social Followers", icon: "TrendingUp", color: "from-pink-500 to-rose-600" },
                { label: "Market Leader Recognition", icon: "Award", color: "from-amber-500 to-orange-500" },
                { label: "Consistent Daily Lead Flow", icon: "Activity", color: "from-emerald-500 to-teal-600" }
            ]
        }
    ],

    // --- SOLUTION CATEGORIES ---
    "Brand Protection & Anti-fraud": [
        {
            _id: "brand_1",
            question: "Primary fraud concern?",
            options: [
                { label: "Counterfeit Products", icon: "PackageX", color: "from-rose-500 to-red-600" },
                { label: "Brand Impersonation Online", icon: "UserX", color: "from-orange-500 to-amber-600" },
                { label: "Intellectual Property Theft", icon: "ShieldX", color: "from-slate-700 to-black" },
                { label: "Phishing / Fake Domains", icon: "GlobeX", color: "from-blue-600 to-indigo-800" }
            ]
        },
        {
            _id: "brand_2",
            question: "Currently implemented protection?",
            options: [
                { label: "Trademark / Legal Rights", icon: "Scale", color: "from-blue-400 to-indigo-500" },
                { label: "Digital Watermarks / QR", icon: "Scan", color: "from-emerald-400 to-teal-500" },
                { label: "Active Web Monitoring", icon: "Search", color: "from-purple-500 to-pink-500" },
                { label: "No Specific Measures", icon: "Circle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "brand_3",
            question: "Estimated loss due to brand abuse?",
            options: [
                { label: "Negligible (Just starting)", icon: "TrendingDown", color: "from-slate-400 to-slate-600" },
                { label: "Significant (5-10% Revenue)", icon: "DollarSign", color: "from-orange-400 to-rose-500" },
                { label: "Critical (Major Reputation Hit)", icon: "Activity", color: "from-rose-600 to-red-800" },
                { label: "Unknown / Hard to Track", icon: "HelpCircle", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "brand_4",
            question: "Preferred action against abusers?",
            options: [
                { label: "Automated Takedowns", icon: "Zap", color: "from-blue-500 to-indigo-600" },
                { label: "Legal Cease & Desist", icon: "FileText", color: "from-slate-700 to-slate-900" },
                { label: "Public Blacklisting", icon: "AlertCircle", color: "from-orange-500 to-red-600" },
                { label: "Direct negotiation", icon: "Handshake", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "brand_5",
            question: "Protection budget requirement?",
            options: [
                { label: "Pay-per-case", icon: "Wallet", color: "from-slate-400 to-slate-600" },
                { label: "Subscription (Monitoring)", icon: "RefreshCw", color: "from-blue-400 to-indigo-500" },
                { label: "Full Enterprise Managed", icon: "Shield", color: "from-purple-500 to-pink-500" },
                { label: "One-time Setup", icon: "Settings", color: "from-orange-500 to-amber-600" }
            ]
        }
    ],
    "Customer Trust & Reputation": [
        {
            _id: "trust_sol_1",
            question: "Primary customer trust obstacle?",
            options: [
                { label: "Lack of Reviews", icon: "StarOff", color: "from-slate-400 to-slate-600" },
                { label: "Security Concerns", icon: "Lock", color: "from-blue-500 to-indigo-600" },
                { label: "Fake Competitor reviews", icon: "Trash2", color: "from-rose-500 to-red-600" },
                { label: "No Industry Certification", icon: "Award", color: "from-amber-500 to-orange-600" }
            ]
        },
        {
            _id: "trust_sol_2",
            question: "Current reputation monitoring method?",
            options: [
                { label: "Google / GMB Check", icon: "MapPin", color: "from-blue-400 to-blue-600" },
                { label: "Social Media Listening", icon: "Users", color: "from-pink-400 to-rose-500" },
                { label: "Centralized Dashboard", icon: "Layout", color: "from-purple-500 to-indigo-600" },
                { label: "No Formal Tracking", icon: "X", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "trust_sol_3",
            question: "Ideal customer sentiment goal?",
            options: [
                { label: "100% Positive (Brand Love)", icon: "Heart", color: "from-pink-500 to-rose-600" },
                { label: "High Trust / Authoritative", icon: "ShieldCheck", color: "from-blue-500 to-indigo-600" },
                { label: "Value for Money / Honest", icon: "Smile", color: "from-emerald-500 to-teal-600" },
                { label: "Accessible / Supportive", icon: "Handshake", color: "from-amber-400 to-orange-500" }
            ]
        },
        {
            _id: "trust_sol_4",
            question: "Review collection automation level?",
            options: [
                { label: "Fully Automated (API)", icon: "Zap", color: "from-blue-500 to-cyan-500" },
                { label: "Post-purchase Email/SMS", icon: "Mail", color: "from-purple-400 to-indigo-500" },
                { label: "In-store QR Prompt", icon: "Scan", color: "from-emerald-400 to-green-600" },
                { label: "Purely Organic", icon: "Circle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "trust_sol_5",
            question: "Timeline to clean up reputation?",
            options: [
                { label: "Urgent (Fix 1-3 Stars)", icon: "Zap", color: "from-rose-500 to-red-600" },
                { label: "Long Term (Build Authority)", icon: "TrendingUp", color: "from-blue-500 to-indigo-600" },
                { label: "Continuous Maintenance", icon: "RefreshCw", color: "from-emerald-500 to-teal-600" },
                { label: "Brand Relaunch Focus", icon: "Rocket", color: "from-purple-500 to-pink-500" }
            ]
        }
    ],
    "Franchise & Multi-location Management": [
        {
            _id: "franchise_1",
            question: "Number of managed locations?",
            options: [
                { label: "2 - 5 Locations", icon: "MapPin", color: "from-blue-400 to-blue-600" },
                { label: "5 - 20 Locations", icon: "MapPin", color: "from-purple-500 to-indigo-500" },
                { label: "20 - 100 Locations", icon: "MapPin", color: "from-emerald-500 to-teal-600" },
                { label: "Pan India (100+)", icon: "Globe", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "franchise_2",
            question: "Biggest multi-location pain point?",
            options: [
                { label: "Inconsistent Branding", icon: "Layout", color: "from-orange-400 to-amber-500" },
                { label: "Review Fragmenting", icon: "Star", color: "from-blue-500 to-indigo-600" },
                { label: "Inventory Syncing", icon: "Package", color: "from-slate-600 to-slate-800" },
                { label: "Local SEO Management", icon: "Search", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "franchise_3",
            question: "Role of individual store managers?",
            options: [
                { label: "Full Control (Local Ops)", icon: "UserCheck", color: "from-blue-400 to-cyan-500" },
                { label: "Partial Control (Inquiries)", icon: "User", color: "from-emerald-400 to-green-500" },
                { label: "Centralized Only (HQ Only)", icon: "Building2", color: "from-slate-700 to-black" },
                { label: "View-only access", icon: "Eye", color: "from-purple-500 to-pink-500" }
            ]
        },
        {
            _id: "franchise_4",
            question: "Primary management goal?",
            options: [
                { label: "Unified Visibility", icon: "Eye", color: "from-blue-500 to-indigo-600" },
                { label: "Standardized Experience", icon: "Award", color: "from-emerald-500 to-teal-600" },
                { label: "Cost Efficiency (HQ Control)", icon: "DollarSign", color: "from-purple-500 to-pink-500" },
                { label: "Local Community Focus", icon: "Users", color: "from-orange-500 to-amber-600" }
            ]
        },
        {
            _id: "franchise_5",
            question: "Digital ad strategy for locations?",
            options: [
                { label: "Centralized Global Brand Ads", icon: "Globe", color: "from-indigo-600 to-purple-800" },
                { label: "Local Pin-code Ads per Store", icon: "MapPin", color: "from-blue-400 to-cyan-500" },
                { label: "Mixed / Hybrid Model", icon: "Layers", color: "from-slate-600 to-slate-800" },
                { label: "No Ad spend currently", icon: "X", color: "from-slate-400 to-slate-500" }
            ]
        }
    ],
    "Instant Customer Connection": [
        {
            _id: "instant_1",
            question: "Preferred customer contact channel?",
            options: [
                { label: "WhatsApp Chat", icon: "MessageCircle", color: "from-green-500 to-emerald-600" },
                { label: "Direct Phone Calls", icon: "Phone", color: "from-blue-500 to-indigo-600" },
                { label: "Live Web Chat", icon: "Monitor", color: "from-cyan-400 to-blue-500" },
                { label: "Email / Ticket", icon: "Mail", color: "from-slate-600 to-slate-800" }
            ]
        },
        {
            _id: "instant_2",
            question: "Target response time (SLA)?",
            options: [
                { label: "Immediate (< 1 Min)", icon: "Zap", color: "from-orange-500 to-red-600" },
                { label: "Quick (5 - 15 Mins)", icon: "Zap", color: "from-blue-400 to-cyan-500" },
                { label: "Under 2 Hours", icon: "Clock", color: "from-indigo-400 to-purple-500" },
                { label: "Standard 24 Hours", icon: "Calendar", color: "from-slate-400 to-slate-600" }
            ]
        },
        {
            _id: "instant_3",
            question: "Lead volume per day?",
            options: [
                { label: "Under 10 Leads", icon: "User", color: "from-slate-400 to-slate-500" },
                { label: "10 - 50 Leads", icon: "Users", color: "from-blue-400 to-blue-600" },
                { label: "50 - 200 Leads", icon: "BarChart3", color: "from-purple-500 to-pink-500" },
                { label: "Enterprise (200+)", icon: "Zap", color: "from-orange-500 to-red-600" }
            ]
        },
        {
            _id: "instant_4",
            question: "Current inquiry drop-off rate?",
            options: [
                { label: "Low (We convert well)", icon: "TrendingUp", color: "from-emerald-500 to-green-600" },
                { label: "Medium (Need follow-up)", icon: "Minus", color: "from-blue-400 to-indigo-500" },
                { label: "High (Lose leads quickly)", icon: "TrendingDown", color: "from-rose-500 to-red-600" },
                { label: "Unknown / No tracking", icon: "HelpCircle", color: "from-slate-400 to-slate-600" }
            ]
        },
        {
            _id: "instant_5",
            question: "Primary goal for 'Instant Connection'?",
            options: [
                { label: "Improving Conversion %", icon: "Target", color: "from-blue-500 to-indigo-600" },
                { label: "Enhancing Customer Experience", icon: "Smile", color: "from-emerald-500 to-teal-600" },
                { label: "Reducing Sales Cycle Time", icon: "Zap", color: "from-orange-400 to-red-500" },
                { label: "Building Relationship/Trust", icon: "Heart", color: "from-pink-500 to-rose-600" }
            ]
        }
    ],
    "Local Visibility Solution": [
        {
            _id: "local_vis_1",
            question: "How does your business appear on Google Maps today?",
            options: [
                { label: "Top 3 (Local Pack)", icon: "MapPin", color: "from-emerald-500 to-green-600" },
                { label: "Visible but not top", icon: "Search", color: "from-blue-500 to-indigo-600" },
                { label: "Hidden/Hard to find", icon: "EyeOff", color: "from-slate-400 to-slate-600" },
                { label: "Not listed on Maps", icon: "X", color: "from-rose-500 to-red-600" }
            ]
        },
        {
            _id: "local_vis_2",
            question: "Which local search terms are most important for you?",
            options: [
                { label: "'Near Me' searches", icon: "Navigation", color: "from-blue-400 to-blue-600" },
                { label: "City-specific terms", icon: "Map", color: "from-purple-500 to-indigo-500" },
                { label: "Direct Brand search", icon: "Award", color: "from-orange-500 to-rose-600" },
                { label: "Category searches", icon: "Search", color: "from-emerald-500 to-teal-600" }
            ]
        },
        {
            _id: "local_vis_3",
            question: "Is your NAP (Name, Address, Phone) consistent everywhere?",
            options: [
                { label: "Yes, perfectly synced", icon: "CheckCircle2", color: "from-emerald-500 to-green-600" },
                { label: "Mostly consistent", icon: "FileText", color: "from-blue-400 to-cyan-500" },
                { label: "Many errors/Old info", icon: "AlertTriangle", color: "from-amber-400 to-orange-500" },
                { label: "Haven't checked yet", icon: "HelpCircle", color: "from-slate-400 to-slate-500" }
            ]
        },
        {
            _id: "local_vis_4",
            question: "How many local competitors rank above you?",
            options: [
                { label: "None (I'm #1)", icon: "Trophy", color: "from-yellow-400 to-orange-500" },
                { label: "1 - 3 Competitors", icon: "Users", color: "from-blue-400 to-blue-500" },
                { label: "Too many to count", icon: "Layers", color: "from-slate-500 to-slate-700" },
                { label: "Don't know yet", icon: "Search", color: "from-slate-400 to-slate-600" }
            ]
        },
        {
            _id: "local_vis_5",
            question: "What is your target increase in store footfall?",
            options: [
                { label: "20-30% Growth", icon: "TrendingUp", color: "from-blue-500 to-indigo-600" },
                { label: "50% Growth", icon: "Zap", color: "from-emerald-500 to-green-600" },
                { label: "Double the footfall", icon: "Rocket", color: "from-orange-400 to-red-500" },
                { label: "Dominating the area", icon: "Target", color: "from-purple-500 to-pink-500" }
            ]
        }
    ]
};
