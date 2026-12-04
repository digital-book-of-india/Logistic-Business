// Browser-side wrappers over the /api/mappls/* routes (the Mappls key itself stays on the server).

export type PlaceInfo = {
    found: boolean;
    city: string;
    state: string;
    locality: string;
    subLocality: string;
    street: string;
    district: string;
    pincode: string;
    poi: string;
    formatted: string;
};

// GPS point -> readable place; null when the lookup fails
export async function reverseGeocode(lat: number, lng: number): Promise<PlaceInfo | null> {
    try {
        const res = await fetch(`/api/mappls/reverse?lat=${lat}&lng=${lng}`);
        const data = await res.json();
        return data?.found ? (data as PlaceInfo) : null;
    } catch {
        return null;
    }
}

// Place / address text -> coordinates; null when nothing matches well enough
export async function geocodeToCoords(
    address: string,
    minConfidence = 0
): Promise<{ lat: number; lng: number; city: string; state: string; formatted: string } | null> {
    try {
        const res = await fetch(`/api/mappls/geocode?address=${encodeURIComponent(address)}&coords=1`);
        const data = await res.json();
        if (!data?.found || data.lat == null || data.lng == null || data.confidence < minConfidence) return null;
        return { lat: data.lat, lng: data.lng, city: data.city, state: data.state, formatted: data.formatted };
    } catch {
        return null;
    }
}
