import type { Metadata } from "next";
import CertificateVerificationClient from "./CertificateVerificationClient";

import { SITE_URL } from "@/lib/schema";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { id } = await params;
    return {
        title: "Certificate Verification",
        description: "Verify the authenticity of a Pincode Partner logistics business certificate.",
        alternates: { canonical: `${SITE_URL}/verify/${id}` },
        robots: { index: false, follow: false },
    };
}

export default function CertificateVerificationPage() {
    return <CertificateVerificationClient />;
}
