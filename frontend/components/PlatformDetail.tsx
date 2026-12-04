import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Faqs, IconCards, LEAD, BODY, Section, SectionTitle, Steps } from "@/components/Sections";
import type { PlatformItem } from "@/lib/platform";

// Shared page body for one ERP feature or one logistics service
export default function PlatformDetail({
    item, items, base, eyebrow, cta,
}: {
    item: PlatformItem;
    items: PlatformItem[];
    base: "/features" | "/services";
    eyebrow: string;
    cta: { href: string; label: string };
}) {
    const Icon = item.icon;
    return (
        <>
            <Navbar />
            <main className="bg-[#f3f7fb] pt-20">
                <section className="bg-gradient-to-b from-[#e8f1fb] to-[#f3f7fb] px-4 py-14 text-center sm:px-6">
                    <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg">
                        <Icon size={30} />
                    </span>
                    <p className="mt-4 text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">{eyebrow}</p>
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0d1d3a] sm:text-5xl">{item.name}</h1>
                    <p className={`mx-auto mt-4 max-w-2xl ${LEAD}`}>{item.summary}</p>
                    <p className={`mx-auto mt-2 max-w-3xl ${BODY}`}>{item.overview}</p>
                    <Link href={cta.href} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-7 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#1e40af]">
                        {cta.label} <ArrowRight size={16} />
                    </Link>
                </section>

                <Section white>
                    <SectionTitle eyebrow="What you get" title="Everything in" accent={item.name} />
                    <IconCards cards={item.points} />
                </Section>

                <Section>
                    <SectionTitle eyebrow="Step by step" title="How It" accent="Works" />
                    <Steps steps={item.steps} />
                </Section>

                <Section white>
                    <SectionTitle eyebrow="Questions" title="Common" accent="Questions" />
                    <Faqs faqs={item.faqs} />
                </Section>

                <Section>
                    <SectionTitle eyebrow="More" title="Explore" accent="Others" />
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {items.filter((x) => x.slug !== item.slug).map((x) => (
                            <Link
                                key={x.slug}
                                href={`${base}/${x.slug}`}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0d1d3a] transition hover:border-blue-400 hover:text-blue-700"
                            >
                                <x.icon size={14} className="text-[#2563eb]" /> {x.name}
                            </Link>
                        ))}
                    </div>
                </Section>
            </main>
            <Footer />
        </>
    );
}
