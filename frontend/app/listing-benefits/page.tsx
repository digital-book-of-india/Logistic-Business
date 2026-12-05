import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BusinessListingSection from "@/components/BusinessListingSection";

export const metadata = {
    title: "Easy Logistics Business Listing",
    description: "Effortlessly list your transporter, courier, warehouse or fleet business on Pincode Partner, India's verified logistics network, and boost your visibility to shippers.",
    alternates: { canonical: "https://pincodepartner.com/listing-benefits" },
};

export default function ListingBenefitsPage() {
    return (
        <div className="min-h-screen bg-[#f3f7fb] text-slate-800 flex flex-col relative select-none">
            <Navbar />
            
            <main className="relative z-10 flex-1 pt-20">
                <BusinessListingSection />
            </main>

            <Footer />
        </div>
    );
}
