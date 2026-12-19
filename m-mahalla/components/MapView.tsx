"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n, bi } from "@/lib/i18n";
import {
  BARRIERS,
  INSTITUTIONS,
  NEIGHBOR_REQUESTS,
  type Layer,
} from "@/lib/data";
import { iconSvg } from "./Icon";
import { LAYER_COLOR, initials } from "@/lib/theme";

/* Leaflet faqat brauzerda — SSR yo'q */
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const KIND_ICON: Record<string, string> = {
  school: "school",
  kindergarten: "child",
  pharmacy: "pill",
  clinic: "clinic",
  inson: "hand-heart",
  mahalla: "mosque",
  employment: "briefcase",
};

const BARRIER_ICON: Record<string, string> = {
  steps: "ladder",
  curb: "brick",
  sidewalk: "construction",
  crossing: "crossing",
  repair: "wrench",
};

/* Marker uchun oq doira + rangli SVG ikonka (o'qiy olmasa ham taniladi) */
function badge(html: string, bg: string): string {
  return `<div style="width:26px;height:26px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.35);border:2px solid #fff">${html}</div>`;
}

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
            html: badge(iconSvg(KIND_ICON[i.kind] ?? "building", 15, LAYER_COLOR.institutions), "#ffffff"),
            iconSize: [26, 26],
            iconAnchor: [13, 13],
          }),
        });
        m.on("click", () =>
          onPick?.({
            title: bi(i.name, lang),
            body: `${bi(i.hours, lang)}\n${t("map.entrance")}: ${
              i.entrance === "ramp"
                ? "Pandus — " + (i.entranceNote ? bi(i.entranceNote, lang) : t("map.confirmed"))
                : i.entrance === "steps"
                  ? "Zinapoya — " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                  : i.entrance === "flat"
                    ? "Tekis — " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                    : t("map.noData")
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
            html: badge(iconSvg(BARRIER_ICON[b.kind] ?? "construction", 14, LAYER_COLOR.barriers), "#ffffff"),
            iconSize: [26, 26],
            iconAnchor: [13, 13],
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
        /* Avatar pin — oq halqa + ba'nd (rang: qo'shni so'rovlari qatlami)
           DIQQAT: divIcon to'g'ridan-to'g'ri emas — marker ichida ishlatiladi,
           aks holda .on()/.addTo() yo'q deb butun sahifa qulaydi */
        const m = L.marker(r.coords, {
          icon: L.divIcon({
            className: "",
            html: `<div style="width:34px;height:34px;border-radius:50%;background:${LAYER_COLOR.requests};color:#fff;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:12px;font-weight:700;letter-spacing:.03em;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">${initials(r.author)}</div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 17],
          }),
        });
        m.on("click", () =>
          onPick?.({
            title: bi(r.kind, lang),
            body: `${r.author}\n${bi(r.zone, lang)}\n${bi(r.time, lang)}${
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
