// Videos for the DBI CounterGuard and DBI WatchGuard pages.
//
// To show a video, fill ONE of these for the product (leave both empty to keep the "coming soon" placeholder):
//   youtubeId : the part after "v=" in a YouTube link, e.g. "dQw4w9WgXcQ"
//   mp4       : a video file placed in /public, e.g. "/videos/counterguard.mp4"
//   poster    : (optional) a cover image for the mp4, e.g. "/assets/security/cg-video-poster.webp"
export type SecurityVideo = { youtubeId?: string; mp4?: string; poster?: string };

export const SECURITY_VIDEOS: Record<"counterguard" | "watchguard", SecurityVideo> = {
    counterguard: { youtubeId: "", mp4: "/videos/counterguard.mp4", poster: "" },
    watchguard: { youtubeId: "", mp4: "/videos/watchguard.mp4", poster: "" },
};
