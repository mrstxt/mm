"use client";
import { useEffect, useState } from "react";

export type Point = { type: "Feature"; geometry: { type: "Point"; coordinates: [number, number] }; properties: { id: string; name_uz: string; name_ru: string; category: string; lat: number; lng: number; has_ramp: boolean; working_hours: string; working_hours_ru: string; address: string; address_ru: string; source: string; verified: boolean } };
export type DemoService = { id: string; name: string; role: string; category: string; mahalla_id: string; distance_m: number; rating: number; completed_jobs: number; response_min: number; min_price_uzs: number; availability: {uz:string;ru:string}; is_verified: boolean; is_pro: boolean; is_demo: boolean };
export function useData<T>(url: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => { const controller = new AbortController(); fetch(url, { signal: controller.signal }).then(r => { if (!r.ok) throw new Error('Data unavailable'); return r.json(); }).then(value => { setData(value); setLoading(false); }).catch(e => { if (e.name !== 'AbortError') { setError(true); setLoading(false); } }); return () => controller.abort(); }, [url]);
  return { data, error, loading };
}
