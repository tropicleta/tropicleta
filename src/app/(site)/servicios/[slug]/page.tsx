import { canonicalUrl, pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService } from "@/lib/queries";
import { formatCLP } from "@/lib/format";
import { businessId, workshopAreas } from "@/lib/local-business";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getService(slug);
  if (!data) return { title: "Servicio no encontrado" };
  const { service } = data;
  return pageMetadata(`/servicios/${service.slug}/`, `${service.name} en Tierra Amarilla`,
    service.summary || `Cotiza ${service.name.toLowerCase()} en Tropicleta, Tierra Amarilla.`);
}

export default async function ServicioPage({ params }: Props) {
  const { slug } = await params;
  const data = await getService(slug);
  if (!data) notFound();
  const { service: s, category: c } = data;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": canonicalUrl(`/servicios/${s.slug}/#servicio`),
        name: s.name,
        description: s.summary ?? `${s.name} en Tropicleta, Tierra Amarilla.`,
        url: canonicalUrl(`/servicios/${s.slug}/`),
        serviceType: c.name,
        provider: { "@id": businessId },
        areaServed: workshopAreas,
        ...(s.price && !s.priceFrom ? { offers: {
          "@type": "Offer",
          "@id": canonicalUrl(`/servicios/${s.slug}/#oferta`),
          price: s.price,
          priceCurrency: "CLP",
          url: canonicalUrl(`/servicios/${s.slug}/`),
          offeredBy: { "@id": businessId },
        } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: canonicalUrl("/") },
          { "@type": "ListItem", position: 2, name: "Servicios", item: canonicalUrl("/servicios/") },
          { "@type": "ListItem", position: 3, name: s.name, item: canonicalUrl(`/servicios/${s.slug}/`) },
        ],
      },
    ],
  };

  const includes = s.includes.length
    ? s.includes
    : ["Diagnóstico gratuito antes de empezar", "Garantía de 2 semanas", "Atención con coordinación previa"];

  return (
    <section className="tp-hero tp-page-hero">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="tp-shell" style={{ position: "relative", zIndex: 1 }}>
        <nav className="tp-breadcrumb" aria-label="Ruta">
          <Link href="/">Inicio</Link><span>/</span>
          <Link href="/servicios/">Servicios</Link>
          <span>/</span>
          <Link href={`/servicios/#${c.slug}`}>{c.name}</Link>
        </nav>

        <div className="tp-two-col">
          <div>
            <span className="tp-kicker">{c.name}</span>
            <h1 className="tp-display">{s.name}</h1>
            <p className="tp-muted">Servicio en nuestro taller de Tierra Amarilla. Retiro y entrega en Copiapó y Paipote, previa coordinación. <Link href="/contacto/">Consulta ubicación y cobertura</Link>.</p>
            {s.summary && <p className="tp-hero-copy">{s.summary}</p>}
            {s.description && (
              <div className="tp-muted" style={{ whiteSpace: "pre-line", marginBottom: 24, maxWidth: 650 }}>
                {s.description}
              </div>
            )}
            <ul className="tp-check-list">
              {includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <aside className="tp-panel tp-panel-accent">
            <div className="tp-trust-label">Precio</div>
            <div className="tp-price" style={{ fontSize: 48, margin: "6px 0 10px" }}>
              {s.price ? `${s.priceFrom ? "Desde " : ""}${formatCLP(s.price)}` : "A cotizar"}
            </div>
            {s.duration && <p className="tp-muted tp-small">Tiempo estimado: {s.duration}</p>}
            <p className="tp-muted tp-small">
              Confirma alcance y disponibilidad al coordinar. Los repuestos o trabajos adicionales no indicados en la ficha se cotizan aparte.
            </p>
            <div className="tp-stack" style={{ marginTop: 18 }}>
              <Link className="tp-btn tp-btn-primary tp-btn-block" href={`/servicios/?servicio=${s.slug}`}>
                Agregar a mi cotización
              </Link>

            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
