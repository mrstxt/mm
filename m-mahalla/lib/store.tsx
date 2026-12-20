"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Mahalla } from "./data";

type RequestItem = {
  id: string;
  number: string;
  topic: string;
  note: string;
  date: string;
};

type AddressItem = { id: string; label: string };

export type ProfileInfo = { fullName: string; phone: string; telegram: string; region: string; district: string; neighborhood: string; age: string; gender: string; citizenship: string };
const EMPTY_PROFILE: ProfileInfo = { fullName: "", phone: "", telegram: "", region: "", district: "", neighborhood: "", age: "", gender: "", citizenship: "" };

export type TrustLevel = "guest" | "resident" | "executor_pending" | "executor";

type State = {
  profile: ProfileInfo;
  setProfile: (value: ProfileInfo) => void;
  mahalla: Mahalla;
  setMahalla: (m: Mahalla) => void;
  plan: string[]; // saqlangan xizmat id'lari
  togglePlan: (id: string) => void;
  requests: RequestItem[];
  addRequest: (r: Omit<RequestItem, "id" | "number" | "date">) => string;
  addresses: AddressItem[];
  addAddress: (label: string) => void;
  bigText: boolean;
  setBigText: (v: boolean) => void;
  /* MASTER TASK 4.2 — 3 darajali kirish (demo) */
  trust: TrustLevel;
  setTrust: (v: TrustLevel) => void;
  pro: boolean;
  setPro: (v: boolean) => void;
};

const Ctx = createContext<State | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<ProfileInfo>(EMPTY_PROFILE);
  const [mahalla, setMahallaState] = useState<Mahalla>({ id: "", name: {uz:"Mahalla",ru:"Махалля"}, district: {uz:"",ru:""} });
  const [plan, setPlan] = useState<string[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [bigText, setBigTextState] = useState(false);
  const [trust, setTrustState] = useState<TrustLevel>("guest");
  const [pro, setProState] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    fetch("/data/mahallas.json").then(r => { if (!r.ok) throw new Error("data"); return r.json(); }).then((items: Mahalla[]) => { const id = load<string>("mm.mahalla", ""); const saved = load<Mahalla | null>("mm.mahalla.selected", null); const found = items.find(x => x.id === id) || (saved && saved.id === id ? saved : null) || items[0]; if (found) setMahallaState(found); }).catch(() => {});
    setProfileState({ ...EMPTY_PROFILE, ...load<Partial<ProfileInfo>>("mm.profile", {}) });
    setPlan(load<string[]>("mm.plan", []));
    setRequests(load<RequestItem[]>("mm.requests", []));
    setAddresses(load<AddressItem[]>("mm.addresses", [{ id: "a1", label: "Uy" }]));
    setBigTextState(load<boolean>("mm.bigText", false));
    setTrustState(load<TrustLevel>("mm.trust", "guest"));
    setProState(load<boolean>("mm.pro", false));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("big-text", bigText);
  }, [bigText, hydrated]);

  const setProfile = useCallback((value: ProfileInfo) => {
    setProfileState(value);
    save("mm.profile", value);
  }, []);

  const setMahalla = useCallback((m: Mahalla) => {
    setMahallaState(m);
    save("mm.mahalla", m.id);
    save("mm.mahalla.selected", m);
  }, []);

  const togglePlan = useCallback((id: string) => {
    setPlan((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      save("mm.plan", next);
      return next;
    });
  }, []);

  const addRequest = useCallback(
    (r: Omit<RequestItem, "id" | "number" | "date">) => {
      const number = `MM-${new Date().getFullYear()}-${String(
        Math.floor(1000 + Math.random() * 9000),
      )}`;
      const item: RequestItem = {
        ...r,
        id: crypto.randomUUID?.() ?? String(Date.now()),
        number,
        date: new Date().toISOString(),
      };
      setRequests((prev) => {
        const next = [item, ...prev];
        save("mm.requests", next);
        return next;
      });
      return number;
    },
    [],
  );

  const addAddress = useCallback((label: string) => {
    setAddresses((prev) => {
      const next = [...prev, { id: String(Date.now()), label }];
      save("mm.addresses", next);
      return next;
    });
  }, []);

  const setTrust = useCallback((v: TrustLevel) => {
    setTrustState(v);
    save("mm.trust", v);
  }, []);
  const setPro = useCallback((v: boolean) => {
    setProState(v);
    save("mm.pro", v);
  }, []);

  const setBigText = useCallback((v: boolean) => {
    setBigTextState(v);
    save("mm.bigText", v);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      mahalla,
      setMahalla,
      plan,
      togglePlan,
      requests,
      addRequest,
      addresses,
      addAddress,
      bigText,
      setBigText,
      trust,
      setTrust,
      pro,
      setPro,
    }),
    [profile, setProfile, mahalla, setMahalla, plan, togglePlan, requests, addRequest, addresses, addAddress, bigText, setBigText, trust, setTrust, pro, setPro],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
