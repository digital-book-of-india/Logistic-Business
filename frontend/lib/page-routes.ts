// Every PageDetail record (admin panel) has its own page folder under app/<route>/.
// /details/[id] only serves records created later that don't have a page yet.
// To give a new record its own page: create app/<route>/ and add its id here.
export const CUSTOM_PAGE_IDS = {
    instantCustomerConnection: "69afc9dd1e4912e4e24b5c5e",
    brandProtectionAndAntiFraud: "69afd6a51e4912e4e24b5c88",
    customerTrustAndReputation: "69afca381e4912e4e24b5c63",
    franchiseAndMultiLocationManagement: "69b8f4a177ecc346db60babb",
    localVisibilitySolution: "69b8f4f177ecc346db60bac0",
    bulkListingManagement: "69b8f59277ecc346db60bac5",
    aiLeadScoring: "69b8f68877ecc346db60bad1",
    aiLeadScoring2: "69b8f6d577ecc346db60bad7",
    categoryTakeovers: "69b8f81c77ecc346db60bae3",
    reviewBooster: "69b8f86277ecc346db60bae9",
    featuredPriorityPlacement: "69b8f9fc77ecc346db60bb2b",
    realTimeSyncHub: "69b8fc3777ecc346db60bb53",
    eliteVisibilityTier: "69b8fc8577ecc346db60bb59",
    professionalGrowthSuites: "69b8fcb677ecc346db60bb5f",
    badgeListings: "69b8fce577ecc346db60bb65",
    verifiedListingsBasic: "69b8fd0f77ecc346db60bb6b",
    theAccuracyShield: "69c3947a6fba14f12d57a505",
    backgroundCheckVerification: "69c3951c6fba14f12d57a546",
    voiceSearchOptimization: "69c396836fba14f12d57a597",
    sentimentInsights: "69c397146fba14f12d57a5de",
    competitiveConquetting: "69c397d66fba14f12d57a640",
    instantBookingAppointmentIntegration: "69c3983a6fba14f12d57a670",
    leadCaptureChatbots: "69c398716fba14f12d57a699",
    directoryApiAccess: "69c398d76fba14f12d57a6cc",
    businessCoreListingsDominosPizza: "69d90ca6158f9dcc9b90b201",
    businessCoreListingsHaldirams: "69d90ca6158f9dcc9b90b202",
    businessCoreListingsSagarRatna: "69d90ca6158f9dcc9b90b203",
} as const;

const CUSTOM_PAGE_ROUTES: Record<string, string> = {
    [CUSTOM_PAGE_IDS.instantCustomerConnection]: "/instant-customer-connection",
    [CUSTOM_PAGE_IDS.brandProtectionAndAntiFraud]: "/brand-protection-and-anti-fraud",
    [CUSTOM_PAGE_IDS.customerTrustAndReputation]: "/customer-trust-and-reputation",
    [CUSTOM_PAGE_IDS.franchiseAndMultiLocationManagement]: "/franchise-and-multi-location-management",
    [CUSTOM_PAGE_IDS.localVisibilitySolution]: "/local-visibility-solution",
    [CUSTOM_PAGE_IDS.bulkListingManagement]: "/bulk-listing-management",
    [CUSTOM_PAGE_IDS.aiLeadScoring]: "/ai-lead-scoring",
    [CUSTOM_PAGE_IDS.aiLeadScoring2]: "/ai-lead-scoring-2",
    [CUSTOM_PAGE_IDS.categoryTakeovers]: "/category-takeovers",
    [CUSTOM_PAGE_IDS.reviewBooster]: "/review-booster",
    [CUSTOM_PAGE_IDS.featuredPriorityPlacement]: "/featured-priority-placement",
    [CUSTOM_PAGE_IDS.realTimeSyncHub]: "/real-time-sync-hub",
    [CUSTOM_PAGE_IDS.eliteVisibilityTier]: "/elite-visibility-tier",
    [CUSTOM_PAGE_IDS.professionalGrowthSuites]: "/professional-growth-suites",
    [CUSTOM_PAGE_IDS.badgeListings]: "/badge-listings",
    [CUSTOM_PAGE_IDS.verifiedListingsBasic]: "/verified-listings-basic",
    [CUSTOM_PAGE_IDS.theAccuracyShield]: "/the-accuracy-shield",
    [CUSTOM_PAGE_IDS.backgroundCheckVerification]: "/background-check-verification",
    [CUSTOM_PAGE_IDS.voiceSearchOptimization]: "/voice-search-optimization",
    [CUSTOM_PAGE_IDS.sentimentInsights]: "/sentiment-insights",
    [CUSTOM_PAGE_IDS.competitiveConquetting]: "/competitive-conquetting",
    [CUSTOM_PAGE_IDS.instantBookingAppointmentIntegration]: "/instant-booking-appointment-integration",
    [CUSTOM_PAGE_IDS.leadCaptureChatbots]: "/lead-capture-chatbots",
    [CUSTOM_PAGE_IDS.directoryApiAccess]: "/directory-api-access",
    [CUSTOM_PAGE_IDS.businessCoreListingsDominosPizza]: "/business-core-listings-dominos-pizza",
    [CUSTOM_PAGE_IDS.businessCoreListingsHaldirams]: "/business-core-listings-haldirams",
    [CUSTOM_PAGE_IDS.businessCoreListingsSagarRatna]: "/business-core-listings-sagar-ratna",
};

export function getCustomPageRoute(id: string): string | undefined {
    return CUSTOM_PAGE_ROUTES[id];
}

export function getPageDetailHref(id: string): string {
    return CUSTOM_PAGE_ROUTES[id] ?? `/details/${id}`;
}
