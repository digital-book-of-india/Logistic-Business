// Every Pincode Partner product the Ask-DBI chat can open directly.
export interface ProductLink {
    name: string;
    href: string;
    external?: boolean;
    // words that mean this product in a question or an answer
    re: RegExp;
}

export const PRODUCT_LINKS: ProductLink[] = [
    { name: "Staffypie HRMS", href: "https://staffypie.com", external: true, re: /staffy\s*pie|staffpie|\bhrms\b/i },
    { name: "Logistics Franchise", href: "https://franchise.digitalbookofindia.com", external: true, re: /franchise|francise/i },
    { name: "Creator Studio", href: "/creator-studio", re: /creator\s*studio/i },
];

// products a piece of text is about (at most 3, so the chat stays tidy)
export const productsIn = (...texts: string[]): ProductLink[] => {
    const text = texts.join(" ");
    return PRODUCT_LINKS.filter((p) => p.re.test(text)).slice(0, 3);
};
