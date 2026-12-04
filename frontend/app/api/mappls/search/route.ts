import { NextResponse } from 'next/server';
import { mapplsGet, hasMapplsKey, eLocToLngLat } from '@/lib/mappls-server';

// Place search / suggestions. Each hit carries an eLoc (Mappls place id), which the routing
// and distance APIs accept in place of coordinates.
//   ?q=text&lat=&lng=   (lat/lng optional: ranks results near that point)
//   &mode=text|suggest  (suggest = autosuggest while typing, text = full text search)
//   &limit=N            (max results, default 8, up to 10)
//   &coords=1           (also resolve lat/lng for each hit - one extra routing call each, so keep limit small)
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    if (!q) return NextResponse.json({ results: [] });
    if (!hasMapplsKey()) return NextResponse.json({ error: 'Missing Mappls Key' }, { status: 500 });

    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const location = lat && lng && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) ? `${lat},${lng}` : undefined;
    const path = searchParams.get('mode') === 'suggest' ? 'autosuggest' : 'textsearch';
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '8', 10) || 8, 1), 10);
    const wantsCoords = searchParams.get('coords') === '1';

    const data = await mapplsGet(`https://search.mappls.com/search/places/${path}/json`, { query: q, location });
    const hits = (data?.suggestedLocations || []).slice(0, limit);
    const results = await Promise.all(
        hits.map(async (s: any) => {
            const eLoc = s.eLoc || '';
            const point = wantsCoords && eLoc ? await eLocToLngLat(eLoc) : null;
            return {
                name: s.placeName || '',
                alternateName: s.alternateName || '',
                address: s.placeAddress || '',
                type: s.type || '',
                eLoc,
                distance: typeof s.distance === 'number' ? s.distance : null,
                lat: point?.lat ?? null,
                lng: point?.lng ?? null,
            };
        })
    );
    return NextResponse.json({ results });
}
