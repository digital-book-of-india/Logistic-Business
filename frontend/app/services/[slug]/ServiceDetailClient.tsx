"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DBI_SERVICES, getService } from "@/lib/servicesData";

export default function ServiceDetailClient({ slug }: { slug: string }) {
    const service = getService(slug);
    if (!service) return null;
    const others = DBI_SERVICES.filter((s) => s.slug !== slug);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <main className="pt-36 pb-24">
                <div className="mx-auto w-full max-w-3xl px-4">
                    <Link href="/services" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={16} /> All services
                    </Link>

                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
                        <div style={{ background: service.bg }} className="relative aspect-[3/2] w-full max-w-md overflow-hidden rounded-3xl shadow-lg">
                            <Image src={service.image} alt={service.name} fill priority sizes="(max-width: 640px) 100vw, 448px" className="object-contain" />
                        </div>
                        <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">{service.name}</h1>
                        <p className="mt-2 text-base font-semibold text-[#2563eb] sm:text-lg">{service.tagline}</p>
                        <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">{service.description}</p>

                        <div className="mt-6 flex flex-wrap gap-2">
                            {service.points.map((p) => (
                                <span key={p} className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-semibold">
                                    {p}
                                </span>
                            ))}
                        </div>
                    </motion.div>

                    <h2 className="mb-4 mt-12 text-lg font-extrabold">More services</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {others.map((s) => (
                            <Link
                                key={s.slug}
                                href={s.href ?? `/services/${s.slug}`}
                                className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-[#2563eb]/40 hover:shadow-md"
                            >
                                <span style={{ background: s.bg }} className="relative aspect-[3/2] w-[72px] shrink-0 overflow-hidden rounded-xl">
                                    <Image src={s.image} alt="" fill sizes="72px" className="object-contain" />
                                </span>
                                <span className="min-w-0 flex-1 text-sm font-bold">{s.name}</span>
                                <ArrowRight size={16} className="text-muted-foreground group-hover:text-[#2563eb]" />
                            </Link>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
