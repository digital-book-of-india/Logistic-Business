import { NextResponse } from 'next/server';
import { mapplsGet, hasMapplsKey } from '@/lib/mappls-server';

// GPS point -> readable place (city, state, area, street, formatted address)
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get('lat'));
    const lng = Number(searchParams.get('lng'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return NextResponse.json({ error: 'Missing lat/lng' }, { status: 400 });
    }
    if (!hasMapplsKey()) return NextResponse.json({ error: 'Missing Mappls Key' }, { status: 500 });

    const data = await mapplsGet('https://search.mappls.com/search/address/rev-geocode', { lat, lng });
    const r = data?.results?.[0];
    if (!r) return NextResponse.json({ found: false });

    return NextResponse.json({
        found: true,
        city: r.city || r.district || '',
        state: r.state || '',
        locality: r.locality || r.subLocality || '',
        subLocality: r.subLocality || '',
        poi: r.poi || '',
        street: r.street || '',
        district: r.district || '',
        pincode: r.pincode || '',
        formatted: r.formatted_address || '',
    });
}
