import { NextResponse } from 'next/server';
import { mapplsGet, hasMapplsKey } from '@/lib/mappls-server';

type Point = { lat?: number; lng?: number; eLoc?: string };

const asWaypoint = (p: Point) => {
    if (p?.eLoc && /^[A-Za-z0-9]{6}$/.test(p.eLoc)) return p.eLoc;
    if (Number.isFinite(p?.lat) && Number.isFinite(p?.lng)) return `${p.lng},${p.lat}`;
    return null;
};

// Driving distance (m) + traffic-aware time (s) from one origin to up to 24 destinations.
// body: { origin: {lat,lng}, destinations: [{lat,lng} | {eLoc}] }
export async function POST(request: Request) {
    if (!hasMapplsKey()) return NextResponse.json({ error: 'Missing Mappls Key' }, { status: 500 });
    let body: { origin?: Point; destinations?: Point[] };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Bad body' }, { status: 400 });
    }
    const origin = body.origin ? asWaypoint(body.origin) : null;
    const dests = (body.destinations || []).slice(0, 24).map(asWaypoint);
    if (!origin || dests.length === 0 || dests.some((d) => !d)) {
        return NextResponse.json({ error: 'Invalid origin or destinations' }, { status: 400 });
    }

    const data = await mapplsGet(
        `https://route.mappls.com/route/dm/distance_matrix_eta/driving/${[origin, ...dests].join(';')}`,
        { rtype: 0 }
    );
    const distances = data?.results?.distances?.[0];
    const durations = data?.results?.durations?.[0];
    if (data?.results?.code !== 'Ok' || !distances || !durations) {
        return NextResponse.json({ ok: false, distances: [], durations: [] });
    }
    // drop the origin->origin entry so index i lines up with destinations[i]
    return NextResponse.json({ ok: true, distances: distances.slice(1), durations: durations.slice(1) });
}
