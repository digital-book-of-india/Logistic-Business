import type { Metadata } from "next";
import WalletClient from "./WalletClient";

export const metadata: Metadata = {
    title: "Wallet",
    description: "Manage your Digital Book of India wallet balance and transactions.",
    robots: { index: false, follow: false },
};

export default function WalletPage() {
    return <WalletClient />;
}
