"use client";
import { useEffect, useState } from "react";

// In-app indication only: no background push is promised.
export function useCommunityUnread() {
  const [counts, setCounts] = useState({ count: 0, group: 0, direct: 0 });
  useEffect(() => {
    let active = true;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/community?mode=unread", { cache: "no-store" });
        if (!res.ok) { if (active) setCounts({ count: 0, group: 0, direct: 0 }); return; }
        const data = await res.json();
        if (active) setCounts({ count: Math.max(0, Number(data.count) || 0), group: Math.max(0, Number(data.group) || 0), direct: Math.max(0, Number(data.direct) || 0) });
      } catch { /* Keep the last known count if the network is temporarily unavailable. */ }
    };
    void check();
    const interval = setInterval(check, 15000);
    window.addEventListener("mm-community-read", check);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; clearInterval(interval); window.removeEventListener("mm-community-read", check); document.removeEventListener("visibilitychange", check); };
  }, []);
  return counts;
}
