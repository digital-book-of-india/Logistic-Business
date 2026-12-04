import { NextResponse } from 'next/server';
import { mapplsGet, hasMapplsKey, eLocToLngLat } from '@/lib/mappls-server';

// Mappls needs a key that isn't always configured for every environment. A caller that only
// asked for coordinates (coords=1) doesn't need an eLoc, so when Mappls can't answer, fall back
// to Mapbox geocoding (its token is already required elsewhere in the app) instead of failing
// the whole lookup - e.g. a visitor typing a city into the search bar still gets real results.
async function geocodeWithMapbox(address: string) {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) return NextResponse.json({ found: false });
    try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${token}&country=in&limit=1`;
        const data = await (await fetch(url)).json();
        const f = data?.features?.[0];
        if (!f || !Array.isArray(f.center)) return NextResponse.json({ found: false });
        const [lng, lat] = f.center;
        const ctx = (type: string) => (f.context || []).find((c: any) => String(c.id || '').startsWith(type))?.text || '';
        return NextResponse.json({
            found: true,
            eLoc: '',
            lat,
            lng,
            level: f.place_type?.[0] || '',
            confidence: typeof f.relevance === 'number' ? f.relevance : 0,
            city: ctx('place') || ctx('locality'),
            state: ctx('region'),
            locality: ctx('neighborhood') || ctx('locality'),
            pincode: ctx('postcode'),
            formatted: f.place_name || '',
        });
    } catch {
        return NextResponse.json({ found: false });
    }
}

// Address text -> eLoc + cleaned address parts. `level` / `confidence` say how precise the match is.
// Add &coords=1 to also get lat/lng (one extra routing call).
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const address = (searchParams.get('address') || '').trim();
    const wantsCoords = searchParams.get('coords') === '1';
    if (!address) return NextResponse.json({ found: false });
    if (!hasMapplsKey()) return wantsCoords ? geocodeWithMapbox(address) : NextResponse.json({ error: 'Missing Mappls Key' }, { status: 500 });

    const data = await mapplsGet('https://search.mappls.com/search/address/geocode', { address });
    const r = data?.copResults;
    if (!r?.eLoc) return wantsCoords ? geocodeWithMapbox(address) : NextResponse.json({ found: false });

    const point = wantsCoords ? await eLocToLngLat(r.eLoc) : null;

    return NextResponse.json({
        found: true,
        eLoc: r.eLoc,
        lat: point?.lat ?? null,
        lng: point?.lng ?? null,
        level: r.geocodeLevel || '',
        confidence: typeof r.confidenceScore === 'number' ? r.confidenceScore : 0,
        city: r.city || '',
        state: r.state || '',
        locality: r.locality || r.subLocality || '',
        pincode: r.pincode || '',
        formatted: r.formattedAddress || '',
    });
}
