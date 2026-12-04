// Shipment tracking API. To connect a real provider, serve GET {API}/tracking/:awb
// from the backend (or change TRACKING_URL) and return the shape below.
//
// { "success": true,
//   "data": { "awb": "...", "status": "In Transit",
//             "steps": [{ "label": "Picked Up", "place": "...", "time": "...", "done": true, "current": false }] } }

const API = (process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com/api").replace(/\/$/, "");
const TRACKING_URL = `${API}/tracking`;

export interface TrackingStep {
    label: string;
    place?: string;
    time?: string;
    done: boolean;
    current?: boolean;
}

export interface Shipment {
    awb: string;
    status: string;
    steps: TrackingStep[];
}

export async function trackShipment(awb: string): Promise<Shipment> {
    let res: Response;
    try {
        res = await fetch(`${TRACKING_URL}/${encodeURIComponent(awb)}`, {
            signal: AbortSignal.timeout(15000),
        });
    } catch {
        throw new Error("Tracking service is not reachable right now. Please try again.");
    }

    const body = await res.json().catch(() => null);

    // A 404 without a JSON body means the endpoint itself does not exist yet
    if (res.status === 404) {
        throw new Error(
            body ? "No shipment found for this AWB number." : "Online tracking is not available yet. Please check back soon.",
        );
    }
    if (!res.ok || !body?.success || !Array.isArray(body.data?.steps)) {
        throw new Error("Could not fetch tracking details. Please try again.");
    }
    return body.data as Shipment;
}
