/**
 * Datos de contacto publicados. El taller atiende previa coordinación.
 */
export const site = {
  name: "Tropicleta",
  domain: "tropicleta.com",
  location: "Tierra Amarilla · Región de Atacama",
  address: "Carlos Condell 105, Tierra Amarilla",
  streetAddress: "Carlos Condell 105",
  addressLocality: "Tierra Amarilla",
  addressRegion: "Atacama",
  mapUrl: "https://www.google.com/maps?cid=16614543370593599727",
  addressNote: "Carlos Condell 105, Tierra Amarilla. Atención con coordinación previa.",
  whatsappNumber: "56976614443",
  whatsappDisplay: "+56 9 7661 4443",
  coverage: ["Tierra Amarilla", "Paipote", "Copiapó"],
  email: "hola@tropicleta.com",
  hours: [
    { days: "Atención del taller", time: "Con coordinación previa" },
    { days: "Retiro de bicicletas", time: "Tierra Amarilla, Paipote y Copiapó, previa coordinación" },
  ],
  socials: [
    { name: "Instagram", href: "https://instagram.com/tropicleta" },
    { name: "Facebook", href: "https://www.facebook.com/profile.php?id=100094616691669" },
    { name: "TikTok", href: "https://www.tiktok.com/@tropicleta" },
    { name: "YouTube", href: "https://www.youtube.com/@tropicleta" },
  ],
} as const;

export const nav = [
  { href: "/servicios/", label: "Taller" },
  { href: "/tienda/", label: "Tienda" },
  { href: "/recomendados/", label: "Recomendados" },
  { href: "/eventos/", label: "Taller móvil" },
  { href: "/extras/", label: "Extras" },
  { href: "/nosotros/", label: "Nosotros" },
  { href: "/contacto/", label: "Contacto" },
] as const;

export const footerLinks = {
  taller: [
    { href: "/servicios/", label: "Taller" },
    { href: "/taller-bicicletas-copiapo/", label: "Taller para Copiapó" },
    { href: "/eventos/", label: "Taller móvil para eventos" },
    { href: "/consejos/", label: "Consejos" },
    { href: "/biometria/", label: "Revisar altura de sillín" },
    { href: "/calculador-sag/", label: "Calculador de SAG" },
    { href: "/nosotros/", label: "Nosotros" },
  ],
  ayuda: [
    { href: "/preguntas-frecuentes/", label: "Preguntas frecuentes" },
    { href: "/mi-orden/", label: "Seguimiento de compra" },
    { href: "/garantia/", label: "Garantía" },
    { href: "/envios-y-devoluciones/", label: "Envíos y devoluciones" },
    { href: "/terminos/", label: "Términos y condiciones" },
    { href: "/privacidad/", label: "Privacidad" },
  ],
};
