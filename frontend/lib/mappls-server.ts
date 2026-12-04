// Server-side helper for the Mappls REST APIs. The static key stays on the server and is
// never sent to the browser. It is domain-restricted in the Mappls console, so every call
// presents the registered domain.
const MAPPLS_KEY = process.env.MAPPLS_REST_KEY || '';
const MAPPLS_REFERER = process.env.MAPPLS_REFERER || 'https://digitalbookofindia.com/';

export const hasMapplsKey = () => !!MAPPLS_KEY;

export async function mapplsGet(
    base: string,
    params: Record<string, string | number | undefined> = {}
): Promise<any | null> {
    if (!MAPPLS_KEY) return null;
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v));
    qs.set('access_token', MAPPLS_KEY);
    try {
        const res = await fetch(`${base}?${qs.toString()}`, {
            cache: 'no-store',
            headers: { Referer: MAPPLS_REFERER, Origin: MAPPLS_REFERER.replace(/\/$/, '') },
        });
        return await res.json();
    } catch {
        return null;
    }
}

// Mappls place id (eLoc) -> [lng, lat]. The routing API resolves an eLoc to a point on the
// nearest road, which is plenty accurate for centring a search or a map.
export async function eLocToLngLat(eLoc: string): Promise<{ lat: number; lng: number } | null> {
    if (!/^[A-Za-z0-9]{6}$/.test(eLoc)) return null;
    const data = await mapplsGet(`https://route.mappls.com/route/direction/route_adv/driving/${eLoc};${eLoc}`, {
        overview: 'false',
        steps: 'false',
    });
    const loc = data?.waypoints?.[0]?.location;
    return Array.isArray(loc) && loc.length === 2 ? { lng: loc[0], lat: loc[1] } : null;
}
