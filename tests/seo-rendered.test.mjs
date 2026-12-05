import assert from "node:assert/strict";

// Run against a local production server: SEO_TEST_URL=http://localhost:3108
const origin = process.env.SEO_TEST_URL ?? "http://localhost:3108";
const canonicalOrigin = (process.env.SEO_CANONICAL_URL ?? "https://www.tropicleta.com").replace(/\/$/, "");
async function page(path) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, path);
  return response.text();
}
function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));
}
const home = await page("/");
assert.equal([...home.matchAll(/<h1\b/g)].length, 1);
assert.match(home, /Taller de bicicletas/);
assert.ok(home.includes(`<link rel="canonical" href="${canonicalOrigin}/"`), "Homepage canonical matches configured public origin");
assert.ok(jsonLd(home).some(data => data.hasMap === "https://www.google.com/maps?cid=16614543370593599727"));

const catalog = await page("/servicios/");
const links = [...catalog.matchAll(/href="(\/servicios\/[^/"?#]+\/)"/g)].map(match => match[1]);
assert.ok(links.length > 0, "Service detail pages need crawlable HTML links");
const serviceHtml = await page(links[0]);
const graph = jsonLd(serviceHtml).flatMap(data => data["@graph"] ?? []);
assert.ok(graph.some(data => data["@type"] === "Service" && data.provider["@id"] === `${canonicalOrigin}/#taller`));
assert.ok(graph.some(data => data["@type"] === "BreadcrumbList" && data.itemListElement.length === 3));

const article = await page("/consejos/cuidar-la-cadena/");
assert.ok(jsonLd(article).some(data => data["@type"] === "Article" && data.mainEntityOfPage === `${canonicalOrigin}/consejos/cuidar-la-cadena/`));
const sitemap = await page("/sitemap.xml");
assert.ok(sitemap.includes(`${canonicalOrigin}/consejos/cuidar-la-cadena/`));
const localPath = "/taller-bicicletas-copiapo/";
const local = await page(localPath);
assert.equal([...local.matchAll(/<h1\b/g)].length, 1);
assert.match(local, /Carlos Condell 105, Tierra Amarilla/);
assert.match(local, /<title>[^<]*Copiapó con retiro a domicilio[^<]*<\/title>/);
assert.ok(local.includes(`<link rel="canonical" href="${canonicalOrigin}${localPath}"`));
assert.ok((await page(localPath + "?utm_source=chatgpt.com")).includes(`<link rel="canonical" href="${canonicalOrigin}${localPath}"`));
assert.ok(local.includes('property="og:url"') && local.includes('name="twitter:card"'));
const faq = await page("/preguntas-frecuentes/");
for (const existingPage of [home, catalog, faq]) {
  assert.ok(!existingPage.includes(`href="${localPath}"`), "Existing pages must retain their original navigation");
}
assert.ok(sitemap.includes(`${canonicalOrigin}${localPath}`) && !sitemap.includes("/checkout/"));
const localGraph = jsonLd(local).flatMap(data => data["@graph"] ?? []);
assert.ok(localGraph.some(node => node["@type"] === "WebPage" && node.about["@id"] === `${canonicalOrigin}/#taller`));
const offers = localGraph.find(node => node["@type"] === "OfferCatalog").itemListElement;
assert.ok(offers.length > 0);
const fullMaintenance = offers.find(offer => new URL(offer.url).pathname === "/servicios/mantencion-completa/");
if (fullMaintenance) {
  assert.match(local, /Ejemplo en Copiapó/);
  const transport = local.match(/<th scope="row">Copiapó<\/th><td>[^<]+<\/td><td>([^<]+)<\/td>/);
  assert.ok(transport, "The displayed round-trip rate for Copiapó is available");
  const total = fullMaintenance.price + Number(transport[1].replace(/\D/g, ""));
  assert.ok(local.includes(`<strong>${new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP" }).format(total)}</strong>`));
} else {
  assert.doesNotMatch(local, /Ejemplo en Copiapó/);
}
for (const offer of offers) {
  assert.equal(offer.priceCurrency, "CLP");
  const offerPath = new URL(offer.url).pathname;
  assert.ok(local.includes(`href="${offerPath}"`));
  const detailGraph = jsonLd(await page(offerPath)).flatMap(data => data["@graph"] ?? []);
  const service = detailGraph.find(node => node["@id"] === offer.itemOffered["@id"]);
  assert.equal(service.offers.price, offer.price);
}
const robots = await page("/robots.txt");
assert.match(robots, /Sitemap: https:\/\/www\.tropicleta\.com\/sitemap\.xml/);
assert.match(robots, /User-Agent: Googlebot\s+User-Agent: Bingbot\s+Allow: \/\s+Disallow: \/admin\//);
assert.match(robots, /User-Agent: \*[\s\S]*Disallow: \/checkout\//);
assert.equal((await fetch(new URL("/seo-not-found/", origin))).status, 404);
assert.match(await page("/carrito/"), /name="robots" content="noindex/);
assert.match(await page("/checkout/"), /name="robots" content="noindex/);
console.log("PASS: rendered metadata, business identity, crawlable service links, service breadcrumbs, article and sitemap");
