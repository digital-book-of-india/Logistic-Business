"use client";

import { motion } from "framer-motion";
import { ArrowRight, MapPin, ShieldCheck, Zap, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const POINTS = [
    { icon: MapPin, label: ["Pan-India", "Network"] },
    { icon: ShieldCheck, label: ["Verified", "Partners"] },
    { icon: Zap, label: ["Faster", "Turnaround"] },
    { icon: Lock, label: ["Reliable", "& Secure"] },
];

export default function LogisticsPartnerSection() {
    return (
        <section id="logistics-partner" className="relative w-full overflow-hidden bg-[#f3f7fb] py-6 sm:py-9 lg:py-12">
            <div className="pointer-events-none absolute left-0 top-0 h-full w-[60%] bg-gradient-to-r from-[#e5eff9]/95 via-[#eff5fb]/50 to-transparent" />

            <div className="container relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Illustration: below the text on phones, left side on desktop */}
                <motion.div
                    className="order-2 lg:order-1 lg:col-span-6"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <div className="relative mx-auto aspect-[1451/1084] w-full max-w-[720px]">
                        <Image
                            src="/assets/logistics-partner.webp"
                            alt="Freight, warehousing, last-mile delivery, cargo, packaging and verified partners on Pincode Partner"
                            fill
                            className="select-none object-contain [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]"
                            sizes="(max-width: 1024px) 100vw, 720px"
                        />
                    </div>
                </motion.div>

                <motion.div
                    className="order-1 text-center lg:order-2 lg:col-span-6 lg:text-left"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                >
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[11px] font-extrabold text-[#0d1d3a] shadow-sm sm:text-xs">
                        <MapPin className="h-4 w-4 text-[#2563eb]" />
                        Pincode Partner Logistics Network
                    </div>

                    <h2 className="font-display mt-4 text-3xl font-black !leading-[1.2] tracking-tight text-[#0d1d3a] sm:text-4xl lg:text-[44px] xl:text-[54px]">
                        Your Complete
                        <span className="block text-[#2563eb]">Logistics Partner</span>
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-sm font-medium leading-relaxed text-slate-600 sm:text-base lg:mx-0">
                        A unified platform to connect shippers, transporters, warehouse providers and logistics service
                        partners across India.
                    </p>

                    <Link
                        href="/nearby-map"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-9 py-3.5 text-sm font-black text-white shadow-[0_8px_22px_rgba(29,78,216,0.32)] transition-all duration-300 hover:bg-[#1e40af] active:scale-95"
                    >
                        Explore Platform
                        <ArrowRight className="h-4 w-4" />
                    </Link>

                    <ul className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-blue-100 lg:mx-0">
                        {POINTS.map(({ icon: Icon, label }) => (
                            <li key={label.join(" ")} className="flex flex-col items-center gap-2 px-2 text-center">
                                <Icon className="h-7 w-7 text-[#2563eb]" strokeWidth={1.8} />
                                <span className="text-xs font-bold leading-snug text-[#0d1d3a] sm:text-[13px]">
                                    {label[0]}
                                    <span className="block">{label[1]}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </motion.div>
            </div>
        </section>
    );
}
