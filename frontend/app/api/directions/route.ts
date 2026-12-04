import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin');
    const destination = searchParams.get('destination');

    if (!origin || !destination) {
        return NextResponse.json({ error: 'Missing origin or destination' }, { status: 400 });
    }

    // Mappls has live traffic for Indian roads (Mapbox has none on most side roads)
    const MAPPLS_KEY = process.env.MAPPLS_REST_KEY || '';
    // the static key is domain-restricted; server calls must present the registered domain
    const MAPPLS_REFERER = process.env.MAPPLS_REFERER || 'https://digitalbookofindia.com/';
    if (!MAPPLS_KEY) {
        return NextResponse.json({ error: 'Missing Mappls Key' }, { status: 500 });
    }

    const [oLat, oLng] = origin.split(',');
    const [dLat, dLng] = destination.split(',');
    // optional stops on the way: via=lat,lng;lat,lng (visited in order, before the destination)
    const via = (searchParams.get('via') || '')
        .split(';')
        .map((v) => v.trim().split(','))
        .filter((v) => v.length === 2 && Number.isFinite(Number(v[0])) && Number.isFinite(Number(v[1])))
        .slice(0, 5)
        .map(([lat, lng]) => `${lng},${lat}`);
    const coords = [`${oLng},${oLat}`, ...via, `${dLng},${dLat}`].join(';');

    // Mappls steps carry no instruction text, so build one from the manoeuvre
    const describeStep = (step: any) => {
        const m = step?.maneuver || {};
        const road = step?.name ? ` onto ${step.name}` : '';
        if (m.type === 'depart') return step?.name ? `Head out on ${step.name}` : 'Head out';
        if (m.type === 'arrive') return 'You have arrived at your destination';
        if (m.type === 'roundabout' || m.type === 'rotary') return `Enter the roundabout and exit${road}`;
        const dir = m.modifier ? (m.modifier === 'straight' ? 'Continue straight' : `Turn ${m.modifier}`) : 'Continue';
        return `${dir}${road}`;
    };

    const fromMappls = async () => {
        if (!MAPPLS_KEY) return null;
        try {
            const res = await fetch(
                `https://route.mappls.com/route/direction/route_eta/driving/${coords}?geometries=geojson&overview=full&steps=true&annotations=congestion,duration,distance&access_token=${MAPPLS_KEY}`,
                { cache: 'no-store', headers: { Referer: MAPPLS_REFERER, Origin: MAPPLS_REFERER.replace(/\/$/, '') } }
            );
            const d = await res.json();
            if (d?.code !== 'Ok' || !d.routes?.length) return null;
            return d.routes[0];
        } catch {
            return null;
        }
    };

    try {
        const mbRoute = await fromMappls();
        if (!mbRoute) {
            return NextResponse.json({ routes: [] });
        }

        // Format speed intervals to Google format
        const speedReadingIntervals: any[] = [];
        // one congestion list per leg; legs are joined end to end along the merged geometry
        const allCongestion: string[] = (mbRoute.legs || []).flatMap(
            (leg: any) => leg?.annotation?.congestion || []
        );
        if (allCongestion.length) {
            const congestion = allCongestion;
            let currentStart = 0;
            let currentSpeed = '';
            const getSpeed = (c: string) => {
                if (c === 'severe' || c === 'heavy') return 'TRAFFIC_JAM';
                if (c === 'moderate') return 'SLOW';
                return 'NORMAL';
            };

            for (let i = 0; i < congestion.length; i++) {
                const sp = getSpeed(congestion[i]);
                if (i === 0) { currentSpeed = sp; }
                else if (sp !== currentSpeed) {
                    speedReadingIntervals.push({ startPolylinePointIndex: currentStart, endPolylinePointIndex: i, speed: currentSpeed });
                    currentStart = i;
                    currentSpeed = sp;
                }
            }
            if (congestion.length > 0) {
                speedReadingIntervals.push({ startPolylinePointIndex: currentStart, endPolylinePointIndex: congestion.length, speed: currentSpeed });
            }
        }

        // Map steps
        const steps = (mbRoute.legs || [])
            .flatMap((leg: any) => leg?.steps || [])
            .map((step: any) => ({
                startLocation: { latLng: { latitude: step.maneuver.location[1], longitude: step.maneuver.location[0] } },
                navigationInstruction: { instructions: step.maneuver.instruction || describeStep(step) }
            }));

        // Format to what NearbyMap.tsx expects from Google Routes API
        const fastest = {
            duration: `${Math.round(mbRoute.duration)}s`,
            distanceMeters: mbRoute.distance,
            polyline: {
                geoJsonLinestring: {
                    coordinates: mbRoute.geometry.coordinates
                }
            },
            travelAdvisory: {
                speedReadingIntervals
            },
            legs: [{ steps }]
        };

        return NextResponse.json({ routes: [fastest] });
    } catch (error) {
        
        return NextResponse.json({ error: 'Failed to fetch directions' }, { status: 500 });
    }
}
