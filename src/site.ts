// Shared site data. Imported by the app (src/App.tsx) and by the build (vite.config.ts),
// so page titles, descriptions and business details stay in one place.

/**
 * Your live website address, without a trailing slash, e.g. 'https://www.cuppaconsult.com'.
 * When set, the build adds canonical links, absolute social-preview URLs and a sitemap.xml.
 */
export const SITE_URL = ''

/** Your business email. When set, it appears on the Contact page and footer, and the form can send by email. */
export const CONTACT_EMAIL = 'info@cuppaconsult.com'

export const BUSINESS = {
  name: 'Cuppa Consult & Trading',
  phone: '+254755970772',
  phoneDisplay: '+254 755 970 772',
  whatsapp: 'https://wa.me/254755970772',
  instagram: 'https://www.instagram.com/cuppa_consult/',
  instagramHandle: '@Cuppa_consult',
  city: 'Nairobi',
  country: 'Kenya',
  countryCode: 'KE',
}

export const services = [
  { id: 'cafe', icon: 'shop', name: 'Café Consultancy & Setup', description: 'Concept development, business planning, coffee station design, equipment selection, and operational preparation.', detail: 'Turn your café concept into a workable operation. We help you plan the space, choose the right equipment, and prepare your team and workflows for opening day.', list: ['Café concept and business planning', 'Coffee station layout and workflow design', 'Equipment selection and opening-readiness support'], alt: 'A contemporary café with a warm timber counter' },
  { id: 'training', icon: 'cup', name: 'Coffee & Beverage Training', description: 'Professional barista training, espresso techniques, milk steaming, latte art, brewing methods, and beverage standards.', detail: 'Build confidence behind the bar with practical coaching tailored to your menu, equipment, and team’s skill level.', list: ['Hands-on espresso extraction and grinder calibration', 'Milk texturing, latte art, and brewing methods', 'Beverage standards and staff assessment'], alt: 'Two baristas working together at an espresso station' },
  { id: 'menu', icon: 'file', name: 'Menu Engineering & Development', description: 'Menu creation, recipe standardisation, food and beverage costing, pricing, and profitability analysis.', detail: 'Create a menu your team can deliver consistently and your customers want to return for. We consider prep time, ingredient costs, and pricing alongside flavour.', list: ['Menu development and recipe specifications', 'Portion standards and food and beverage costing', 'Pricing and profitability analysis'], alt: 'A selection of drinks and ingredients beside a recipe notebook' },
  { id: 'operations', icon: 'settings', name: 'Hospitality Operations Management', description: 'Staff development, operational assessments, inventory management, service standards, and cost control.', detail: 'Identify what slows your operation down and put clearer systems in place for stock, service, and staff development.', list: ['Operational assessment and staff development', 'Inventory routines and cost controls', 'Service standards and operating procedures'], alt: 'Two hospitality team leads reviewing their café operations' },
  { id: 'equipment', icon: 'machine', name: 'Coffee Equipment & Machinery Supply', description: 'Espresso machines, grinders, brewing equipment, accessories, installation coordination, and technical guidance.', detail: 'Choose equipment suited to your menu, daily volume, and available space, with guidance on installation and how your team will use it.', list: ['Equipment requirements and selection guidance', 'Supply and installation coordination', 'User training and routine care guidance'], alt: 'Commercial espresso machine and grinders on a café counter' },
  { id: 'growth', icon: 'trend', name: 'Coffee Business Development', description: 'Business growth strategies, supplier sourcing, quality control, business planning, and operational improvement.', detail: 'Plan your next stage of growth around what your business and team can deliver. We help you find better suppliers, protect product quality, and prioritise improvements.', list: ['Growth planning and business review', 'Supplier sourcing and quality controls', 'Prioritised operational improvement plan'], alt: 'Two professionals discussing coffee business strategy' },
]

const brand = BUSINESS.name
export const DEFAULT_TITLE = `${brand} | Coffee & Hospitality Consultancy, Nairobi, Kenya`
export const DEFAULT_DESCRIPTION = 'Coffee consultancy, barista training, equipment supply and hospitality management for cafés, restaurants and hotels. Based in Nairobi, Kenya, serving businesses across the region.'

export type PageMeta = { path: string; title: string; description: string }

/** Every page the site serves. The build writes one HTML file per entry. */
export const pages: PageMeta[] = [
  { path: '/', title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  { path: '/about', title: `About Us | ${brand}`, description: 'Cuppa Consult & Trading helps cafés, restaurants, hotels and food and beverage businesses establish, improve and grow successful coffee operations.' },
  { path: '/services', title: `Services | ${brand}`, description: 'Café setup, barista training, menu engineering, hospitality operations, coffee equipment supply and business development.' },
  ...services.map(s => ({ path: `/services/${s.id}`, title: `${s.name} | ${brand}`, description: s.description })),
  { path: '/training', title: `Barista Training | ${brand}`, description: 'Practical, hands-on barista and beverage training for café teams, hospitality staff and aspiring baristas: espresso, milk, latte art and brewing.' },
  { path: '/equipment', title: `Coffee Equipment & Machinery | ${brand}`, description: 'Commercial espresso machines, grinders, brewing equipment and accessories, selected for your menu, space and volume, with installation coordination and training.' },
  { path: '/contact', title: `Contact Us | ${brand}`, description: 'Tell us about your coffee or hospitality business. Reach Cuppa Consult & Trading by WhatsApp, phone or email.' },
  { path: '/privacy', title: `Privacy Policy | ${brand}`, description: 'How Cuppa Consult & Trading handles the details you share when you contact us.' },
]

export const notFoundMeta: PageMeta = { path: '/404', title: `Page Not Found | ${brand}`, description: DEFAULT_DESCRIPTION }

export function metaFor(path: string): PageMeta | undefined {
  return pages.find(p => p.path === path)
}

/** schema.org data for search engines (rendered as JSON-LD in every page head). */
export function structuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: brand,
    description: DEFAULT_DESCRIPTION,
    ...(SITE_URL ? { url: SITE_URL, image: `${SITE_URL}/og-image.jpg`, logo: `${SITE_URL}/favicon.png` } : {}),
    telephone: BUSINESS.phone,
    ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
    address: { '@type': 'PostalAddress', addressLocality: BUSINESS.city, addressCountry: BUSINESS.countryCode },
    areaServed: [{ '@type': 'Country', name: 'Kenya' }, { '@type': 'Place', name: 'East Africa' }],
    sameAs: [BUSINESS.instagram],
    knowsLanguage: ['en'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Coffee & hospitality services',
      itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.description } })),
    },
  }
}
