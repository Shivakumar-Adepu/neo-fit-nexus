import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/dispatch";

type Props = {
  dest: LatLng;
  trainer: LatLng | null;
  heading?: number;
  trainerName: string;
};

const trainerIcon = (heading: number) =>
  L.divIcon({
    className: "",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div style="width:44px;height:44px;display:grid;place-items:center">
      <span style="position:absolute;width:44px;height:44px;border-radius:999px;background:rgba(255,30,60,.22);animation:flexping 1.8s ease-out infinite"></span>
      <span style="position:relative;width:30px;height:30px;border-radius:999px;background:linear-gradient(135deg,#ff1e3c,#d90429);box-shadow:0 0 18px rgba(255,30,60,.85);display:grid;place-items:center;transform:rotate(${heading}deg)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l7 19-7-4-7 4z"/></svg>
      </span>
    </div>`,
  });

const destIcon = L.divIcon({
  className: "",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  html: `<div style="width:30px;height:30px;display:grid;place-items:center">
    <span style="width:18px;height:18px;border-radius:999px;background:#fff;border:5px solid #ff1e3c;box-shadow:0 0 14px rgba(255,255,255,.6)"></span>
  </div>`,
});

export default function LiveMap({ dest, trainer, heading = 0, trainerName }: Props) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const trainerMarker = useRef<L.Marker | null>(null);
  const line = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!holder.current || map.current) return;
    const m = L.map(holder.current, {
      center: [dest.lat, dest.lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      className: "flex-dark-tiles",
    }).addTo(m);
    L.marker([dest.lat, dest.lng], { icon: destIcon }).addTo(m);
    L.circle([dest.lat, dest.lng], {
      radius: 140,
      color: "#ff1e3c",
      weight: 1,
      fillColor: "#ff1e3c",
      fillOpacity: 0.1,
    }).addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, [dest.lat, dest.lng]);

  useEffect(() => {
    const m = map.current;
    if (!m || !trainer) return;
    const pos: L.LatLngExpression = [trainer.lat, trainer.lng];
    if (!trainerMarker.current) {
      trainerMarker.current = L.marker(pos, { icon: trainerIcon(heading) })
        .addTo(m)
        .bindTooltip(trainerName, { direction: "top", offset: [0, -18] });
    } else {
      trainerMarker.current.setLatLng(pos);
      trainerMarker.current.setIcon(trainerIcon(heading));
    }
    const path: L.LatLngExpression[] = [pos, [dest.lat, dest.lng]];
    if (!line.current) {
      line.current = L.polyline(path, {
        color: "#ff1e3c",
        weight: 3,
        opacity: 0.75,
        dashArray: "8 10",
      }).addTo(m);
    } else {
      line.current.setLatLngs(path);
    }
    m.fitBounds(L.latLngBounds(path).pad(0.45), { animate: true });
  }, [trainer, heading, dest.lat, dest.lng, trainerName]);

  return <div ref={holder} className="size-full" aria-label="Live trainer tracking map" />;
}
