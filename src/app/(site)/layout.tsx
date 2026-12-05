import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { businessId, localBusinessJsonLd, websiteId } from "@/lib/local-business";
import { JsonLd } from "@/components/JsonLd";
import { canonicalUrl } from "@/lib/seo";
import { site } from "@/data/site";
import { VisitTracker } from "@/components/VisitTracker";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <VisitTracker />
      <JsonLd data={localBusinessJsonLd()} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": websiteId,
        url: canonicalUrl("/"),
        name: site.name,
        inLanguage: "es-CL",
        publisher: { "@id": businessId },
      }} />
      <a className="skip-link" href="#content">
        Ir al contenido principal
      </a>
      <Header />
      <main id="content">{children}</main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
    </CartProvider>
  );
}
