/** Client-side reverse geocoding with multi-provider fallback. */

export type ResolvedAddress = {
  flat: string;
  area: string;
  city: string;
  landmark: string;
  display: string;
};

const empty = (): ResolvedAddress => ({ flat: "", area: "", city: "", landmark: "", display: "" });

function withTimeout(ms: number) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
}

async function fromNominatim(lat: number, lng: number): Promise<ResolvedAddress | null> {
  const t = withTimeout(9000);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      { headers: { Accept: "application/json" }, signal: t.signal },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      address?: Record<string, string>;
      display_name?: string;
    };
    const a = json.address ?? {};
    const road = a["road"] ?? a["pedestrian"] ?? a["residential"] ?? "";
    const flat = [a["house_number"], a["building"] ?? a["amenity"] ?? road].filter(Boolean).join(" ");
    const area =
      a["neighbourhood"] ??
      a["suburb"] ??
      a["village"] ??
      a["town"] ??
      a["city_district"] ??
      road ??
      "";
    const city =
      a["city"] ?? a["town"] ?? a["state_district"] ?? a["county"] ?? a["state"] ?? "";
    const out: ResolvedAddress = {
      flat: flat || road,
      area: area || road,
      city,
      landmark: a["amenity"] ?? a["shop"] ?? a["office"] ?? "",
      display: json.display_name ?? "",
    };
    return out.flat || out.area || out.city ? out : null;
  } catch {
    return null;
  } finally {
    t.done();
  }
}

async function fromBigDataCloud(lat: number, lng: number): Promise<ResolvedAddress | null> {
  const t = withTimeout(9000);
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
      { signal: t.signal },
    );
    if (!res.ok) return null;
    const j = (await res.json()) as {
      locality?: string;
      city?: string;
      principalSubdivision?: string;
      countryName?: string;
      localityInfo?: { administrative?: { name?: string; order?: number }[] };
    };
    const area = j.locality ?? "";
    const city = j.city ?? j.principalSubdivision ?? "";
    if (!area && !city) return null;
    return {
      flat: "",
      area,
      city,
      landmark: "",
      display: [area, city, j.principalSubdivision, j.countryName].filter(Boolean).join(", "),
    };
  } catch {
    return null;
  } finally {
    t.done();
  }
}

/** Resolve GPS coords to an address, trying providers in order. */
export async function resolveAddress(lat: number, lng: number): Promise<ResolvedAddress> {
  const providers = [fromNominatim, fromBigDataCloud];
  for (const p of providers) {
    const found = await p(lat, lng);
    if (found) return found;
  }
  const coords = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  return { ...empty(), area: `Pinned location (${coords})`, display: coords };
}

/** Promise wrapper over the Geolocation API with a graceful low-accuracy retry. */
export function getPosition(): Promise<GeolocationPosition> {
  const ask = (highAccuracy: boolean, timeout: number) =>
    new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: highAccuracy,
        timeout,
        maximumAge: highAccuracy ? 0 : 60000,
      });
    });
  return ask(true, 12000).catch((err: GeolocationPositionError) => {
    if (err.code === err.PERMISSION_DENIED) throw err;
    return ask(false, 15000);
  });
}
