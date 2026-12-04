import type { Metadata } from "next";
import WishlistClient from "./WishlistClient";

// Personal page (needs a login): kept out of search results.
export const metadata: Metadata = {
    title: "My Wishlist",
    robots: { index: false, follow: false },
};

export default function WishlistPage() {
    return <WishlistClient />;
}
