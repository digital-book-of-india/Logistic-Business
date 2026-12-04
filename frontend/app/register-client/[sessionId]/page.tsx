import type { Metadata } from "next";
import RegisterClientFormClient from "./RegisterClientFormClient";

import { SITE_URL } from "@/lib/schema";

type Params = Promise<{ sessionId: string }>;

export const metadata: Metadata = {
    title: "Client Verification",
    description: "Securely upload documents to complete business verification on Digital Book of India.",
    alternates: { canonical: `${SITE_URL}/register-client` },
    robots: { index: false, follow: false },
};

export default function RegisterClientPage({ params }: { params: Params }) {
    return <RegisterClientFormClient params={params} />;
}
