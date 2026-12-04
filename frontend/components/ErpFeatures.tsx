import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ERP_FEATURES } from "@/lib/platform";

// The ERP feature grid: used on the homepage and on /features
export default function ErpFeatures({ heading = "h2" }: { heading?: "h1" | "h2" }) {
    const Title = heading;
    return (
        <section id="erp-features" className="w-full bg-white py-10 sm:py-14">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">Logistics ERP</p>
                    <Title className="mt-2 text-3xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                        Main Features to Run Your <span className="text-[#2563eb]">Logistics Business</span>
                    </Title>
                    <p className="mx-auto mt-3 max-w-2xl text-sm font-semibold leading-relaxed text-[#33456b] sm:text-base">
                        From booking to billing, manage shipments, fleet, hubs, deliveries, warehouses and accounts on one platform. Every team works on the same data, so nothing has to be entered twice.
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {ERP_FEATURES.map((f) => (
                        <Link
                            key={f.slug}
                            href={`/features/${f.slug}`}
                            className="group flex flex-col rounded-2xl border border-slate-200 bg-[#f8fafd] p-5 transition hover:-translate-y-1 hover:border-blue-400 hover:bg-white hover:shadow-lg"
                        >
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm">
                                <f.icon size={20} />
                            </span>
                            <h3 className="mt-4 text-base font-extrabold text-[#0d1d3a]">{f.name}</h3>
                            <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-[#33456b]">{f.summary}</p>
                            <ul className="mt-3 flex-1 space-y-1.5 border-t border-slate-200 pt-3">
                                {f.points.slice(0, 4).map((p) => (
                                    <li key={p.title} className="flex items-start gap-2 text-xs font-bold text-[#0d1d3a]">
                                        <p.icon size={14} className="mt-px shrink-0 text-[#2563eb]" /> {p.title}
                                    </li>
                                ))}
                            </ul>
                            <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-[#2563eb]">
                                Learn more <ArrowRight size={13} className="transition group-hover:translate-x-1" />
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
