import { useEffect, useMemo, useState } from "react";
import { TRAINERS } from "./flex-data";
import { haversineKm, offsetKm, type LatLng } from "./dispatch";

/**
 * Nearby-trainer radar (Rapido style).
 *
 * A city fleet is generated around the customer's address from the certified
 * roster. Positions are deterministic per trainer id and drift slowly, so the
 * map feels alive and a re-render never teleports a marker.
 */

export type NearbyTrainer = {
  id: string;
  baseId: string;
  name: string;
  photo: string;
  rating: number;
  speciality: string;
  pos: LatLng;
  km: number;
  minutes: number;
  available: boolean;
};

/** How many coaches of each certified profile are riding the city fleet. */
const FLEET_PER_TRAINER = 8;

function seeded(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

const FLEET = TRAINERS.flatMap((tr, ti) =>
  Array.from({ length: FLEET_PER_TRAINER }, (_, k) => {
    const id = `${tr.id}-${k}`;
    const s = seeded(id);
    return {
      id,
      baseId: tr.id,
      name: k === 0 ? tr.name : `${tr.name.split(" ")[0]} ${String.fromCharCode(75 + k)}.`,
      photo: tr.photo,
      rating: Math.min(5, Math.round((tr.rating - 0.4 + s * 0.5) * 10) / 10),
      speciality: tr.speciality,
      available: s > 0.22,
      seed: s,
      index: ti * FLEET_PER_TRAINER + k,
    };
  }),
);

export function nearbyTrainers(dest: LatLng, t = 0): NearbyTrainer[] {
  return FLEET.map((tr) => {
    const angle = tr.seed * Math.PI * 2 + tr.index * 0.7 + t * 0.1;
    const radius = 0.4 + tr.seed * 3.6;
    const pos = offsetKm(dest, Math.sin(angle) * radius, Math.cos(angle) * radius);
    const km = haversineKm(pos, dest);
    return {
      id: tr.id,
      baseId: tr.baseId,
      name: tr.name,
      photo: tr.photo,
      rating: tr.rating,
      speciality: tr.speciality,
      pos,
      km,
      minutes: Math.max(2, Math.round((km / 22) * 60) + (tr.available ? 0 : 6)),
      available: tr.available,
    };
  }).sort((a, b) => a.km - b.km);
}

/* ---------------- Search, filter & sort ---------------- */

export type SortKey = "eta" | "distance" | "rating";

export type TrainerFilters = {
  query: string;
  onlyAvailable: boolean;
  maxKm: number | null;
  sort: SortKey;
};

export const DEFAULT_FILTERS: TrainerFilters = {
  query: "",
  onlyAvailable: true,
  maxKm: null,
  sort: "eta",
};

export function filterTrainers(list: NearbyTrainer[], f: TrainerFilters) {
  const q = f.query.trim().toLowerCase();
  const out = list.filter((t) => {
    if (f.onlyAvailable && !t.available) return false;
    if (f.maxKm !== null && t.km > f.maxKm) return false;
    if (q && !`${t.name} ${t.speciality}`.toLowerCase().includes(q)) return false;
    return true;
  });
  out.sort((a, b) => {
    if (f.sort === "distance") return a.km - b.km;
    if (f.sort === "rating") return b.rating - a.rating || a.minutes - b.minutes;
    return a.minutes - b.minutes || a.km - b.km;
  });
  return out;
}

/** Live-drifting nearby trainers, refreshed gently so the map never stutters. */
export function useNearbyTrainers(dest: LatLng) {
  const [tick, setTick] = useState(0);
  const key = `${dest.lat.toFixed(4)},${dest.lng.toFixed(4)}`;
  useEffect(() => {
    let timer = 0;
    const loop = () => {
      if (!document.hidden) setTick((n) => n + 1);
    };
    timer = window.setInterval(loop, 4000);
    return () => window.clearInterval(timer);
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => nearbyTrainers(dest, tick), [key, tick]);
}
