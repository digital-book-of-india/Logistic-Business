"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DBI_SERVICES } from "@/lib/servicesData";

export default function ServicesClient() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <main className="pt-36 pb-24">
                <div className="mx-auto w-full max-w-5xl px-4">
                    <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={16} /> Back to home
                    </Link>

                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
                        <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                            Everyday <span className="text-[#2563eb]">Apps</span>
                        </h1>
                        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
                            Choose the service you want to read about.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 gap-5 sm:auto-rows-fr sm:grid-cols-2">
                        {DBI_SERVICES.map((s, i) => (
                            <motion.div
                                key={s.slug}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={i === DBI_SERVICES.length - 1 && DBI_SERVICES.length % 2 === 1 ? "h-full sm:col-span-2" : "h-full"}
                            >
                                <Link
                                    href={s.href ?? `/services/${s.slug}`}
                                    className="group flex h-full items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#2563eb]/40 hover:shadow-lg"
                                >
                                    <span style={{ background: s.bg }} className="relative aspect-[3/2] w-32 shrink-0 overflow-hidden rounded-2xl shadow-md sm:w-44">
                                        <Image src={s.image} alt={s.name} fill sizes="176px" className="object-contain" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-lg font-extrabold leading-tight">{s.name}</span>
                                        <span className="mt-1 block text-sm font-semibold text-[#2563eb]">{s.tagline}</span>
                                        <span className="mt-1.5 line-clamp-3 block text-sm leading-snug text-muted-foreground">{s.description}</span>
                                        <span className="mt-2.5 flex flex-wrap gap-1.5">
                                            {s.points.map((p) => (
                                                <span key={p} className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-foreground/80">
                                                    {p}
                                                </span>
                                            ))}
                                        </span>
                                    </span>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:border-[#2563eb] group-hover:bg-[#2563eb] group-hover:text-white">
                                        <ArrowRight size={16} />
                                    </span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
