import Image from "next/image";

// Icons for the "Building India's Business OS" cards: the same 3D images as the home tiles, plus events, verified and AI search.

const Photo = ({ src }: { src: string }) => (
    <Image src={src} alt="" width={588} height={513} unoptimized className="h-full w-full object-contain mix-blend-multiply" />
);

export const ShopGraphic = () => <Photo src="/assets/tiles/store.webp" />;
export const MapGraphic = () => <Photo src="/assets/tiles/map.webp" />;
export const MarketGraphic = () => <Photo src="/assets/tiles/market.webp" />;

export const EventsGraphic = () => <Photo src="/assets/tiles/events.webp" />;

export const VerifiedGraphic = () => <Photo src="/assets/tiles/verified.webp" />;

export const AiSearchGraphic = () => <Photo src="/assets/tiles/aisearch.webp" />;


export const FranchiseGraphic = () => <Photo src="/assets/tiles/franchise.webp" />;
export const VoiceGraphic = () => <Photo src="/assets/tiles/voice.webp" />;
export const CommunityGraphic = () => <Photo src="/assets/tiles/community.webp" />;
