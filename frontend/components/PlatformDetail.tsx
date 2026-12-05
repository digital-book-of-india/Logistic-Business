import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight, Settings } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BODY } from "@/components/Sections";
import type { PlatformItem } from "@/lib/platform";

// Shared page body for one ERP feature or one logistics service: same light theme as the
// rest of the site (#f3f7fb / white, #0d1d3a text, #2563eb accent), with soft rounded rows
// instead of hard-bordered boxes.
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
            <main className="bg-white pt-20">
                {/* Hero */}
                <section className="relative overflow-hidden bg-gradient-to-br from-[#eaf2fb] via-[#eef5fc] to-white px-4 py-14 sm:px-6 lg:py-20">
                    <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-blue-200/60 to-blue-400/30 blur-[90px]" />
                    <div className="pointer-events-none absolute right-0 top-0 h-full w-[55%] [mask-image:linear-gradient(to_left,black,transparent)]">
                        <svg viewBox="0 0 600 500" className="h-full w-full" preserveAspectRatio="xMaxYMid slice">
                            <path d="M50,500 C250,420 200,120 600,0 L600,500 Z" fill="url(#heroWave)" opacity="0.5" />
                            <defs>
                                <linearGradient id="heroWave" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#bfdbfe" />
                                    <stop offset="100%" stopColor="#60a5fa" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>

                    <div className="relative z-10 mx-auto max-w-[1100px]">
                        <span className="inline-flex items-center gap-2 rounded-full bg-blue-100/80 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-[#1d4ed8]">
                            <Settings size={13} /> {eyebrow}
                        </span>
                        <h1 className="mt-4 max-w-2xl text-4xl font-black tracking-tight text-[#0d1d3a] sm:text-5xl">
                            {item.name.split(" ").slice(0, -1).join(" ")}{" "}
                            <span className="text-[#2563eb]">{item.name.split(" ").slice(-1)}</span>
                        </h1>
                        <p className="mt-4 max-w-xl text-base font-bold leading-snug text-[#17284a]">{item.summary}</p>
                        <p className={`mt-3 max-w-2xl ${BODY}`}>{item.overview}</p>
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <Link
                                href={cta.href}
                                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-7 py-3 text-sm font-black text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)] transition hover:brightness-110 active:scale-95"
                            >
                                {cta.label} <ArrowRight size={16} />
                            </Link>
                            <Link
                                href={base}
                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-7 py-3 text-sm font-black text-[#0d1d3a] transition hover:border-blue-300 hover:text-[#2563eb]"
                            >
                                See all {base === "/features" ? "features" : "services"}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Everything in X — soft rounded rows */}
                <section className="px-4 py-14 sm:px-6 sm:py-16">
                    <div className="mx-auto max-w-5xl">
                        <div className="text-center">
                            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">What you get</p>
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                                Everything in <span className="text-[#2563eb]">{item.name}</span>
                            </h2>
                        </div>

                        <div className="mt-10 grid gap-3.5 sm:grid-cols-2">
                            {item.points.map((p) => (
                                <div
                                    key={p.title}
                                    className="group flex items-start gap-4 rounded-2xl bg-[#f6f9fd] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_30px_-12px_rgba(37,99,235,0.25)]"
                                >
                                    <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#2563eb] shadow-sm transition-colors duration-300 group-hover:bg-[#2563eb] group-hover:text-white">
                                        <p.icon size={19} />
                                    </span>
                                    <div>
                                        <h3 className="text-[15px] font-black tracking-tight text-[#0d1d3a]">{p.title}</h3>
                                        <p className={`mt-1 ${BODY}`}>{p.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* How It Works — connected row of soft cards */}
                <section className="bg-[#f3f7fb] px-4 py-14 sm:px-6 sm:py-16">
                    <div className="mx-auto max-w-6xl">
                        <div className="text-center">
                            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">Step by step</p>
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                                How It <span className="text-[#2563eb]">Works</span>
                            </h2>
                        </div>

                        <div className="mt-10 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
                            {item.steps.map((s, i) => (
                                <div key={s.title} className="flex items-center gap-3 lg:flex-1">
                                    <div className="flex flex-1 items-center gap-3.5 rounded-2xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.12)]">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-sm font-black text-white">
                                            {i + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-black tracking-tight text-[#0d1d3a]">{s.title}</h3>
                                            <p className="mt-0.5 text-xs font-medium leading-snug text-[#33456b]">{s.text}</p>
                                        </div>
                                    </div>
                                    {i < item.steps.length - 1 && (
                                        <ChevronRight size={18} className="hidden shrink-0 text-blue-300 lg:block" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ — individual soft rows */}
                <section className="px-4 py-14 sm:px-6 sm:py-16">
                    <div className="mx-auto max-w-3xl">
                        <div className="text-center">
                            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">Questions</p>
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                                Common <span className="text-[#2563eb]">Questions</span>
                            </h2>
                        </div>

                        <div className="mt-8 space-y-3">
                            {item.faqs.map((f) => (
                                <details
                                    key={f.q}
                                    className="group rounded-2xl bg-[#f6f9fd] px-5 py-4 transition-colors open:bg-white open:shadow-[0_10px_30px_-14px_rgba(15,23,42,0.18)] sm:px-6"
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-[#0d1d3a] sm:text-base">
                                        {f.q}
                                        <ChevronDown size={18} className="shrink-0 text-[#2563eb] transition group-open:rotate-180" />
                                    </summary>
                                    <p className={`mt-2.5 ${BODY}`}>{f.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Explore others */}
                <section className="bg-[#f3f7fb] px-4 py-12 text-center sm:px-6">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">More</p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                        Explore <span className="text-[#2563eb]">Others</span>
                    </h2>
                    <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2.5">
                        {items.filter((x) => x.slug !== item.slug).map((x) => (
                            <Link
                                key={x.slug}
                                href={`${base}/${x.slug}`}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0d1d3a] shadow-sm transition hover:-translate-y-0.5 hover:text-blue-700 hover:shadow-md"
                            >
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-[#2563eb]">
                                    <x.icon size={13} />
                                </span>
                                {x.name}
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Bottom CTA banner */}
                <section className="px-4 pb-16 sm:px-6">
                    <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-3xl bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] p-7 text-center shadow-[0_20px_45px_-18px_rgba(37,99,235,0.5)] sm:flex-row sm:p-10 sm:text-left">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
                            <Icon size={26} />
                        </span>
                        <div className="flex-1">
                            <h3 className="text-lg font-black text-white sm:text-xl">
                                Run a fleet, warehouse, or courier? Get discovered on Pincode Partner.
                            </h3>
                            <p className="mt-1 text-sm font-medium text-blue-100">
                                Register your logistics business in minutes and connect with shippers searching for verified carriers right now.
                            </p>
                        </div>
                        <Link
                            href="/community/register"
                            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-black text-[#1d4ed8] shadow-md transition hover:bg-blue-50 active:scale-95"
                        >
                            Register Your Business <ArrowRight size={16} />
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
