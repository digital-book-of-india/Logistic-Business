// Map engine for the Nearby map. Tries the Mappls map first and falls back to Mapbox when Mappls can't load
// (e.g. its key is domain-restricted and the page is opened from an unregistered host such as localhost).
//
// Mappls' `mapplsgl` is a Mapbox GL fork, so the map object (sources, layers, flyTo, project...) and the
// Marker / Popup / LngLatBounds classes have the same shape as Mapbox's. `mapboxgl` below is a thin proxy
// that always points at whichever engine actually created the map.
import mapboxglReal from "mapbox-gl";
import { mappls } from "mappls-web-maps";

export type MapKind = "mappls" | "mapbox";

const MAPPLS_KEY = process.env.NEXT_PUBLIC_MAPPLS_MAP_KEY || "";
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
const MAPPLS_TIMEOUT_MS = 9000;

let activeGL: any = mapboxglReal;
let activeKind: MapKind = "mapbox";

export const getMapKind = (): MapKind => activeKind;

// Same names the Mapbox code already uses (`new mapboxgl.Marker(...)`), resolved lazily to the active engine.
export const mapboxgl: any = {
    get Marker() {
        return activeGL.Marker;
    },
    get Popup() {
        return activeGL.Popup;
    },
    get LngLatBounds() {
        return activeGL.LngLatBounds;
    },
};
// Type-only names so existing annotations like `mapboxgl.Map` / `mapboxgl.Marker[]` keep compiling.
// eslint-disable-next-line @typescript-eslint/no-namespace
export declare namespace mapboxgl {
    type Map = any;
    type Marker = any;
    type Popup = any;
    type LngLatBounds = any;
    type GeoJSONSource = any;
}

// Font stacks that exist on each engine's glyph server (Mappls has no "DIN Pro"; Mapbox Streets does).
export const fonts = () =>
    activeKind === "mappls"
        ? { bold: ["Open Sans Bold"], medium: ["Open Sans Regular"] }
        : { bold: ["DIN Pro Bold", "Arial Unicode MS Bold"], medium: ["DIN Pro Medium", "Arial Unicode MS Regular"] };

let sdkPromise: Promise<any> | null = null;
function loadMapplsSDK(): Promise<any> {
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Mappls SDK timed out")), MAPPLS_TIMEOUT_MS);
        try {
            const sdk = new mappls();
            sdk.initialize(MAPPLS_KEY, { map: true, version: "3.0" }, () => {
                clearTimeout(timer);
                resolve(sdk);
            });
        } catch (e) {
            clearTimeout(timer);
            reject(e);
        }
    });
    // a failed attempt must not be cached forever
    sdkPromise.catch(() => {
        sdkPromise = null;
    });
    return sdkPromise;
}

// A small read-only Mappls map with one pin (business / profile "location" cards). No Mapbox fallback here:
// the caller shows its own static image when this throws.
export async function createMapplsPreview(
    container: HTMLElement,
    point: { lat: number; lng: number; zoom?: number },
    isCancelled: () => boolean = () => false
): Promise<any> {
    if (!MAPPLS_KEY) throw new Error("No Mappls key");
    const sdk = await loadMapplsSDK();
    if (isCancelled()) throw new MapCancelled();
    if (!container.id) container.id = `dbi-map-preview-${Math.random().toString(36).slice(2, 8)}`;
    const map = sdk.Map({
        id: container.id,
        properties: { center: [point.lat, point.lng], zoom: point.zoom ?? 14, zoomControl: false, location: false },
    });
    if (!map || typeof map.on !== "function") throw new Error("Mappls Map() returned no map object");
    const gl = (window as any).mapplsgl;
    const addPin = () => {
        try {
            new gl.Marker({ color: "#2563eb" }).setLngLat([point.lng, point.lat]).addTo(map);
        } catch {}
        for (const h of ["scrollZoom", "boxZoom", "dragRotate", "dragPan", "keyboard", "doubleClickZoom", "touchZoomRotate"]) {
            try {
                map[h]?.disable();
            } catch {}
        }
    };
    if (map.loaded?.()) addPin();
    else map.once("load", addPin);
    return map;
}

export type MapStart = { lat: number; lng: number; zoom: number; pitch: number; bearing: number };

export class MapCancelled extends Error {}

// `isCancelled` lets the caller (a React effect that may already have been cleaned up) stop us before a map is
// created into a container that no longer belongs to it.
export async function createMap(container: HTMLElement, start: MapStart, isCancelled: () => boolean = () => false): Promise<any> {
    if (MAPPLS_KEY) {
        try {
            const sdk = await loadMapplsSDK();
            if (isCancelled()) throw new MapCancelled();
            if (!container.id) container.id = "dbi-nearby-map";
            // Mappls' Map() takes the start centre as [lat, lng]; everything after that uses [lng, lat].
            // Only the options the probe page proved the SDK accepts; pitch/bearing are applied afterwards.
            const map = sdk.Map({
                id: container.id,
                properties: {
                    center: [start.lat, start.lng],
                    zoom: start.zoom,
                    zoomControl: false,
                    location: false,
                },
            });
            if (!map || typeof map.on !== "function") throw new Error("Mappls Map() returned no map object");
            const gl = (window as any).mapplsgl;
            if (!gl?.Marker || !gl?.Popup || !gl?.LngLatBounds) throw new Error("mapplsgl is missing Marker/Popup");
            activeGL = gl;
            activeKind = "mappls";
            map.once?.("load", () => {
                try {
                    map.easeTo?.({ pitch: start.pitch, bearing: start.bearing, duration: 0 });
                } catch {}
            });
            return map;
        } catch (err) {
            if (err instanceof MapCancelled) throw err;
            console.warn("[map] Mappls map unavailable, falling back to Mapbox:", err);
        }
    }
    if (isCancelled()) throw new MapCancelled();
    mapboxglReal.accessToken = MAPBOX_TOKEN;
    activeGL = mapboxglReal;
    activeKind = "mapbox";
    return new mapboxglReal.Map({
        container,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [start.lng, start.lat],
        zoom: start.zoom,
        pitch: start.pitch,
        bearing: start.bearing,
        antialias: true,
    });
}
