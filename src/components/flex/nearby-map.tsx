import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/dispatch";
import type { NearbyTrainer } from "@/lib/nearby";

type Props = {
  dest: LatLng;
  trainers: NearbyTrainer[];
  activeId?: string | null;
};

const youIcon = L.divIcon({
  className: "",
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  html: `<span style="display:block;width:16px;height:16px;margin:5px;border-radius:999px;background:#fff;border:5px solid #ff1e3c;box-shadow:0 0 16px rgba(255,255,255,.55)"></span>`,
});

const bikeIcon = (active: boolean) =>
  L.divIcon({
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div style="width:34px;height:34px;display:grid;place-items:center">
      <span style="position:relative;width:${active ? 26 : 20}px;height:${active ? 26 : 20}px;border-radius:999px;background:${
        active ? "linear-gradient(135deg,#ff1e3c,#d90429)" : "rgba(20,20,22,.92)"
      };border:1.5px solid rgba(255,30,60,.75);box-shadow:0 0 14px rgba(255,30,60,${active ? ".8" : ".35"});display:grid;place-items:center">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l7 19-7-4-7 4z"/></svg>
      </span>
    </div>`,
  });

/** Rapido-style radar of the certified trainers currently available near you. */
export default function NearbyMap({ dest, trainers, activeId }: Props) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!holder.current || map.current) return;
    const m = L.map(holder.current, {
      center: [dest.lat, dest.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      className: "flex-dark-tiles",
    }).addTo(m);
    L.marker([dest.lat, dest.lng], { icon: youIcon }).addTo(m);
    L.circle([dest.lat, dest.lng], {
      radius: 2600,
      color: "#ff1e3c",
      weight: 1,
      fillColor: "#ff1e3c",
      fillOpacity: 0.07,
    }).addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      markers.current.clear();
    };
  }, [dest.lat, dest.lng]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    for (const t of trainers) {
      const pos: L.LatLngExpression = [t.pos.lat, t.pos.lng];
      const existing = markers.current.get(t.id);
      if (existing) {
        existing.setLatLng(pos);
        existing.setIcon(bikeIcon(activeId === t.id));
      } else {
        const mk = L.marker(pos, { icon: bikeIcon(activeId === t.id) })
          .addTo(m)
          .bindTooltip(`${t.name} · ${t.minutes} min`, { direction: "top", offset: [0, -14] });
        markers.current.set(t.id, mk);
      }
    }
  }, [trainers, activeId]);

  return <div ref={holder} className="size-full" aria-label="Nearby trainers map" />;
}
