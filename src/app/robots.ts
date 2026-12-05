import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_NOINDEX === "true") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const restricted = ["/admin/", "/api/"];
  return {
    rules: [
      // Search engines need to fetch these public utility pages to read noindex.
      { userAgent: ["Googlebot", "Bingbot"], allow: "/", disallow: restricted },
      { userAgent: "*", allow: "/", disallow: [...restricted, "/checkout/", "/carrito/"] },
    ],
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}
