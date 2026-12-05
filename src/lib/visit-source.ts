const assistantSources = new Map([
  ["chatgpt", "ChatGPT"], ["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"],
  ["perplexity", "Perplexity"], ["perplexity.ai", "Perplexity"],
  ["gemini", "Gemini"], ["gemini.google.com", "Gemini"],
  ["copilot", "Microsoft Copilot"], ["copilot.microsoft.com", "Microsoft Copilot"],
  ["claude", "Claude"], ["claude.ai", "Claude"],
  ["grok", "Grok"], ["grok.com", "Grok"],
]);

export const discoveryChannels = [
  "Google", "Google Maps", "ChatGPT u otra inteligencia artificial", "Instagram",
  "Facebook", "TikTok", "Recomendación", "Radio", "Otro",
] as const;

/** Store only public attribution labels, never referrer URLs or query strings. */
export function visitSource(referrer: string, source: string, campaign: string, origin: string) {
  const clean = (value: string) => {
    if (value.includes("@") || /(?:\d[ .()-]*){8,}/.test(value)) return "";
    return value.toLowerCase().replace(/[^a-z0-9áéíóúñ _.-]/g, "").trim().slice(0, 80);
  };
  let host = "";
  try { const url = new URL(referrer); if (url.origin !== origin) host = url.hostname.replace(/^www\./, ""); } catch {}
  const utm = clean(source);
  const label = (utm && (assistantSources.get(utm) ?? utm)) || assistantSources.get(host)
    || (/(^|\.)google\./.test(host) ? "Google" : /(^|\.)instagram\.com$/.test(host) ? "Instagram" : /(^|\.)facebook\.com$/.test(host) ? "Facebook" : /(^|\.)(whatsapp\.com|wa\.me)$/.test(host) ? "WhatsApp" : /(^|\.)bing\.com$/.test(host) ? "Bing" : host.slice(0, 80))
    || "Directo / desconocido";
  return { source: label, campaign: clean(campaign) };
}
