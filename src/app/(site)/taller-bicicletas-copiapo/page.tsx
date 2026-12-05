import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { site } from "@/data/site";
import { formatCLP } from "@/lib/format";
import { businessId, websiteId } from "@/lib/local-business";
import { getServiceCatalog } from "@/lib/queries";
import { breadcrumbJsonLd, canonicalUrl, pageMetadata } from "@/lib/seo";
import { oneWayPrices, pickupPrices } from "@/lib/service-quote";

const path = "/taller-bicicletas-copiapo/";
const title = "Taller de bicicletas para Copiapó";
const description = "Cotiza la mantención o reparación de tu bicicleta con retiro y entrega en Copiapó y Paipote. Revisa precios y tarifas. Taller en Tierra Amarilla, con diagnóstico gratuito.";
const featured = [
  "mantencion-completa",
  "mantencion-basica",
  "ajuste-frenos-cambios",
  "servicio-basico-horquilla",
  "servicio-completo-horquilla",
  "servicio-amortiguador",
  "pinchazo-scooter",
  "frenos-scooter",
];

export const metadata = pageMetadata(path, `${title} con retiro a domicilio`, description);
export const dynamic = "force-dynamic";

export default async function CopiapoWorkshopPage() {
  const catalog = await getServiceCatalog().catch(() => []);
  const published = new Map(catalog.flatMap(category => category.services.map(service => [service.slug, service] as const)));
  const services = featured.flatMap(slug => {
    const service = published.get(slug);
    return service ? [service] : [];
  });
  const fullService = published.get("mantencion-completa");
  const offers = services.filter(service => service.price && !service.priceFrom).map(service => ({
    "@type": "Offer",
    "@id": canonicalUrl(`/servicios/${service.slug}/#oferta`),
    price: service.price,
    priceCurrency: "CLP",
    offeredBy: { "@id": businessId },
    url: canonicalUrl(`/servicios/${service.slug}/`),
    itemOffered: {
      "@type": "Service",
      "@id": canonicalUrl(`/servicios/${service.slug}/#servicio`),
      name: service.name,
    },
  }));
  const crumbs = [{ name: "Inicio", path: "/" }, { name: title, path }];
  const catalogId = canonicalUrl(path + "#precios");
  const priceLabel = (price: number | null, priceFrom: boolean) =>
    price ? `${priceFrom ? "Desde " : ""}${formatCLP(price)}` : "A cotizar";

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": canonicalUrl(path + "#pagina"),
            url: canonicalUrl(path),
            name: title,
            description,
            inLanguage: "es-CL",
            isPartOf: { "@id": websiteId },
            about: { "@id": businessId },
            ...(offers.length > 0 ? { mainEntity: { "@id": catalogId } } : {}),
          },
          breadcrumbJsonLd(crumbs),
          ...(offers.length > 0 ? [{
            "@type": "OfferCatalog",
            "@id": catalogId,
            name: "Precios publicados de servicios seleccionados",
            itemListElement: offers,
          }] : []),
        ],
      }} />
      <PageHero kicker="Tierra Amarilla · Región de Atacama" title={title}
        intro={<>Tropicleta repara y mantiene bicicletas en {site.address}. Si estás en Copiapó o Paipote, puedes coordinar retiro y entrega de tu bicicleta a domicilio. El diagnóstico es gratuito y confirmamos el presupuesto antes de trabajar.</>}>
        <Link className="tp-btn tp-btn-primary" href="/servicios/">Cotizar y solicitar hora</Link>
        <Link className="tp-btn tp-btn-secondary" href="/contacto/">Ubicación y contacto</Link>
      </PageHero>

      <section className="tp-section">
        <div className="tp-shell tp-stack">
          <nav className="tp-breadcrumb" aria-label="Ruta">
            <Link href="/">Inicio</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
          </nav>
          <h2>¿Cuánto cuesta una mantención de bicicleta?</h2>
          <p>{fullService?.price
            ? <>La mantención completa cuesta <strong>{priceLabel(fullService.price, fullService.priceFrom)} CLP</strong>. {fullService.summary}</>
            : <>Consulta el valor de la mantención completa en el <Link href="/servicios/">cotizador del taller</Link>.</>} Los repuestos y trabajos adicionales se cotizan según diagnóstico. El primer servicio tiene un 10% de descuento en servicios, con transporte y repuestos por separado.</p>
          {services.length > 0 && <div className="tp-table-wrap">
            <table className="tp-table" id="precios">
              <caption>Precios publicados de servicios seleccionados en pesos chilenos</caption>
              <thead><tr><th scope="col">Servicio</th><th scope="col">Precio</th></tr></thead>
              <tbody>{services.map(service => <tr key={service.slug}>
                <th scope="row"><Link href={`/servicios/${service.slug}/`}>{service.name}</Link></th>
                <td>{priceLabel(service.price, service.priceFrom)}</td>
              </tr>)}</tbody>
            </table>
          </div>}

          <h2>¿Cómo funciona el retiro y la entrega a domicilio?</h2>
          <p>Elige tus servicios en el cotizador y, antes de enviar la solicitud, selecciona retiro, entrega o ambos. Indica tu sector para que el taller pueda confirmar la cobertura y coordinar el traslado. Si estás en otro sector de la provincia de Copiapó, <Link href="/contacto/">consulta disponibilidad</Link>.</p>
          <div className="tp-table-wrap">
            <table className="tp-table">
              <caption>Tarifas de transporte de bicicletas en pesos chilenos</caption>
              <thead><tr><th scope="col">Sector</th><th scope="col">Un trayecto</th><th scope="col">Retiro y entrega</th></tr></thead>
              <tbody>{site.coverage.map(city => <tr key={city}>
                <th scope="row">{city}</th><td>{formatCLP(oneWayPrices[city])}</td><td>{formatCLP(pickupPrices[city])}</td>
              </tr>)}</tbody>
            </table>
          </div>
          {fullService && fullService.price !== null && fullService.price > 0 && !fullService.priceFrom && (
            <p>Ejemplo en Copiapó. Una mantención completa de {formatCLP(fullService.price)} más retiro y entrega de {formatCLP(pickupPrices["Copiapó"])} suma <strong>{formatCLP(fullService.price + pickupPrices["Copiapó"])}</strong>. Es un estimado en pesos chilenos antes de descuentos, repuestos y trabajos adicionales. El taller confirma el presupuesto tras el diagnóstico.</p>
          )}

          <h2>¿Dónde puedo mantener una suspensión MTB en Atacama?</h2>
          <p>En el taller Tropicleta de Tierra Amarilla puedes cotizar servicio de botellas, mantención de horquilla de aire o servicio de amortiguador trasero. Indica la marca, el modelo y qué síntomas notas para que el taller confirme el alcance y la disponibilidad de repuestos. Para aprender a medir el hundimiento inicial de la suspensión, usa la <Link href="/calculador-sag/">guía de SAG y rebote</Link>.</p>

          <h2>¿Dónde puedo reparar un scooter eléctrico si vivo en Copiapó?</h2>
          <p>Tropicleta recibe scooters eléctricos en Tierra Amarilla con coordinación previa. Puedes cotizar el cambio de cámara o el ajuste de frenos. Comparte el modelo y el síntoma antes de llevarlo para confirmar si podemos atender la falla.</p>

          <h2>¿Qué garantía tiene el trabajo?</h2>
          <p>La mano de obra tiene dos semanas de garantía. Revisa las <Link href="/garantia/">condiciones de garantía</Link> y conoce el <Link href="/nosotros/">taller de Tierra Amarilla</Link>. Puedes ver comentarios de clientes en el <Link href="/">inicio</Link>.</p>
        </div>
      </section>
    </>
  );
}
