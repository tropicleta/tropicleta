"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { currentVisit, rememberVisit } from "@/lib/visit-session";

export function VisitTracker() {
  const pathname = usePathname();
  const last = useRef("");
  useEffect(() => {
    if (last.current === pathname) return;
    const visit = currentVisit();
    if (!visit) return;
    last.current = pathname;
    rememberVisit(visit.attribution);
    if (visit.first) recordVisit({ path: pathname, first: true, ...visit.attribution });
  }, [pathname]);

  useEffect(() => {
    function trackWhatsApp(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const url = new URL(link.href);
      if (url.hostname !== "wa.me" && url.hostname !== "api.whatsapp.com") return;
      const visit = currentVisit();
      if (visit) recordVisit({ path: location.pathname, first: false, ...visit.attribution, event: "whatsapp" });
    }
    document.addEventListener("click", trackWhatsApp);
    return () => document.removeEventListener("click", trackWhatsApp);
  }, []);
  return null;
}

function recordVisit(payload: object) {
  void fetch("/api/visits/", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload), keepalive: true,
  }).catch(() => {});
}
