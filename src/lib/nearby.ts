import { useEffect, useMemo, useState } from "react";
import { TRAINERS } from "./flex-data";
import { haversineKm, offsetKm, type LatLng } from "./dispatch";

/**
 * Nearby-trainer radar (Rapido style).
 *
 * Certified trainers are placed around the customer's address on a stable
 * pseudo-random ring and drift slowly, so the map feels alive without ever
 * jumping. Positions are deterministic per trainer, so a re-render never
 * teleports a marker.
 */

export type NearbyTrainer = {
  id: string;
  name: string;
  photo: string;
  rating: number;
  speciality: string;
  pos: LatLng;
  km: number;
  minutes: number;
};

function seeded(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 100000;
  return h / 100000;
}

export function nearbyTrainers(dest: LatLng, t = 0): NearbyTrainer[] {
  return TRAINERS.map((tr, i) => {
    const s = seeded(tr.id);
    const angle = s * Math.PI * 2 + i * 1.1 + t * 0.12;
    const radius = 0.7 + s * 2.4;
    const pos = offsetKm(dest, Math.sin(angle) * radius, Math.cos(angle) * radius);
    const km = haversineKm(pos, dest);
    return {
      id: tr.id,
      name: tr.name,
      photo: tr.photo,
      rating: tr.rating,
      speciality: tr.speciality,
      pos,
      km,
      minutes: Math.max(2, Math.round((km / 22) * 60)),
    };
  }).sort((a, b) => a.km - b.km);
}

/** Live-drifting nearby trainers, refreshed gently so the map never stutters. */
export function useNearbyTrainers(dest: LatLng) {
  const [tick, setTick] = useState(0);
  const key = `${dest.lat.toFixed(4)},${dest.lng.toFixed(4)}`;
  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), 4000);
    return () => window.clearInterval(timer);
  }, []);
  return useMemo(() => nearbyTrainers(dest, tick), [key, tick]);
}
