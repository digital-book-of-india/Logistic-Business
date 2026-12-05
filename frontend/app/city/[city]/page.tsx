import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CityListings, { type CardItem } from "@/components/CityListings";
import { SITE_URL, WEBSITE_ID, breadcrumbJsonLd, businessPathSegment } from "@/lib/schema";
import { MIN_CITY_LISTINGS, getAllBusinesses, groupByCity } from "@/lib/publicBusinesses";

type Params = Promise<{ city: string }>;

export const revalidate = 3600;

async function loadCity(slug: string) {
    const groups = groupByCity(await getAllBusinesses());
    return groups.get(slug.toLowerCase()) || null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { city } = await params;
    const group = await loadCity(city);
    if (!group) notFound();
    const place = group.state ? `${group.name}, ${group.state}` : group.name;
    const url = `${SITE_URL}/city/${group.slug}`;
    const description = `${group.items.length} transporter, courier and warehousing listings in ${place} on Pincode Partner: browse by category and open each listing for address, contact details and location.`;
    return {
        title: `Logistics Partners in ${group.name}`,
        description,
        alternates: { canonical: url },
        // Thin city pages stay out of the index until they have enough real listings.
        robots:
            group.items.length >= MIN_CITY_LISTINGS
                ? { index: true, follow: true }
                : { index: false, follow: true },
        openGraph: { title: `Logistics Partners in ${group.name}`, description, url, siteName: "Pincode Partner", type: "website" },
    };
}

export default async function CityPage({ params }: { params: Params }) {
    const { city } = await params;
    const group = await loadCity(city);
    if (!group) notFound();

    const place = group.state ? `${group.name}, ${group.state}` : group.name;
    const url = `${SITE_URL}/city/${group.slug}`;

    // category -> count, biggest first
    const counts = new Map<string, number>();
    for (const b of group.items) {
        const c = (b.businessCategory || "").trim();
        if (c) counts.set(c, (counts.get(c) || 0) + 1);
    }
    const categories = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

    const items = [...group.items].sort((a, b) =>
        (a.brandName || a.businessName || "").localeCompare(b.brandName || b.businessName || "")
    );

    // Only the fields the card needs are sent to the client component.
    const cards: CardItem[] = items.map((b) => ({
        _id: b._id,
        brandName: b.brandName,
        businessName: b.businessName,
        businessCategory: b.businessCategory,
        mainCategoryName: b.mainCategoryName,
        subcategory: b.subcategory,
        area: b.area,
        locality: b.locality,
        city: b.city,
        registeredOfficeAddress: b.registeredOfficeAddress,
        gpsCoordinates: b.gpsCoordinates,
        primaryContactNumber: b.primaryContactNumber,
        officialWhatsAppNumber: b.officialWhatsAppNumber,
        coverImage: b.coverImage || b.bannerImage,
        gallery: (b.gallery || []).filter((g) => g && g.trim()).slice(0, 4),
        businessHours: b.businessHours,
        openingTime: b.openingTime,
        closingTime: b.closingTime,
        subscriptionStatus: b.subscriptionStatus,
    }));

    const jsonLd = [
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name: `Logistics Partners in ${group.name}`,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-IN",
            mainEntity: {
                "@type": "ItemList",
                numberOfItems: items.length,
                itemListElement: items.map((b, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    url: `${SITE_URL}/business/${businessPathSegment(b._id, b.brandName || b.businessName)}`,
                    name: b.brandName || b.businessName,
                })),
            },
        },
        breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            { name: "Find Logistics Partners", url: `${SITE_URL}/business` },
            { name: group.name, url },
        ]),
    ];

    return (
        <div className="min-h-screen bg-[#f8fafc] text-[#0d1d3a]">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <Navbar />
            <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-28 font-sans sm:px-6 sm:pt-32 lg:px-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-[#2563eb]">
                    <MapPin size={14} /> {place}
                </div>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-3xl">
                    Logistics Partners in <span className="text-[#2563eb]">{group.name}</span>
                </h1>
                <p className="mt-1 max-w-3xl text-sm text-slate-500">
                    {items.length} verified transporter, courier and warehousing {items.length === 1 ? "listing" : "listings"} in {place} on Pincode Partner,
                    India's logistics network. Open a listing to see its address, contact details and location on the map.
                </p>

                {categories.length > 0 && (
                    <>
                        <h2 className="mt-8 text-lg font-black text-[#0d1d3a] sm:text-xl">Categories in {group.name}</h2>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {categories.map(([name, n]) => (
                                <li key={name} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                                    {name} <span className="text-slate-400">({n})</span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                <h2 className="mt-8 text-lg font-black text-[#0d1d3a] sm:text-xl">All logistics partners in {group.name}</h2>
                <CityListings items={cards} />
            </main>
            <Footer />
        </div>
    );
}
