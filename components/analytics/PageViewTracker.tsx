"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function sessionId() {
  try {
    let id = sessionStorage.getItem("ag_sid");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("ag_sid", id); }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Kirim page_view anonim (ID sesi acak per tab, tanpa cookie). Menghormati Do Not Track. */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    const q = new URLSearchParams(window.location.search);
    const body = JSON.stringify({
      path: pathname,
      sid: sessionId(),
      referrer: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : undefined,
      utmSource: q.get("utm_source") ?? undefined,
      utmMedium: q.get("utm_medium") ?? undefined,
      utmCampaign: q.get("utm_campaign") ?? undefined,
    });
    fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
