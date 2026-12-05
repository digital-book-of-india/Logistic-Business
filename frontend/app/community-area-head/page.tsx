import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AreaHeadProposal from "@/components/AreaHeadProposal";


export const metadata = {
    title: "Community Area Head Program",
    description: "Join the Pincode Partner Leadership Layer. Become an Area Head for your district, onboarding and verifying transporters, courier partners, fleet operators, and warehouses in your region.",
    alternates: { canonical: "https://pincodepartner.com/community-area-head" },
};

export default function CommunityAreaHeadPage() {
    return (
        <div className="min-h-screen bg-white">
          
            <Navbar />
            
            <main className="relative z-10">
                <AreaHeadProposal />
            </main>

            <Footer />
        </div>
    );
}
