"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n, bi } from "@/lib/i18n";
import {
  BARRIERS,
  INSTITUTIONS,
  NEIGHBOR_REQUESTS,
  type Layer,
} from "@/lib/data";

/* Leaflet faqat brauzerda — SSR yo'q */
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const KIND_ICON: Record<string, string> = {
  school: "🏫",
  kindergarten: "🧒",
  pharmacy: "💊",
  clinic: "🏥",
  inson: "🤝",
  mahalla: "🕌",
  employment: "💼",
};

const BARRIER_ICON: Record<string, string> = {
  steps: "🪜",
  curb: "🧱",
  sidewalk: "🚧",
  crossing: "🚸",
  repair: "🔧",
};

type Props = {
  layers: Record<Layer, boolean>;
  onPick?: (info: { title: string; body: string; status: string }) => void;
};

export default function MapView({ layers, onPick }: Props) {
  const { t, lang } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groupRef = useRef<L.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [41.318, 69.279],
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    groupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    setReady(true);
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !groupRef.current) return;
    const g = groupRef.current;
    g.clearLayers();

    const statusLabel = (s: "confirmed" | "resident" | "none") =>
      s === "confirmed"
        ? t("map.confirmed")
        : s === "resident"
          ? t("map.resident")
          : t("map.noData");

    if (layers.institutions) {
      INSTITUTIONS.forEach((i) => {
        const m = L.marker(i.coords, {
          icon: L.divIcon({
            className: "",
            html: `<div style="font-size:20px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">${KIND_ICON[i.kind]}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        });
        m.on("click", () =>
          onPick?.({
            title: bi(i.name, lang),
            body: `${bi(i.hours, lang)}\n${t("map.entrance")}: ${
              i.entrance === "ramp"
                ? "♿ " + (i.entranceNote ? bi(i.entranceNote, lang) : "pandus")
                : i.entrance === "steps"
                  ? "🪜 " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                  : i.entrance === "flat"
                    ? "✅ " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                    : "❓ " + t("map.noData")
            }\n${t("map.source")}: ${i.source} · ${i.checked}`,
            status: statusLabel(i.status),
          }),
        );
        m.addTo(g);
      });
    }

    if (layers.barriers) {
      BARRIERS.forEach((b) => {
        const m = L.marker(b.coords, {
          icon: L.divIcon({
            className: "",
            html: `<div style="font-size:18px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">${BARRIER_ICON[b.kind]}</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
        });
        m.on("click", () =>
          onPick?.({
            title: bi(b.name, lang),
            body: `${bi(b.note, lang)}\n${t("map.source")}: ${b.source} · ${b.checked}`,
            status: statusLabel(b.status),
          }),
        );
        m.addTo(g);
      });
    }

    if (layers.requests) {
      NEIGHBOR_REQUESTS.forEach((r) => {
        const m = L.circleMarker(r.coords, {
          radius: 9,
          color: "#00a28e",
          fillColor: "#00c9ad",
          fillOpacity: 0.9,
          weight: 2,
        });
        m.on("click", () =>
          onPick?.({
            title: bi(r.kind, lang),
            body: `${bi(r.zone, lang)}\n${bi(r.time, lang)}${
              r.detourMin ? `\n${t("help.extra")}` : ""
            }`,
            status: t("help.title"),
          }),
        );
        m.addTo(g);
      });
    }
  }, [layers, ready, lang, t, onPick]);

  return <div ref={containerRef} className="h-[55vh] w-full overflow-hidden rounded-2xl" />;
}
