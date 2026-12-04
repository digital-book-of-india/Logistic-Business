import Link from "next/link";
import Image from "next/image";
import {
    ArrowRight, BadgeCheck, Boxes, MapPin, Package, Plane, Search, Ship, Snowflake, Target, Truck, Eye, Warehouse, Network,
} from "lucide-react";
import ErpFeatures from "@/components/ErpFeatures";
import { Faqs, IconCards, Section, SectionTitle, Steps } from "@/components/Sections";

const SERVICES = [
    { icon: Truck, title: "Freight & Trucking", text: "FTL, PTL and mini-truck transport across India." },
    { icon: Warehouse, title: "Warehousing & Cold Storage", text: "Warehouse, godown and cold-chain storage partners." },
    { icon: Boxes, title: "Packers & Movers", text: "Verified partners for home and office shifting." },
    { icon: Package, title: "Courier & Parcel", text: "Express delivery and last-mile courier partners." },
    { icon: Plane, title: "Freight Forwarding", text: "Air, sea and rail cargo with customs clearance support." },
    { icon: Network, title: "Fleet & Supply Chain", text: "Fleet booking and end-to-end supply chain work." },
];

const SPECIALITIES = [
    "Packers & Movers", "Fleet Management", "Cold Chain Logistics", "Pharma & Medical Logistics", "Railway Freight",
    "International Shipping", "Warehouse & Godown", "Industrial Goods Transportation", "Express Delivery", "Truck Transportation",
    "Agri & Perishables Logistics", "Supply Chain Management", "Freight Forwarding", "Last-Mile Delivery", "Customs Clearance",
    "Fleet Tracking & Technology",
];

const WHY = [
    { icon: Search, title: "Search by pincode and city", text: "Find logistics partners where your freight starts and ends." },
    { icon: BadgeCheck, title: "Verified listings", text: "A logistics-only network, so shippers reach the right businesses." },
    { icon: MapPin, title: "Built for Pan-India lanes", text: "From a local packers team to a national freight company." },
    { icon: Snowflake, title: "Every speciality", text: "Dry cargo, cold chain, pharma, parcel, rail, air and sea." },
];

const heading = "text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl";
const wrap = "mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8";

export default function AboutContent() {
    return (
        <main className="bg-[#f3f7fb] pt-24">
            <section className={`${wrap} grid items-center gap-8 py-8 lg:grid-cols-2`}>
                <div className="text-center lg:text-left">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">About Pincode Partner Logistics</p>
                    <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-[#0d1d3a] sm:text-5xl">
                        Building India&apos;s <span className="text-[#2563eb]">Logistics Network</span>
                    </h1>
                    <p className="mt-4 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
                        Shippers, transporters, packers &amp; movers, warehouses, freight forwarders, fleet operators and courier partners,
                        together on one platform. Find them by pincode, city or service, and run your operations with our logistics ERP.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
                        <Link href="/explore-categories" className="inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-6 py-3 text-sm font-black text-white hover:bg-[#1e40af]">
                            Explore listings <ArrowRight size={16} />
                        </Link>
                        <Link href="/community/register" className="inline-flex items-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-black text-[#0d1d3a] hover:border-blue-400">
                            Register your business
                        </Link>
                    </div>
                </div>
                <Image src="/assets/logistics-hub.webp" alt="Logistics hub with warehouse, trucks, containers and cargo plane" width={1457} height={1080} priority sizes="(max-width: 1024px) 100vw, 600px" className="h-auto w-full" />
            </section>

            <section className="bg-white py-12">
                <div className={`${wrap} grid gap-5 md:grid-cols-3`}>
                    {[
                        { icon: Ship, title: "Our Story", text: "Shippers still rely on scattered contacts, word of mouth and unverified brokers to move goods. We are bringing verified logistics partners together under one trusted directory." },
                        { icon: Eye, title: "Our Vision", text: "Every logistics partner, whether a local movers team, a fleet owner, a cold-chain operator or a national carrier, can build a digital presence and reach shippers easily." },
                        { icon: Target, title: "Our Mission", text: "Make finding verified transporters, warehouses and freight partners simple for every shipper in India, and help logistics businesses grow with technology." },
                    ].map((c) => (
                        <div key={c.title} className="rounded-3xl border border-slate-200 bg-[#f8fafd] p-7">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white"><c.icon size={22} /></span>
                            <h2 className="mt-4 text-xl font-black text-[#0d1d3a]">{c.title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className={`${wrap} py-12 text-center`}>
                <h2 className={heading}>What We Cover</h2>
                <div className="mt-8 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
                    {SERVICES.map((s) => (
                        <div key={s.title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <s.icon size={26} className="shrink-0 text-[#2563eb]" />
                            <div>
                                <h3 className="font-extrabold text-[#0d1d3a]">{s.title}</h3>
                                <p className="mt-1 text-sm text-slate-600">{s.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <ul className="mt-8 flex flex-wrap justify-center gap-2">
                    {SPECIALITIES.map((s) => (
                        <li key={s} className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700">{s}</li>
                    ))}
                </ul>
            </section>

            <Section white>
                <SectionTitle eyebrow="Who we serve" title="One Network for" accent="Everyone in Logistics" text="Each business in the chain has a different job. The platform is built so that each can find the others and work with clear information." />
                <IconCards cards={[
                    { icon: Package, title: "Shippers & Manufacturers", text: "Search carriers, warehouses and couriers by pincode and service, and ask for quotes directly." },
                    { icon: Truck, title: "Transporters & Fleet Owners", text: "List your lanes and vehicle types so shippers on your routes can find you." },
                    { icon: Warehouse, title: "Warehouses & 3PL", text: "Show location, storage type and services such as cold chain and fulfilment." },
                    { icon: Boxes, title: "Courier & Movers", text: "Reach customers for parcels, last-mile delivery and relocation in your area." },
                ]} />
            </Section>

            <Section>
                <SectionTitle eyebrow="For shippers" title="How You" accent="Move Freight" />
                <Steps steps={[
                    { title: "Search", text: "By pincode, city or service type." },
                    { title: "Compare", text: "Check capability, coverage and listing details." },
                    { title: "Connect", text: "Call or message the partner and agree terms." },
                    { title: "Track", text: "Follow your shipment with its AWB number." },
                ]} />
            </Section>

            <Section white>
                <SectionTitle eyebrow="For partners" title="How You" accent="Get Listed" />
                <Steps steps={[
                    { title: "Register", text: "Add your business and contact details." },
                    { title: "Verify", text: "Submit the documents asked for in registration." },
                    { title: "Complete profile", text: "Lanes, fleet, storage, photos and timings." },
                    { title: "Get enquiries", text: "Shippers reach you from your listing." },
                ]} />
            </Section>

            <ErpFeatures />

            <Section>
                <SectionTitle eyebrow="Questions" title="Frequently" accent="Asked" />
                <Faqs faqs={[
                    { q: "What is Pincode Partner Logistics?", a: "A logistics-only directory that brings shippers, transporters, warehouses, movers, forwarders and couriers together, with a logistics ERP for running operations." },
                    { q: "Is it only for large companies?", a: "No. A single-truck owner or a local movers team can list as well as a national carrier." },
                    { q: "What does the ERP cover?", a: "Booking, fleet and trips, hubs and delivery, tracking, proof of delivery, billing, COD, e-way bill records, warehouse, tariffs, clients and reports." },
                    { q: "How do I register my business?", a: "Use the Register Business button and follow the steps. The How to Register page explains each one." },
                ]} />
            </Section>


            <section className={`${wrap} py-12 text-center`}>
                <h2 className={heading}>Why Pincode Partner Logistics</h2>
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {WHY.map((w) => (
                        <div key={w.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                            <w.icon size={26} className="mx-auto text-[#2563eb]" />
                            <h3 className="mt-3 font-extrabold text-[#0d1d3a]">{w.title}</h3>
                            <p className="mt-1.5 text-sm text-slate-600">{w.text}</p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
