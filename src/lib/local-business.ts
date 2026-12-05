import { site } from "@/data/site";
import { canonicalUrl } from "@/lib/seo";

export const businessId = canonicalUrl("/#taller");
export const websiteId = canonicalUrl("/#website");
export const workshopAreas = site.coverage.map(name => ({ "@type": "Place", name }));

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": businessId,
    name: site.name,
    description: "Taller de bicicletas en Tierra Amarilla, con retiro y entrega en Copiapó y Paipote y asistencia mecánica para eventos en Atacama.",
    url: canonicalUrl("/"),
    logo: canonicalUrl("/brand/mascota-nitida.webp"),
    image: canonicalUrl("/taller/equipo-tropicleta.jpeg"),
    telephone: "+" + site.whatsappNumber,
    hasMap: site.mapUrl,
    knowsLanguage: "es-CL",
    sameAs: site.socials.map(s => s.href),
    areaServed: workshopAreas,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.streetAddress,
      addressLocality: site.addressLocality,
      addressRegion: site.addressRegion,
      addressCountry: "CL",
    },
  };
}
