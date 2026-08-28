import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/dispatch";
import type { NearbyTrainer } from "@/lib/nearby";

type Props = {
  dest: LatLng;
  trainers: NearbyTrainer[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
};

const youIcon = L.divIcon({
  className: "",
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  html: `<span style="display:block;width:16px;height:16px;margin:5px;border-radius:999px;background:#fff;border:5px solid #ff1e3c;box-shadow:0 0 16px rgba(255,255,255,.55)"></span>`,
});

const iconCache = new Map<string, L.DivIcon>();

function bikeIcon(active: boolean, available: boolean) {
  const key = `b:${active}:${available}`;
  const hit = iconCache.get(key);
  if (hit) return hit;
  const size = active ? 26 : 20;
  const icon = L.divIcon({
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div style="width:34px;height:34px;display:grid;place-items:center">
      <span style="position:relative;width:${size}px;height:${size}px;border-radius:999px;background:${
        active ? "linear-gradient(135deg,#ff1e3c,#d90429)" : "rgba(20,20,22,.92)"
      };border:1.5px solid rgba(255,30,60,${available ? ".75" : ".3"});box-shadow:0 0 14px rgba(255,30,60,${
        active ? ".8" : available ? ".35" : ".12"
      });opacity:${available ? 1 : 0.55};display:grid;place-items:center">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l7 19-7-4-7 4z"/></svg>
      </span>
    </div>`,
  });
  iconCache.set(key, icon);
  return icon;
}

function clusterIcon(count: number) {
  const key = `c:${count}`;
  const hit = iconCache.get(key);
  if (hit) return hit;
  const d = count > 9 ? 44 : 38;
  const icon = L.divIcon({
    className: "",
    iconSize: [d, d],
    iconAnchor: [d / 2, d / 2],
    html: `<div style="width:${d}px;height:${d}px;border-radius:999px;background:rgba(217,4,41,.22);border:1.5px solid rgba(255,30,60,.7);backdrop-filter:blur(6px);box-shadow:0 0 18px rgba(255,30,60,.35);display:grid;place-items:center;color:#fff;font-weight:800;font-size:13px">${count}</div>`,
  });
  iconCache.set(key, icon);
  return icon;
}

type Node = { key: string; pos: LatLng; count: number; trainer: NearbyTrainer | null };

/**
 * Grid clustering in screen space: markers within ~64px of each other at the
 * current zoom collapse into a single count bubble, so hundreds of trainers
 * still render as a handful of DOM nodes.
 */
function cluster(map: L.Map, trainers: NearbyTrainer[], activeId?: string | null): Node[] {
  const cell = 64;
  const buckets = new Map<string, NearbyTrainer[]>();
  for (const t of trainers) {
    const p = map.latLngToLayerPoint([t.pos.lat, t.pos.lng]);
    const key = `${Math.round(p.x / cell)}:${Math.round(p.y / cell)}`;
    const list = buckets.get(key);
    if (list) list.push(t);
    else buckets.set(key, [t]);
  }
  const nodes: Node[] = [];
  for (const [key, list] of buckets) {
    const active = activeId ? list.find((t) => t.id === activeId) : undefined;
    if (list.length === 1 || active) {
      const lead = active ?? list[0];
      nodes.push({ key: lead.id, pos: lead.pos, count: 1, trainer: lead });
      for (const t of list) {
        if (t !== lead && list.length > 1) {
          // remaining members of this cell collapse into one bubble
        }
      }
      if (list.length > 1) {
        const rest = list.filter((t) => t !== lead);
        nodes.push({
          key: `${key}:rest`,
          pos: rest[0].pos,
          count: rest.length,
          trainer: rest.length === 1 ? rest[0] : null,
        });
      }
    } else {
      nodes.push({ key, pos: list[0].pos, count: list.length, trainer: null });
    }
  }
  return nodes;
}

/** Rapido-style radar of the certified trainers currently available near you. */
export default function NearbyMap({ dest, trainers, activeId, onSelect }: Props) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef<Map<string, L.Marker>>(new Map());
  const latest = useRef({ trainers, activeId });
  latest.current = { trainers, activeId };

  useEffect(() => {
    if (!holder.current || map.current) return;
    const m = L.map(holder.current, {
      center: [dest.lat, dest.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      zoomAnimation: true,
      markerZoomAnimation: false,
      fadeAnimation: false,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      keepBuffer: 1,
      updateWhenZooming: false,
      updateWhenIdle: true,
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
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      layer.current = null;
      markers.current.clear();
    };
  }, [dest.lat, dest.lng]);

  // Debounced + rAF-batched marker sync: at most one DOM pass per frame, and
  // never while the user is actively panning or zooming.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    let debounce = 0;
    let frame = 0;

    const draw = () => {
      const group = layer.current;
      if (!group) return;
      const { trainers: list, activeId: active } = latest.current;
      const nodes = cluster(m, list, active);
      const alive = new Set<string>();

      for (const node of nodes) {
        alive.add(node.key);
        const pos: L.LatLngExpression = [node.pos.lat, node.pos.lng];
        const icon =
          node.count > 1
            ? clusterIcon(node.count)
            : bikeIcon(node.trainer?.id === active, node.trainer?.available ?? true);
        const existing = markers.current.get(node.key);
        if (existing) {
          existing.setLatLng(pos);
          existing.setIcon(icon);
        } else {
          const mk = L.marker(pos, { icon, interactive: true, keyboard: false }).addTo(group);
          if (node.count === 1 && node.trainer) {
            mk.bindTooltip(`${node.trainer.name} · ${node.trainer.minutes} min`, {
              direction: "top",
              offset: [0, -14],
            });
            const id = node.trainer.id;
            mk.on("click", () => onSelect?.(id));
          }
          markers.current.set(node.key, mk);
        }
      }

      for (const [key, mk] of markers.current) {
        if (!alive.has(key)) {
          mk.remove();
          markers.current.delete(key);
        }
      }
    };

    const schedule = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      }, 120);
    };

    schedule();
    m.on("zoomend moveend", schedule);
    return () => {
      m.off("zoomend moveend", schedule);
      window.clearTimeout(debounce);
      cancelAnimationFrame(frame);
    };
  }, [trainers, activeId, onSelect]);

  return <div ref={holder} className="size-full" aria-label="Nearby trainers map" />;
}
