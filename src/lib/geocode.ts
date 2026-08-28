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

export type AddressSuggestion = ResolvedAddress & { lat: number; lng: number };

/** Forward-geocode a free-text query into address suggestions (Nominatim + Photon fallback). */
export async function searchAddress(
  query: string,
  near?: { lat: number; lng: number },
): Promise<AddressSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  const t = withTimeout(9000);
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("limit", "8");
    url.searchParams.set("q", q);
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: t.signal,
    });
    if (res.ok) {
      const rows = (await res.json()) as {
        lat: string;
        lon: string;
        display_name?: string;
        name?: string;
        address?: Record<string, string>;
      }[];
      const out = rows.map((r) => {
        const a = r.address ?? {};
        const road = a["road"] ?? a["pedestrian"] ?? a["residential"] ?? "";
        const flat = [a["house_number"], a["building"] ?? a["amenity"] ?? r.name ?? road]
          .filter(Boolean)
          .join(" ");
        return {
          flat: flat || road,
          area:
            a["neighbourhood"] ?? a["suburb"] ?? a["village"] ?? a["town"] ?? a["city_district"] ?? road,
          city: a["city"] ?? a["town"] ?? a["state_district"] ?? a["county"] ?? a["state"] ?? "",
          landmark: a["amenity"] ?? a["shop"] ?? a["office"] ?? "",
          display: r.display_name ?? q,
          lat: Number(r.lat),
          lng: Number(r.lon),
        } satisfies AddressSuggestion;
      });
      if (out.length) return out;
    }
  } catch {
    /* fall through */
  } finally {
    t.done();
  }

  const t2 = withTimeout(9000);
  try {
    const url = new URL("https://photon.komoot.io/api/");
    url.searchParams.set("q", q);
    url.searchParams.set("limit", "8");
    if (near) {
      url.searchParams.set("lat", String(near.lat));
      url.searchParams.set("lon", String(near.lng));
    }
    const res = await fetch(url.toString(), { signal: t2.signal });
    if (!res.ok) return [];
    const j = (await res.json()) as {
      features?: {
        geometry?: { coordinates?: [number, number] };
        properties?: Record<string, string>;
      }[];
    };
    return (j.features ?? [])
      .filter((f) => f.geometry?.coordinates)
      .map((f) => {
        const p = f.properties ?? {};
        const [lon, lat] = f.geometry!.coordinates!;
        const flat = [p["housenumber"], p["name"] ?? p["street"]].filter(Boolean).join(" ");
        return {
          flat: flat || (p["street"] ?? ""),
          area: p["district"] ?? p["locality"] ?? p["suburb"] ?? p["street"] ?? "",
          city: p["city"] ?? p["county"] ?? p["state"] ?? "",
          landmark: p["name"] ?? "",
          display: [p["name"], p["street"], p["district"], p["city"], p["state"], p["country"]]
            .filter(Boolean)
            .join(", "),
          lat,
          lng: lon,
        } satisfies AddressSuggestion;
      });
  } catch {
    return [];
  } finally {
    t2.done();
  }
}
