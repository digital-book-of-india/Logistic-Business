"use client";
import LegalPageLayout from "@/components/LegalPageLayout";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { Scale, UserCheck, BadgeCheck, Landmark } from "lucide-react";

const HIGHLIGHTS = [
    { icon: UserCheck, text: "You must be 18+ to create an account or list a business." },
    { icon: BadgeCheck, text: "Listings must be accurate, honest and verified." },
    { icon: Landmark, text: "Governed by Indian law, Gautam Buddha Nagar courts." },
];

export default function TermsClient() {
    return (
        <LegalPageLayout
            eyebrow="Legal · Platform Rules"
            titleLead="Terms of"
            titleAccent="Service"
            icon={Scale}
            lastUpdated="April 2026"
            highlights={HIGHLIGHTS}
        >

            <section>
                <p>Welcome to Pincode Partner (&quot;Pincode Partner&quot;, &quot;we&quot;, &quot;us&quot; or &quot;our&quot;).</p>
                <p>These Terms of Service explain the basic rules for using the Pincode Partner website and services. By accessing or using our website, creating an account, submitting a business listing, posting a review, or using any other feature of the platform, you agree to these Terms.</p>
                <p>If you do not agree with these Terms, please do not use the website.</p>
            </section>

            <section id="section-1">
                <h2>1. About Pincode Partner</h2>
                <p>Pincode Partner is India&apos;s verified logistics and freight network, connecting shippers with transporters, FTL/PTL fleet operators, warehouses and courier partners, and helping those logistics businesses create and manage their presence online.</p>
                <p>Transporters, fleet operators, warehouses and courier partners may provide information such as their business name, category, address, contact details, timings, photographs, location and verification information for creating and managing their listings.</p>
            </section>

            <section id="section-2">
                <h2>2. Eligibility</h2>
                <p>You must be 18 years of age or older to create an account, register a business, submit a review or use features that require you to provide personal information.</p>
                <p>By using Pincode Partner, you confirm that the information you provide is accurate and that you are legally entitled to provide it.</p>
            </section>

            <section id="section-3">
                <h2>3. Your Account</h2>
                <p>If you create an account with Pincode Partner, you are responsible for keeping your login information secure and for all activity carried out through your account.</p>
                <p>Please provide accurate and up-to-date information. If your information changes, you should update it where the platform allows you to do so.</p>
                <p>If we reasonably believe that an account is being misused, contains false information, or is being used for an unlawful or harmful purpose, we may restrict or suspend the account.</p>
            </section>

            <section id="section-4">
                <h2>4. Business Listings</h2>
                <p>Businesses are responsible for the information they provide for their listings.</p>
                <p>You must not knowingly provide false, misleading, fraudulent or outdated information.</p>
                <p>Pincode Partner may review, verify, update, restrict or remove a listing where we have reasonable grounds to believe that the information is inaccurate, misleading, fraudulent, unlawful or otherwise violates these Terms.</p>
                <p>A business listing does not mean that Pincode Partner guarantees or endorses every statement, claim, product, service, qualification, price or representation made by that business.</p>
            </section>

            <section id="section-5">
                <h2>5. Business Verification</h2>
                <p>To maintain the reliability of the platform, Pincode Partner may require businesses to complete identity and business verification.</p>
                <p>As part of registration and verification, businesses may be required to provide information including GST details, Aadhaar/DigiLocker verification information and identity details of the business owner or authorised person.</p>
                <p>Where face or biometric verification is used, the information may be processed and retained for identity verification and platform security in accordance with our Privacy Policy.</p>
            </section>

            <section id="section-6">
                <h2>6. Reviews and User Content</h2>
                <p>Users may be permitted to submit reviews, ratings, photographs or other content.</p>
                <p>You are responsible for the content you submit.</p>
                <p>You must not post content that is:</p>
                <ul>
                    <li>false or deliberately misleading;</li>
                    <li>defamatory or abusive;</li>
                    <li>threatening or unlawful;</li>
                    <li>discriminatory or hateful;</li>
                    <li>obscene or inappropriate;</li>
                    <li>intended to impersonate another person;</li>
                    <li>intended to damage a business through fake reviews or manipulation; or</li>
                    <li>infringing another person&apos;s intellectual property or privacy rights.</li>
                </ul>
                <p>Pincode Partner may remove or restrict content that violates these Terms or applicable law.</p>
            </section>

            <section id="section-7">
                <h2>7. Payments</h2>
                <p>Certain services, plans or features may require payment.</p>
                <p>Where a payment is made through the website, the transaction may be processed through a third-party payment service provider. Payment information may therefore be handled by that provider in accordance with its own terms and privacy practices.</p>
                <p>The price and applicable terms for a paid service will be displayed before the transaction is completed.</p>
            </section>

            <section id="section-8">
                <h2>8. Prohibited Use</h2>
                <p>You must not use Pincode Partner to:</p>
                <ul>
                    <li>commit or promote any unlawful activity;</li>
                    <li>create fake accounts or fake business listings;</li>
                    <li>submit fraudulent reviews or ratings;</li>
                    <li>attempt to gain unauthorized access to the website or another user&apos;s account;</li>
                    <li>interfere with the security or operation of the platform;</li>
                    <li>upload viruses, malicious code or harmful material;</li>
                    <li>collect information about other users without proper authority; or</li>
                    <li>use the platform in a way that may harm Pincode Partner, its users or third parties.</li>
                </ul>
            </section>

            <section id="section-9">
                <h2>9. Website Content</h2>
                <p>We make reasonable efforts to keep information on the platform useful and accurate. However, much of the business information available on Pincode Partner is provided by businesses or users.</p>
                <p>Pincode Partner therefore does not guarantee that every listing, review, photograph, description, business detail or other user-provided information is always complete, accurate or current.</p>
                <p>Users should independently verify important information before relying upon it.</p>
            </section>

            <section id="section-10">
                <h2>10. Intellectual Property</h2>
                <p>The Pincode Partner name, logo, website design, software, graphics, text and other original material created by Pincode Partner are owned by or licensed to Pincode Partner and are protected by applicable law.</p>
                <p>You may use the website for its intended purpose, but you may not copy, reproduce, modify, distribute or commercially exploit Pincode Partner&apos;s proprietary content without prior written permission.</p>
            </section>

            <section id="section-11">
                <h2>11. Third-Party Services and Links</h2>
                <p>Pincode Partner may use or connect with third-party services to provide features such as payments, maps, verification, analytics and other functionality.</p>
                <p>Those services may have their own terms and privacy policies. Pincode Partner is not responsible for the independent policies or practices of third-party service providers.</p>
            </section>

            <section id="section-12">
                <h2>12. Suspension or Termination</h2>
                <p>We may suspend, restrict or terminate access to an account or listing if we reasonably believe that the user has violated these Terms, provided false information, engaged in fraudulent activity, or used the platform unlawfully.</p>
                <p>Where appropriate, we may also take action to protect other users and the integrity of the platform.</p>
            </section>

            <section id="section-13">
                <h2>13. Availability of the Website</h2>
                <p>We try to keep Pincode Partner available and functioning properly. However, the website may occasionally be unavailable because of maintenance, technical problems, security issues, updates or circumstances beyond our reasonable control.</p>
            </section>

            <section id="section-14">
                <h2>14. Limitation of Responsibility</h2>
                <p>To the extent permitted by applicable law, Pincode Partner will not be responsible for losses arising solely from a user&apos;s reliance on information supplied by another user or business through the platform.</p>
                <p>Nothing in these Terms is intended to exclude or limit any liability that cannot legally be excluded or limited under applicable law.</p>
            </section>

            <section id="section-15">
                <h2>15. Changes to These Terms</h2>
                <p>We may update these Terms from time to time as the platform develops or applicable laws change.</p>
                <p>The updated version will be published on this page with the revised &quot;Last Updated&quot; date.</p>
            </section>

            <section id="section-16">
                <h2>16. Governing Law and Jurisdiction</h2>
                <p>These Terms shall be governed by the laws applicable in India.</p>
                <p>Subject to applicable law, disputes relating to these Terms or the use of Pincode Partner shall be subject to the jurisdiction of the competent courts at Gautam Buddha Nagar, Uttar Pradesh.</p>
            </section>

            <section id="section-17">
                <h2>17. Franchise Program</h2>
                <p>Pincode Partner offers franchise opportunities to partners who want to represent Pincode Partner in their area, including the Business Onboarding franchise, the Security Franchise and customised franchise deals.</p>
                <p>Submitting a franchise enquiry or application form is only an expression of interest. It does not create a franchise, partnership or any other agreement with Pincode Partner.</p>
                <p>A franchise is granted only after our team has contacted you, Pincode Partner has confirmed your application, the applicable fees have been paid and the terms have been agreed with you in writing.</p>
                <p>Territories are allocated pincode-wise, subject to Pincode Partner&apos;s confirmation and availability. Pincode Partner may decline an application or a requested pincode.</p>
                <p>Pincode Partner does not guarantee any income, profit or business result to franchise partners. Partners must represent Pincode Partner accurately and must not make false or misleading claims about Pincode Partner, its products or earnings.</p>
                <p>Pincode Partner may suspend or terminate a franchise partner who violates these Terms or the franchise agreement. The specific fees, products and terms of each franchise are set out in the written franchise agreement, which prevails over this summary.</p>
            </section>

            <section id="section-18">
                <h2>18. Contact Us</h2>
                <p>Pincode Partner</p>
                <p>Registered Office: Floor No. 7, Site-IV, Behind Venice Mall, Surajpur, Greater Noida, Gautam Buddha Nagar, Uttar Pradesh – 203130, India.</p>
                <p>Email: <ObfuscatedEmail user="Contact" domain="pincodepartner.com" /></p>
            </section>
        </LegalPageLayout>
    );
}
