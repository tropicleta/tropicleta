import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { BookingForm } from "@/components/forms/BookingForm";
import { getServiceCatalog, getQuoteVehicles } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata("/servicios/", "Taller de bicicletas y cotización en Tierra Amarilla", "Cotiza mantención, frenos, suspensión y ruedas en Tropicleta. Reparamos bicicletas y scooters eléctricos en Tierra Amarilla, con retiro de bicicletas en Copiapó y Paipote.");
export default async function ServiciosPage({ searchParams }: { searchParams: Promise<{ servicio?: string;vehiculo?:string;categoria?:string }> }) {
  const { servicio,vehiculo,categoria } = await searchParams;
  const [categories, vehicles] = await Promise.all([getServiceCatalog(), getQuoteVehicles()]);
  const catalog = categories.map(c => ({ slug: c.slug, name: c.name, services: c.services.map(s => ({slug: s.slug, name: s.name, summary: s.summary, price: s.price, priceFrom: s.priceFrom, requiresDoubleSuspension:s.requiresDoubleSuspension, excludesDoubleSuspension:s.excludesDoubleSuspension, removed:s.removed, kind: s.kind, components: s.components, vehicles: s.vehicles, individuallySelectable: s.individuallySelectable, active: s.active})) }));
  const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
  return <><section className="tp-hero tp-page-hero tp-services-hero"><div className="tp-shell" style={{position:"relative",zIndex:1}}><span className="tp-kicker">Taller Tropicleta</span><h1 className="tp-display">Taller.</h1><p className="tp-hero-copy">Elige lo que necesita tu bici o scooter, revisa cómo se suma cada servicio y envía tu cotización. Atendemos en Carlos Condell 105, Tierra Amarilla, con retiro y entrega en Copiapó y Paipote. Si quieres, solicita tu hora en el mismo lugar.</p></div></section><section className="tp-section tp-services-section"><div className="tp-shell">
    <BookingForm key={[servicio,vehiculo,categoria].filter(Boolean).join("|") || "cotizacion"} vehicles={vehicles} catalog={catalog} preselected={servicio} initialVehicleSlug={vehiculo} initialCategory={catalog.some(c=>c.slug===categoria)?categoria:undefined} minDate={tomorrow} /></div></section>
    <section className="tp-section"><div className="tp-shell">
      <h2>Retiro y entrega para Copiapó y Paipote</h2>
      <p>Consulta los servicios, precios y tarifas por sector en nuestra <Link href="/taller-bicicletas-copiapo/">guía del taller para Copiapó</Link>.</p>
    </div></section>
    </>;
}
