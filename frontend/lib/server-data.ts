const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

// Fetches public data while rendering on the server, so crawlers receive real
// content instead of a loading spinner. Returns null on any failure; the client
// component then fetches in the browser as before.
export async function fetchPublicData<T = any>(path: string): Promise<T | null> {
    try {
        const res = await fetch(`${API_URL}${path}`, {
            next: { revalidate: 300 },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.success && json?.data ? (json.data as T) : null;
    } catch {
        return null;
    }
}
