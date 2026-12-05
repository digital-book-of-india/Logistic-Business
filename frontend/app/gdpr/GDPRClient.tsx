"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { useTheme } from "@/components/ThemeProvider";
import { motion } from "framer-motion";
import { Shield as ShieldIcon, FileText as FileTextIcon, Lock as LockIcon, Globe as GlobeIcon, Scale as ScaleIcon, AlertCircle as AlertCircleIcon } from "lucide-react";

export default function GDPRClient() {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main className="pt-40 pb-20 container mx-auto px-4 max-w-5xl">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-[2.5rem] p-8 md:p-16 border backdrop-blur-xl shadow-2xl ${isLight ? 'bg-white/90 border-slate-200' : 'bg-white/5 border-white/10'}`}
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                            <ShieldIcon className="text-primary w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">GDPR & European Data Protection</h1>
                            <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold mt-1">Last Updated: August 2026</p>
                        </div>
                    </div>

                    <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground leading-relaxed">
                        <section>
                            <p>Pincode Partner is an India-based verified logistics and freight network connecting shippers with transporters, FTL/PTL fleet operators, warehouses and courier partners, providing related services primarily to users and businesses in India.</p>
                            <p>At present, Pincode Partner does not target or provide registration services to users outside India.</p>
                            <p>However, if the General Data Protection Regulation (&quot;GDPR&quot;) or another applicable data-protection law applies to a particular individual or processing activity, we will handle personal information in accordance with the requirements applicable to that processing.</p>
                        </section>

                        <section id="section-1">
                            <h2 className="text-2xl font-bold text-foreground mb-4">1. What Information May Be Covered?</h2>
                            <p>Depending on how you use Pincode Partner, this may include:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2 mb-4">
                                <li>name;</li>
                                <li>email address;</li>
                                <li>mobile number;</li>
                                <li>account information;</li>
                                <li>business information;</li>
                                <li>location information;</li>
                                <li>IP address and device information;</li>
                                <li>reviews and other content you submit;</li>
                                <li>payment-related information;</li>
                                <li>identity and verification information; and</li>
                                <li>information collected through cookies and analytics technologies.</li>
                            </ul>
                        </section>

                        <section id="section-2">
                            <h2 className="text-2xl font-bold text-foreground mb-4">2. Why Do We Process Personal Information?</h2>
                            <p>Depending on the circumstances, information may be processed to:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2 mb-4">
                                <li>create and manage accounts;</li>
                                <li>provide Pincode Partner services;</li>
                                <li>create and manage business listings;</li>
                                <li>verify business identity;</li>
                                <li>process payments;</li>
                                <li>provide location and map features;</li>
                                <li>communicate with users;</li>
                                <li>maintain platform security;</li>
                                <li>prevent fraud and misuse;</li>
                                <li>comply with legal requirements; and</li>
                                <li>improve our services.</li>
                            </ul>
                        </section>

                        <section id="section-3">
                            <h2 className="text-2xl font-bold text-foreground mb-4">3. Your GDPR Rights</h2>
                            <p>Where the GDPR applies, you may have rights including:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2 mb-4">
                                <li>the right to know whether we process your personal data;</li>
                                <li>the right to access your personal data;</li>
                                <li>the right to correct inaccurate information;</li>
                                <li>the right to request deletion of your information;</li>
                                <li>the right to request restriction of certain processing;</li>
                                <li>the right to object to certain processing;</li>
                                <li>the right to receive certain information in a portable format; and</li>
                                <li>the right to withdraw consent where processing is based on consent.</li>
                            </ul>
                            <p>These rights are subject to the conditions and exceptions provided under applicable law.</p>
                            <p>The GDPR can apply to organizations outside the EU/EEA in certain circumstances, including where their processing activities are connected with offering goods or services to individuals in the EU/EEA or monitoring their behavior there.</p>
                        </section>

                        <section id="section-4">
                            <h2 className="text-2xl font-bold text-foreground mb-4">4. How to Make a Request</h2>
                            <p>If you believe the GDPR applies to you and you wish to exercise a data-protection right, please contact us at:</p>
                            <p><ObfuscatedEmail user="contact" domain="pincodepartner.com" className="text-primary underline" /></p>
                            <p>Please include enough information for us to understand your request. We may ask for reasonable information to verify your identity.</p>
                        </section>

                        <section id="section-5">
                            <h2 className="text-2xl font-bold text-foreground mb-4">5. International Processing</h2>
                            <p>Pincode Partner is based in India.</p>
                            <p>Where third-party service providers are involved in providing our services, information may be processed by those providers in accordance with their applicable terms and privacy practices.</p>
                            <p>Where applicable law requires additional safeguards for international data transfers, appropriate measures will be considered and implemented as required.</p>
                        </section>

                        <section id="section-6">
                            <h2 className="text-2xl font-bold text-foreground mb-4">6. No Unqualified &quot;GDPR Certification&quot;</h2>
                            <p>This page is intended to explain Pincode Partner&apos;s approach to European data protection. It should not be understood as a representation that Pincode Partner has obtained any GDPR certification or that GDPR applies to every Pincode Partner user or every processing activity.</p>
                        </section>

                        <section id="section-7">
                            <h2 className="text-2xl font-bold text-foreground mb-4">7. Changes</h2>
                            <p>We may update this page when our services, data-processing practices or applicable laws change.</p>
                        </section>
                    </div>
                </motion.div>
            </main>
            <Footer />
        </div>
    );
}
