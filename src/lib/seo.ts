import type { Metadata } from "next";

export function canonicalUrl(path: string) {
  return new URL(path, "https://www.tropicleta.com").href;
}

export function pageMetadata(path: string, title: string, description: string, image = "/brand/tropicleta-social.png"): Metadata {
  const url = canonicalUrl(path);
  const socialTitle = `${title} · Tropicleta`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "es_CL", siteName: "Tropicleta", title: socialTitle, description, url, images: [image] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: canonicalUrl(path),
    })),
  };
}
