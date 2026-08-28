import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const coordsSchema = z.object({ lat: z.number(), lng: z.number() });

/** Reverse-geocode a GPS fix into a street address (server-side, avoids CORS). */
export const reverseGeocode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => coordsSchema.parse(input))
  .handler(async ({ data }) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${data.lat}&lon=${data.lng}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": "FlexFitnessApp/1.0 (doorstep-booking)", Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Reverse geocoding failed");
    const json = (await res.json()) as {
      address?: Record<string, string>;
      display_name?: string;
    };
    const a = json.address ?? {};
    const flat = [a["house_number"], a["building"] ?? a["amenity"] ?? a["road"]]
      .filter(Boolean)
      .join(" ");
    const area =
      a["neighbourhood"] ?? a["suburb"] ?? a["village"] ?? a["town"] ?? a["city_district"] ?? "";
    const city = a["city"] ?? a["town"] ?? a["state_district"] ?? a["county"] ?? a["state"] ?? "";
    return {
      flat: flat || a["road"] || "",
      area: area || a["road"] || "",
      city,
      landmark: a["amenity"] ?? a["shop"] ?? a["office"] ?? "",
      display: json.display_name ?? "",
    };
  });
