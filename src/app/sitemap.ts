import type { MetadataRoute } from "next";
import { getPublicSitemapSlugs } from "@/lib/queries";
import { canonicalUrl } from "@/lib/seo";
import { posts } from "@/data/posts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["/", "/taller-bicicletas-copiapo/", "/servicios/", "/tienda/", "/recomendados/", "/contacto/", "/nosotros/", "/eventos/", "/extras/", "/consejos/", "/calculador-sag/", "/biometria/", "/preguntas-frecuentes/", "/garantia/", "/envios-y-devoluciones/", "/terminos/", "/privacidad/"].map((path) => ({
    url: canonicalUrl(path),
  }));
  const articles = posts.map((p) => ({ url: canonicalUrl(`/consejos/${p.slug}/`), lastModified: p.date }));
  try {
    const { services, products } = await getPublicSitemapSlugs();
    return [
      ...staticPages,
      ...services.map((s) => ({ url: canonicalUrl(`/servicios/${s.slug}/`) })),
      ...products.map((p) => ({ url: canonicalUrl(`/tienda/${p.slug}/`) })),
      ...articles,
    ];
  } catch {
    return [...staticPages, ...articles];
  }
}
