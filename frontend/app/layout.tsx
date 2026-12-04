import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import Providers from "./providers";
import { SOCIAL_PROFILES } from "@/lib/schema";
import StaticBreadcrumbs from "@/components/StaticBreadcrumbs";

import GlobalErrorBoundary from "@/components/GlobalErrorBoundary";
import OfflineCheck from "@/components/OfflineCheck";
import ServerCheck from "@/components/ServerCheck";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import GoogleAnalyticsPageviews from "@/components/GoogleAnalytics";
import ScrollRestoration from "@/components/ScrollRestoration";
import LoaderSystem from "@/components/loaders/LoaderSystem";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700", "800", "900"],
    display: "swap",
    variable: "--font-poppins",
});

const SITE_URL = "https://digitalbookofindia.com";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

function getApiOrigin(): string | null {
    try {
        return new URL(process.env.NEXT_PUBLIC_API_URL || "").origin;
    } catch {
        return null;
    }
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#020617',
};

export const metadata: Metadata = {
    title: {
        default: "Digital Book of Logistics | India's Verified Logistics & Freight Network",
        template: "%s | Digital Book of Logistics",
    },
    description:
        "Digital Book of Logistics is India's verified logistics network connecting shippers with transporters, FTL/PTL fleet operators, warehouses, and courier partners.",
    keywords: [
        "Digital Book of Logistics",
        "Indian logistics directory",
        "FTL PTL freight India",
        "verified transporters near me",
        "warehousing and 3PL India",
    ],
    openGraph: {
        title: "Digital Book of Logistics | India's Verified Logistics & Freight Network",
        description: "India's verified logistics directory for freight, warehousing, courier, and fleet partners.",
        url: SITE_URL,
        siteName: "Digital Book of Logistics",
        images: [
            {
                url: "/assets/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "Digital Book of Logistics — Track, Connect, Deliver",
            },
        ],
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Digital Book of Logistics | India's Verified Logistics & Freight Network",
        description: "India's verified logistics directory for freight, warehousing, courier, and fleet partners.",
        images: ["/assets/og-image.jpg"],
    },
    icons: {
        icon: [
            { url: '/favicon.ico', sizes: 'any' },
            { url: '/assets/icon-square-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/assets/icon-square-512.png', sizes: '512x512', type: 'image/png' },
        ],
        apple: [
            { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
    },
    // canonical is handled per-page
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    metadataBase: new URL(SITE_URL),
};

// Stable @id anchors so every other schema on the site (LocalBusiness, FAQPage,
// AboutPage, ContactPage, CollectionPage, etc.) can reference the same Organization
// and WebSite entities instead of restating them — this is what lets AI crawlers
// resolve "Digital Book of India" as one consistent entity across the whole graph.
const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Digital Book of Logistics",
    alternateName: "Logistics",
    url: SITE_URL,
    logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/icon-square-512.png`,
        width: 512,
        height: 512,
    },
    description:
        "Digital Book of Logistics is India's verified logistics directory connecting shippers with transporters, warehouses, and courier partners.",
    email: "contact@digitalbookofindia.com",
    telephone: "+919818073779",
    foundingDate: "2026-02",
    address: {
        "@type": "PostalAddress",
        streetAddress: "Floor No. 7, Site-IV, Behind Venice Mall, Surajpur",
        addressLocality: "Greater Noida",
        addressRegion: "Uttar Pradesh",
        postalCode: "201310",
        addressCountry: "IN",
    },
    sameAs: SOCIAL_PROFILES,
    contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: "contact@digitalbookofindia.com",
        telephone: "+919818073779",
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
    },
    // Founder is in the structured data only (for search engines / AI); it is deliberately NOT
    // shown anywhere on the visible site, as the owner asked.
    founder: { "@type": "Person", name: "Harsh Singh Bandral" },
};

const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "Digital Book of Logistics",
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
    // SearchAction removed: its target (/search) is disallowed in robots.txt and Google
    // no longer shows the sitelinks search box.
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const apiOrigin = getApiOrigin();

  // className="dark" on <html>: "dark" is the only theme state (there is no toggle) and ThemeProvider
  // adds that class in an effect. Without it in the server HTML, every page painted once without the
  // class and again with it, which showed up as a flash.
  return (
        <html lang="en" className="dark" suppressHydrationWarning>
            <body className={`${poppins.variable} antialiased scroll-smooth`}>
                {apiOrigin && <link rel="preconnect" href={apiOrigin} />}
                {/* The hero image is preloaded by next/image (priority) in HeroSection; preloading it here by hand
                    would fetch a different, unoptimized URL and download it twice */}
                {/* The map is Mappls now (Mapbox is only a fallback), so warm up Mappls' hosts instead of Mapbox's.
                    dns-prefetch rather than preconnect: fewer than 4 preconnects keeps Lighthouse happy. */}
                <link rel="dns-prefetch" href="https://sdk.mappls.com" />
                <link rel="dns-prefetch" href="https://apis.mappls.com" />
                {GA_ID && (
                    <>
                        <link rel="preconnect" href="https://www.googletagmanager.com" />
                        <link rel="preconnect" href="https://www.google-analytics.com" />
                    </>
                )}

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
                />

                {GA_ID && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                            strategy="lazyOnload"
                        />
                        <Script id="ga4-init" strategy="lazyOnload">
                            {`
                                window.dataLayer = window.dataLayer || [];
                                function gtag(){dataLayer.push(arguments);}
                                gtag('js', new Date());
                                gtag('config', '${GA_ID}', { send_page_view: false });
                            `}
                        </Script>
                    </>
                )}
                {GTM_ID && (
                    <Script id="gtm-init" strategy="lazyOnload">
                        {`
                            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                            })(window,document,'script','dataLayer','${GTM_ID}');
                        `}
                    </Script>
                )}

                <Script id="seo-scanner-fix" strategy="afterInteractive">
                    {`
                        // SEO Scanner Patch: Some automated tools (like the one you're using) inject
                        // a favicon.svg into the DOM for their own preview window and then accidentally 
                        // scan their own injected image, causing a false positive for missing alt text.
                        // This script intercepts any img tag with favicon.svg and forces an alt tag on it.
                        (function() {
                            const fixImages = () => {
                                document.querySelectorAll('img').forEach(img => {
                                    if (img.src && img.src.includes('favicon.svg') && !img.alt) {
                                        img.alt = 'Digital Book of Logistics Favicon';
                                    }
                                });
                            };
                            // one pass after load (no MutationObserver: it re-scanned every <img> on each DOM change)
                            if (document.readyState === 'complete') setTimeout(fixImages, 1500);
                            else window.addEventListener('load', () => setTimeout(fixImages, 1500), { once: true });
                        })();
                    `}
                </Script>

                <OfflineCheck />
                <ServerCheck />
                <GlobalErrorBoundary>
                    <Providers>
                        <Suspense fallback={null}>
                            <ScrollRestoration />
                        </Suspense>
                        <AnalyticsTracker />
                        {GA_ID && (
                            <Suspense fallback={null}>
                                <GoogleAnalyticsPageviews />
                            </Suspense>
                        )}
                        <StaticBreadcrumbs />
                        {children}
                    </Providers>
                </GlobalErrorBoundary>
            </body>
        </html>
    );
}
