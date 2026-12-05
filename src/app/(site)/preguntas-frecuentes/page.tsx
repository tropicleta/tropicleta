import { canonicalUrl } from "@/lib/seo";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { faqs } from "@/data/faq";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: canonicalUrl("/preguntas-frecuentes/") },
  title: "Preguntas frecuentes",
  description: "Resolvemos tus dudas sobre el taller, retiro a domicilio, garantía y compras en Tropicleta.",
};

export default function FaqPage() {
  const groups = [...new Set(faqs.map((f) => f.group))];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": canonicalUrl("/preguntas-frecuentes/#pagina"),
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero kicker="Ayuda" title="Preguntas" highlight="frecuentes." intro="Lo que más nos preguntan. Si no encuentras tu respuesta, escríbenos.">

      </PageHero>
      <section className="tp-section">
        <div className="tp-shell" style={{ maxWidth: 860 }}>
          <p>Si estás en Copiapó o Paipote, consulta <Link href="/taller-bicicletas-copiapo/">precios del taller y tarifas de retiro y entrega</Link>.</p>
          {groups.map((g) => (
            <div key={g} style={{ marginBottom: 34 }}>
              <h2 className="tp-display tp-category-heading">{g}</h2>
              <div className="tp-faq">
                {faqs
                  .filter((f) => f.group === g)
                  .map((f) => (
                    <details key={f.q}>
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
