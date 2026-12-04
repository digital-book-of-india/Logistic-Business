// Every DBI product the Ask-DBI chat can open directly.
export interface ProductLink {
    name: string;
    href: string;
    external?: boolean;
    // words that mean this product in a question or an answer
    re: RegExp;
}

export const PRODUCT_LINKS: ProductLink[] = [
    { name: "CounterGuard", href: "/counterguard", re: /counter\s*guard|galla\s*guard/i },
    { name: "WatchGuard", href: "/watchguard", re: /watch\s*guard/i },
    { name: "Rakshak", href: "/rakshak", re: /rakshak/i },
    { name: "HerCare", href: "/hercare", re: /her\s*care/i },
    { name: "MediMate", href: "/medimate", re: /medi\s*mate/i },
    { name: "TripKhata", href: "/tripkhata", re: /trip\s*khata/i },
    { name: "YaadDilao", href: "/yaaddilao", re: /yaad\s*dil(ao|ayo|a)/i },
    { name: "Staffypie HRMS", href: "https://staffypie.com", external: true, re: /staffy\s*pie|staffpie|\bhrms\b/i },
    { name: "Logistics Franchise", href: "https://franchise.digitalbookofindia.com", external: true, re: /franchise|francise/i },
    { name: "Creator Studio", href: "/creator-studio", re: /creator\s*studio/i },
    { name: "Everyday Apps", href: "/services", re: /everyday apps/i },
];

// products a piece of text is about (at most 3, so the chat stays tidy)
export const productsIn = (...texts: string[]): ProductLink[] => {
    const text = texts.join(" ");
    return PRODUCT_LINKS.filter((p) => p.re.test(text)).slice(0, 3);
};
