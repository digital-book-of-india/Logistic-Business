"use client";
import LegalPageLayout from "@/components/LegalPageLayout";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { Lock, ShieldCheck, Ban, MapPin } from "lucide-react";

const HIGHLIGHTS = [
    { icon: Ban, text: "We do not sell or rent your personal information." },
    { icon: ShieldCheck, text: "Verification data is access-limited and used for security." },
    { icon: MapPin, text: "Control location access from your browser or device." },
];

export default function PrivacyClient() {
    return (
        <LegalPageLayout
            eyebrow="Legal · Your Data"
            titleLead="Privacy"
            titleAccent="Policy"
            icon={Lock}
            lastUpdated="August 2026"
            highlights={HIGHLIGHTS}
        >
            <section>
                <p>At Pincode Partner, we understand that your personal information is important. This Privacy Policy explains, in simple language, what information we collect, why we collect it, how we use it and when it may be shared.</p>
                <p>This Privacy Policy applies to the website and services operated by Pincode Partner ("we", "us" or "our").</p>
            </section>

            <section id="section-1">
                <h2>1. Who We Are</h2>
                <p>Pincode Partner is India&apos;s verified logistics network, enabling shippers to discover and connect with transporters, FTL/PTL fleet operators, warehouses and courier partners, and enabling those logistics businesses to create and manage their digital listings.</p>
                <p>Our registered office is:</p>
                <p>Floor No. 7, Site-IV, Behind Venice Mall, Surajpur, Greater Noida, Gautam Buddha Nagar, Uttar Pradesh – 203130, India.</p>
                <p>For privacy-related questions or requests, please contact us at <ObfuscatedEmail user="contact" domain="pincodepartner.com" />.</p>
            </section>

            <section id="section-2">
                <h2>2. What Information Do We Collect?</h2>
                <p>The information we collect depends on how you use Pincode Partner.</p>
                
                <h3>If you are a visitor or user</h3>
                <p>If you create an account, contact us, submit a review or use another feature that requires information from you, we may collect:</p>
                <ul>
                    <li>your name;</li>
                    <li>mobile number;</li>
                    <li>email address;</li>
                    <li>account information;</li>
                    <li>information contained in your messages or enquiries; and</li>
                    <li>information contained in reviews, ratings or other content you submit.</li>
                </ul>
                <p>We may also automatically collect basic technical information such as:</p>
                <ul>
                    <li>IP address;</li>
                    <li>browser information;</li>
                    <li>device information;</li>
                    <li>usage information; and</li>
                    <li>location information where the relevant feature is used.</li>
                </ul>

                <h3>If you register a business</h3>
                <p>We may collect information such as:</p>
                <ul>
                    <li>business name;</li>
                    <li>business category;</li>
                    <li>business address;</li>
                    <li>mobile number;</li>
                    <li>email address;</li>
                    <li>business timings;</li>
                    <li>business location;</li>
                    <li>logo;</li>
                    <li>photographs;</li>
                    <li>GST details;</li>
                    <li>identity details of the business owner or authorized person; and</li>
                    <li>information and documents required for business verification.</li>
                </ul>
            </section>

            <section id="section-3">
                <h2>3. Identity and Verification Information</h2>
                <p>Business registration on Pincode Partner requires identity/business verification.</p>
                <p>For this purpose, we may collect and process:</p>
                <ul>
                    <li>GST information;</li>
                    <li>Aadhaar/Digi Locker verification information;</li>
                    <li>identity documents;</li>
                    <li>identity information of the business owner or authorized representative; and</li>
                    <li>photograph, video or biometric verification information generated during face verification.</li>
                </ul>
                <p>This information is used for identity verification, business verification, fraud prevention and platform security.</p>
                <p>We do not sell this information.</p>
                <p>Because identity and verification information is particularly important, access to such information is limited to the systems, personnel and service providers involved in the relevant verification and security processes.</p>
            </section>

            <section id="section-4">
                <h2>4. Location Information</h2>
                <p>If you use features that require location, such as nearby-business or map features, we may collect your precise location information.</p>
                <p>We use location information to:</p>
                <ul>
                    <li>show businesses near you;</li>
                    <li>improve local search results;</li>
                    <li>provide map-related features; and</li>
                    <li>improve the usefulness of the platform.</li>
                </ul>
                <p>You may be able to control location access through your browser or device settings.</p>
            </section>

            <section id="section-5">
                <h2>5. Payment Information</h2>
                <p>If you purchase a paid service or make a payment through Pincode Partner, payment information may be processed by our payment service provider.</p>
                <p>We do not intend to store complete card or bank credentials ourselves where those details are handled directly by the payment service provider.</p>
            </section>

            <section id="section-6">
                <h2>6. Cookies and Similar Technologies</h2>
                <p>We use cookies, local storage and similar technologies to operate and improve the website.</p>
                <p>These technologies may help us:</p>
                <ul>
                    <li>keep you signed in;</li>
                    <li>remember certain preferences;</li>
                    <li>maintain website functionality;</li>
                    <li>understand how the website is being used; and</li>
                    <li>improve our services.</li>
                </ul>
                <p>We also use Google Analytics and Google Tag Manager.</p>
                <p>Please see our Cookies Policy for more information.</p>
            </section>

            <section id="section-7">
                <h2>7. Why Do We Use Your Information?</h2>
                <p>We may use your information to:</p>
                <ul>
                    <li>create and manage your account;</li>
                    <li>create and manage business listings;</li>
                    <li>verify businesses and their authorised representatives;</li>
                    <li>process payments;</li>
                    <li>provide map and location-based services;</li>
                    <li>display business information to users;</li>
                    <li>process reviews and ratings;</li>
                    <li>communicate with you regarding your account;</li>
                    <li>send OTPs and account-verification communications;</li>
                    <li>detect fraud, fake listings and misuse;</li>
                    <li>maintain the security of the platform;</li>
                    <li>comply with applicable legal requirements; and</li>
                    <li>improve our website and services.</li>
                </ul>
            </section>

            <section id="section-8">
                <h2>8. SMS and Email Communications</h2>
                <p>We may use your mobile number and email address to send communications necessary to operate your account, including:</p>
                <ul>
                    <li>OTPs;</li>
                    <li>account verification messages;</li>
                    <li>verification updates;</li>
                    <li>security-related communications; and</li>
                    <li>other service-related messages.</li>
                </ul>
                <p>If we introduce promotional or marketing communications, we will provide appropriate choices and opt-out mechanisms where required by applicable law.</p>
            </section>

            <section id="section-9">
                <h2>9. Who Do We Share Your Information With?</h2>
                <p>We do not sell or rent your personal information.</p>
                <p>We may share information where reasonably necessary with selected service providers that help us operate Pincode Partner, such as providers involved in:</p>
                <ul>
                    <li>website and database hosting;</li>
                    <li>payment processing;</li>
                    <li>analytics;</li>
                    <li>maps and location services;</li>
                    <li>identity/business verification;</li>
                    <li>communication services;</li>
                    <li>security and fraud prevention; and</li>
                    <li>other technical services required to operate the platform.</li>
                </ul>
                <p>These providers receive information only to the extent reasonably necessary for the services they provide to Pincode Partner.</p>
                <p>We may also disclose information where required by law, a lawful government request, court order, regulatory requirement or for the protection of Pincode Partner, its users or others.</p>
            </section>

            <section id="section-10">
                <h2>10. Publicly Available Business Information</h2>
                <p>Some information submitted as part of a business listing is intended to be publicly visible on Pincode Partner.</p>
                <p>This may include information such as:</p>
                <ul>
                    <li>business name;</li>
                    <li>business category;</li>
                    <li>business address;</li>
                    <li>business contact information;</li>
                    <li>business timings;</li>
                    <li>business photographs;</li>
                    <li>business location; and</li>
                    <li>reviews or ratings submitted by users.</li>
                </ul>
                <p>Businesses should therefore avoid submitting information that they do not want displayed publicly.</p>
            </section>

            <section id="section-11">
                <h2>11. How Long Do We Keep Your Information?</h2>
                <p>We retain account, business listing, verification and payment-related information for as long as reasonably necessary to provide our services and for other legitimate or legally required purposes.</p>
                <p>Verification documents and identity-verification information may be retained for as long as reasonably necessary for identity verification, security, fraud prevention, dispute handling and legal requirements.</p>
                <p>When information is no longer required for these purposes, we may delete it or securely dispose of it in accordance with applicable requirements.</p>
            </section>

            <section id="section-12">
                <h2>12. Your Privacy Choices and Rights</h2>
                <p>Depending on applicable law, you may have rights regarding your personal information, including the ability to:</p>
                <ul>
                    <li>request access to your personal information;</li>
                    <li>request correction of inaccurate information;</li>
                    <li>request deletion of information where applicable;</li>
                    <li>withdraw consent where processing is based on consent;</li>
                    <li>raise a grievance regarding the processing of your personal information; and</li>
                    <li>exercise other rights available under applicable data-protection law.</li>
                </ul>
                <p>To make a privacy-related request, please contact us at <ObfuscatedEmail user="contact" domain="pincodepartner.com" />.</p>
                <p>We may need to verify your identity before processing certain requests.</p>
            </section>

            <section id="section-13">
                <h2>13. Children's Privacy</h2>
                <p>Pincode Partner is intended for persons aged 18 years and above.</p>
                <p>We do not knowingly permit persons below 18 years of age to create accounts, register businesses or submit reviews through the platform.</p>
            </section>

            <section id="section-14">
                <h2>14. Data Security</h2>
                <p>We take reasonable technical and organisational measures to protect personal information against unauthorised access, misuse, loss, alteration or disclosure.</p>
                <p>However, no internet-based service can guarantee complete security. Users should also take reasonable steps to protect their account credentials and devices.</p>
            </section>

            <section id="section-15">
                <h2>15. Changes to This Privacy Policy</h2>
                <p>We may update this Privacy Policy when our services, technology or applicable laws change.</p>
                <p>The updated version will be published on this page together with a revised "Last Updated" date.</p>
            </section>

            <section id="section-16">
                <h2>16. Franchise Enquiries and Partners</h2>
                <p>If you submit a franchise enquiry, application or questionnaire on our franchise website, we collect the details you provide: your name, phone number, email address, city, state, the pincode you want as your territory, pincodes where you already have presence, your vision and your answers to the questions asked.</p>
                <p>We use this information to review your enquiry, contact you, decide and allocate territory, send you a confirmation email, and manage the franchise relationship if you become a partner.</p>
                <p>This information is stored in Pincode Partner&apos;s systems and is accessible only to authorised Pincode Partner team members and service providers who help us operate these services. We do not sell it.</p>
                <p>You can ask us to correct or delete your franchise enquiry details by contacting us at the address below.</p>
            </section>

            <section id="section-17">
                <h2>17. Contact Us</h2>
                <p>For privacy-related questions, requests or complaints:</p>
                <p>Pincode Partner<br />Floor No. 7, Site-IV, Behind Venice Mall, Surajpur, Greater Noida, Gautam Buddha Nagar, Uttar Pradesh – 203130, India.</p>
                <p>Privacy Contact: <ObfuscatedEmail user="contact" domain="pincodepartner.com" /></p>
            </section>
        </LegalPageLayout>
    );
}
