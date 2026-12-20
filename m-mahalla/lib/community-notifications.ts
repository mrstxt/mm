"use client";
import { useEffect, useState } from "react";

// In-app indication only: no background push is promised.
export function useCommunityUnread() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/community?mode=unread", { cache: "no-store" });
        if (!res.ok) { if (active) setCount(0); return; }
        const data = await res.json();
        if (active) setCount(typeof data.count === "number" ? Math.max(0, data.count) : 0);
      } catch { /* Keep the last known count if the network is temporarily unavailable. */ }
    };
    void check();
    const interval = setInterval(check, 15000);
    window.addEventListener("mm-community-read", check);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; clearInterval(interval); window.removeEventListener("mm-community-read", check); document.removeEventListener("visibilitychange", check); };
  }, []);
  return count;
}
