"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { useTheme } from "@/components/ThemeProvider";
import { motion } from "framer-motion";
import { FileText as FileTextIcon, Shield as ShieldIcon, Lock as LockIcon, Globe as GlobeIcon, Scale as ScaleIcon, AlertCircle as AlertCircleIcon } from "lucide-react";

export default function CookiesClient() {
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
                            <FileTextIcon className="text-primary w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Cookies Policy</h1>
                            <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold mt-1">Last Updated: August 2026</p>
                        </div>
                    </div>

                    <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground leading-relaxed">
                        <section>
                            <p>Pincode Partner uses cookies and similar technologies to make our website work properly and to understand how people use it.</p>
                        </section>

                        <section id="section-1">
                            <h2 className="text-2xl font-bold text-foreground mb-4">1. What Are Cookies?</h2>
                            <p>Cookies are small pieces of information that a website may store on your device when you visit it.</p>
                            <p>They help websites remember certain information and provide a better and more reliable experience.</p>
                        </section>

                        <section id="section-2">
                            <h2 className="text-2xl font-bold text-foreground mb-4">2. How Pincode Partner Uses Cookies</h2>
                            <p>We may use cookies and similar technologies to:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2 mb-4">
                                <li>keep users signed in;</li>
                                <li>remember certain preferences;</li>
                                <li>maintain website functionality;</li>
                                <li>support features such as carts or account sessions;</li>
                                <li>understand how visitors use the website;</li>
                                <li>improve website performance; and</li>
                                <li>provide map and other technical features.</li>
                            </ul>
                        </section>

                        <section id="section-3">
                            <h2 className="text-2xl font-bold text-foreground mb-4">3. Types of Cookies We May Use</h2>
                            <h3 className="text-xl font-bold text-foreground mt-6 mb-2">Essential Cookies</h3>
                            <p>These cookies are needed for important website functions, such as account access, security and basic website operation.</p>
                            <h3 className="text-xl font-bold text-foreground mt-6 mb-2">Preference and Functional Technologies</h3>
                            <p>These help us remember certain choices and preferences so that the website works more conveniently for you.</p>
                            <h3 className="text-xl font-bold text-foreground mt-6 mb-2">Analytics Cookies</h3>
                            <p>We use analytics technologies, including Google Analytics and Google Tag Manager, to understand how visitors use our website.</p>
                            <p>For example, this may help us understand which pages are being used, how visitors navigate the website and where improvements may be needed.</p>
                            <h3 className="text-xl font-bold text-foreground mt-6 mb-2">Location and Map Technologies</h3>
                            <p>When you use location-based features, technologies used by our map service providers may process information necessary to provide map and location-related functionality.</p>
                        </section>

                        <section id="section-4">
                            <h2 className="text-2xl font-bold text-foreground mb-4">4. Third-Party Services</h2>
                            <p>Some features of Pincode Partner may involve third-party service providers.</p>
                            <p>These providers may use their own technologies in accordance with their respective privacy and cookie practices.</p>
                            <p>Third-party services used by Pincode Partner may include services relating to analytics, maps, payments, identity/business verification and website infrastructure.</p>
                        </section>

                        <section id="section-5">
                            <h2 className="text-2xl font-bold text-foreground mb-4">5. Managing Cookies</h2>
                            <p>Depending on the type of cookie or technology involved, you may be able to control or delete cookies through your browser settings.</p>
                            <p>You can also control location permissions through your browser or device settings.</p>
                            <p>Please note that disabling certain technologies may affect some features of the website.</p>
                        </section>

                        <section id="section-6">
                            <h2 className="text-2xl font-bold text-foreground mb-4">6. Changes to This Policy</h2>
                            <p>We may update this Cookies Policy when our website, technology or applicable legal requirements change.</p>
                            <p>The latest version will always be published on this page.</p>
                        </section>

                        <section id="section-7">
                            <h2 className="text-2xl font-bold text-foreground mb-4">7. Contact</h2>
                            <p>For questions regarding cookies or privacy, contact us at:</p>
                            <p><ObfuscatedEmail user="contact" domain="pincodepartner.com" className="text-primary underline" /></p>
                        </section>
                    </div>
                </motion.div>
            </main>
            <Footer />
        </div>
    );
}
