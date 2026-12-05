const sessionKey = "tp:visit:v2";
const duration = 30 * 60 * 1000;

export function currentVisit() {
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)) return null;
  const now = Date.now();
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
    if (saved && now - saved.at < duration) return { first: false, attribution: saved.attribution as ReturnType<typeof newAttribution> };
  } catch { /* The browser may disable session storage. */ }
  return { first: true, attribution: newAttribution() };
}

function newAttribution() {
  const query = new URLSearchParams(location.search);
  let referrer = "";
  try {
    const origin = new URL(document.referrer).origin;
    if (origin !== location.origin) referrer = origin;
  } catch { /* No referrer. */ }
  return {
    referrer,
    source: (query.get("utm_source") || "").slice(0, 80),
    campaign: (query.get("utm_campaign") || "").slice(0, 80),
    landing: location.pathname.slice(0, 200),
  };
}

export function rememberVisit(attribution: ReturnType<typeof newAttribution>) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({ at: Date.now(), attribution }));
  } catch { /* Page views can still be counted without session storage. */ }
}

export function setVisitAttribution(event: HTMLFormElement) {
  const input = event.elements.namedItem("visitAttribution");
  if (input instanceof HTMLInputElement) {
    const visit = currentVisit();
    input.value = visit ? JSON.stringify(visit.attribution) : "";
  }
}
