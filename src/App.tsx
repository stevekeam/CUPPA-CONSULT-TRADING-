import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { BUSINESS, CONTACT_EMAIL, DEFAULT_DESCRIPTION, metaFor, notFoundMeta, pages, services } from './site'
import { buildCsv, calculate, CAPITAL_USES, DEFAULT_INPUTS, kes, kesShort, months, num, pct, REVENUE_STREAMS, type ModelInputs } from './model'
import HomePage from './pages/Home'
import AboutPage from './pages/About'
import ServicesPage from './pages/Services'
import TrainingPage from './pages/Training'
import EquipmentPage from './pages/Equipment'
import ContactPage from './pages/Contact'
import BusinessModelPage from './pages/BusinessModel'
import PrivacyPage from './pages/Privacy'
import NotFoundPage from './pages/NotFound'

const strengths = [
  ['award', 'Industry Expertise', 'Practical knowledge of coffee preparation and hospitality operations.'],
  ['sliders', 'Tailored Solutions', 'Services designed around each client’s specific needs.'],
  ['shield', 'Quality & Consistency', 'Emphasis on standardised recipes, preparation methods, and service delivery.'],
  ['trend', 'Business-Focused Thinking', 'Attention to costs, productivity, customer satisfaction, and profitability.'],
  ['cup', 'Practical Training', 'Hands-on learning designed to improve staff confidence and performance.'],
  ['people', 'End-to-End Support', 'Assistance from initial concept and setup through training and ongoing operational improvement.'],
]
const process = [
  ['Assessment', 'Understanding the client’s needs, challenges, and business objectives.'],
  ['Planning', 'Developing practical strategies and clear implementation plans.'],
  ['Training', 'Equipping teams with the skills and knowledge required to perform effectively.'],
  ['Implementation', 'Supporting the introduction of systems, standards, menus, and operational improvements.'],
  ['Evaluation', 'Reviewing performance and recommending further improvements.'],
]
const overview = [
  'Cuppa Consult & Trading is a coffee and hospitality solutions company dedicated to helping cafés, restaurants, hotels, and other food and beverage businesses establish, improve, and grow successful operations.',
  'We combine practical industry experience, technical coffee expertise, and hospitality management knowledge to deliver tailored solutions that support business efficiency, product quality, customer satisfaction, and profitability.',
  'From new café setup to staff training, menu development, coffee equipment supply, and operational improvement, we partner with our clients to transform their ideas into well-structured and professionally managed businesses.',
]
const clients = [
  ['shop', 'Independent cafés and specialty coffee shops'],
  ['people', 'Restaurants, hotels, and resorts'],
  ['cup', 'Bakeries, juice bars, and dessert businesses'],
  ['machine', 'Corporate offices and institutional coffee stations'],
  ['trend', 'Coffee entrepreneurs and investors'],
  ['award', 'Event coffee service providers'],
  ['file', 'Businesses planning to enter the coffee and hospitality industry'],
]
const training = [
  ['people', 'Professional barista training', 'Build confidence, organise the coffee station, and practise an efficient service routine.'],
  ['machine', 'Espresso preparation & extraction', 'Learn to dial in the grinder and adjust dose, yield, and extraction to taste.'],
  ['cup', 'Milk steaming & latte art', 'Practise milk texture, temperature control, and repeatable pouring techniques.'],
  ['settings', 'Coffee brewing methods & coffee knowledge', 'Explore brewing variables, recipes, and how to evaluate the finished cup.'],
  ['shield', 'Beverage preparation standards', 'Set clear preparation and presentation standards for every shift.'],
  ['file', 'Recipe development', 'Create documented recipes your team can reproduce at service pace.'],
  ['award', 'Staff assessment & coaching', 'Identify skill gaps and agree practical next steps with each team member.'],
]
const equipment = [
  ['machine', 'Commercial espresso machines', 'Select for expected drink volume, available space, and your coffee bar workflow.'],
  ['settings', 'Coffee grinders', 'Find a grinder suited to your espresso or filter programme and daily demand.'],
  ['cup', 'Coffee brewing equipment', 'Plan a brewing setup that suits your menu and service style.'],
  ['sliders', 'Accessories', 'Complete your station with practical tools for preparation, cleaning, and service.'],
  ['people', 'Installation & user training', 'We coordinate installation and train your team to use the equipment correctly.'],
  ['shield', 'Maintenance & troubleshooting', 'Preventive maintenance guidance and troubleshooting support to keep your equipment running.'],
]
const paths: Record<string, string> = {
  arrow: 'M4 12h15m-6-6 6 6-6 6', diagonal: 'M6 18 18 6M7 6h11v11', chevron: 'm6 9 6 6 6-6',
  cup: 'M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm13 1h2a2 2 0 1 1 0 4h-2M3 21h17M8 6V3m4 3V2',
  shop: 'M4 10v10h16V10M3 9l2-5h14l2 5v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0H3Zm7 11v-5h4v5',
  file: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8Zm-2-5h4l.6 2.2 2 .9 2-.9 2 3.5-1.5 1.7v2.2l1.5 1.7-2 3.5-2-.9-2 .9L14 21h-4l-.6-2.2-2-.9-2 .9-2-3.5 1.5-1.7v-2.2L3.4 9.7l2-3.5 2 .9 2-.9z',
  machine: 'M3 20h18M4 20V5h16v15M4 10h16M8 10v3m8-3v3m-6 4h4M8 7.5h.1m3 0h.1',
  trend: 'm3 17 6-6 4 4 7-9m-5 0h5v5',
  award: 'M12 3a6 6 0 1 0 0 12 6 6 0 1 0 0-12Zm-4 11-2 7 6-3 6 3-2-7m-6-5 1 1 3-3',
  sliders: 'M5 3v6m0 4v8m7-18v10m0 4v4m7-18v3m0 4v11M3 9h4v4H3zm7 4h4v4h-4zm7-7h4v4h-4z',
  shield: 'M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6zM9 12l2 2 4-4',
  people: 'M9 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8Zm-7 8v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m1-16a4 4 0 0 1 0 8m2 2a4 4 0 0 1 3 4v2',
  pin: 'M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  phone: 'M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z',
  chat: 'M4 19l1-4a8 8 0 1 1 4 4zM9 9c0 2 2 4 4 4l1-1',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm8 9a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm1-5h.1',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  menu: 'M4 6h16M4 12h16M4 18h16', close: 'm6 6 12 12M18 6 6 18',
  check: 'm5 12 4 4L19 6',
}
const { whatsapp, instagram: social } = BUSINESS
const email = (import.meta.env.VITE_CONTACT_EMAIL?.trim() || CONTACT_EMAIL).trim()
const nav = [['Home', '/'], ['About Us', '/about'], ['Services', '/services'], ['Business Model', '/business-model'], ['Training', '/training'], ['Equipment', '/equipment'], ['Contact', '/contact']]
const enquiry = (service: string) => `/contact?service=${encodeURIComponent(service)}`
const knownPaths = new Set(pages.map(p => p.path))

// Intrinsic sizes (prevent layout shift) and smaller variants for phones.
const imageInfo: Record<string, { w: number; h: number; srcSet?: string; sizes?: string }> = {
  hero: { w: 1536, h: 864, srcSet: '/images/hero-768.webp 768w, /images/hero-1024.webp 1024w, /images/hero.webp 1536w', sizes: '100vw' },
  about: { w: 1050, h: 788, srcSet: '/images/about-640.webp 640w, /images/about.webp 1050w', sizes: '(max-width: 700px) 100vw, 50vw' },
}

function Icon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name]} /></svg>
}
function Btn({ to, children, tone = 'gold', external = false, icon = 'arrow' }: { to: string; children: ReactNode; tone?: string; external?: boolean; icon?: string }) {
  return <a className={`btn btn-${tone}`} href={to} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{children}<Icon name={icon} size={17} /></a>
}
function Label({ children }: { children: ReactNode }) {
  return <div className="eyebrow"><span />{children}</div>
}
function Photo({ id, alt, className = '', priority = false }: { id: string; alt: string; className?: string; priority?: boolean }) {
  const [missing, setMissing] = useState(false)
  const info = imageInfo[id] ?? { w: 512, h: 432 }
  return <div className={`photo ${className}`}>{missing ? <div role="img" aria-label={alt} className="image-fallback"><Icon name="cup" size={42} /></div> : <img src={`/images/${id}.webp`} srcSet={info.srcSet} sizes={info.sizes} width={info.w} height={info.h} alt={alt} decoding="async" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} onError={() => setMissing(true)} />}</div>
}
function Brand() {
  return <a href="/" className="brand" aria-label="Cuppa Consult & Trading home"><span className="brand-mark"><Icon name="cup" size={25} /></span><span><strong>CUPPA</strong><small>CONSULT &amp; TRADING</small></span></a>
}
function Header({ page, route }: { page: string; route: string }) {
  const [menu, setMenu] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)
  useEffect(() => { setMenu(false); setDropdown(false) }, [route])
  // Compact header once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  // Desktop: open the services dropdown on hover (click and keyboard still work everywhere).
  const canHover = () => window.matchMedia('(hover: hover) and (min-width: 901px)').matches
  const hoverOpen = (e: ReactPointerEvent) => { if (e.pointerType !== 'mouse' || !canHover()) return; window.clearTimeout(hoverTimer.current); setDropdown(true) }
  const hoverClose = (e: ReactPointerEvent) => { if (e.pointerType !== 'mouse' || !canHover()) return; hoverTimer.current = window.setTimeout(() => setDropdown(false), 180) }
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])
  // Mobile menu: close on a tap outside the header, and stop the page scrolling behind it.
  useEffect(() => {
    if (!menu) return
    const outside = (e: PointerEvent) => { if (!headerRef.current?.contains(e.target as Node)) { setMenu(false); setDropdown(false) } }
    const compact = window.matchMedia('(max-width: 900px)').matches
    if (compact) document.body.style.overflow = 'hidden'
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('pointerdown', outside); document.body.style.overflow = '' }
  }, [menu])
  const close = () => { setMenu(false); setDropdown(false) }
  return <header ref={headerRef} className={`site-header ${scrolled ? 'is-scrolled' : ''}`} onKeyDown={e => {
    if (e.key !== 'Escape') return
    if (dropdown) { setDropdown(false); document.getElementById('services-toggle')?.focus() }
    else if (menu) { setMenu(false); document.getElementById('nav-toggle')?.focus() }
  }}>
    <div className="wrap header-inner">
      <Brand />
      <button id="nav-toggle" className="menu-toggle" type="button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} /></button>
      <nav id="main-nav" aria-label="Main navigation" className={`nav ${menu ? 'nav-open' : ''}`}>
        {nav.map(([name, to]) => to === '/services'
          ? <div className="nav-services" key={to} onPointerEnter={hoverOpen} onPointerLeave={hoverClose} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropdown(false) }}>
            <a href={to} onClick={close} aria-current={page === to ? 'page' : undefined}>{name}</a>
            <button id="services-toggle" type="button" aria-label="Toggle service links" aria-expanded={dropdown} aria-controls="service-nav" onClick={() => setDropdown(!dropdown)}><Icon name="chevron" size={15} /></button>
            {dropdown && <div className="dropdown" id="service-nav">{services.map(s => <a key={s.id} href={`/services/${s.id}`} onClick={close}>{s.name}</a>)}</div>}
          </div>
          : <a key={to} href={to} onClick={close} aria-current={page === to ? 'page' : undefined}>{name}</a>)}
        <div className="mobile-cta"><Btn to="/contact" tone="dark">Get a Consultation</Btn></div>
      </nav>
      <div className="desktop-cta"><Btn to="/contact" tone="dark" icon="diagonal">Get a Consultation</Btn></div>
    </div>
  </header>
}
function SectionTitle({ label, title, text, centered = false }: { label: string; title: string; text?: string; centered?: boolean }) {
  return <div className={`section-title ${centered ? 'centered' : ''}`}><Label>{label}</Label><h2>{title}</h2>{text && <p>{text}</p>}</div>
}
function Overview({ about = false }: { about?: boolean }) {
  return <section className="section warm"><div className="wrap split">
    <div className="overview-image"><Photo id="about" alt="A Kenyan coffee professional at a specialty café counter" /><span className="photo-label"><Icon name="pin" size={16} /> NAIROBI, KENYA</span></div>
    <div>
      <SectionTitle label="About Cuppa" title="Your Vision. Our Expertise. Better Coffee Businesses." />
      <div className="body-copy">{overview.map(p => <p key={p}>{p}</p>)}</div>
      {!about && <a className="text-link" href="/about">Get to Know Cuppa <Icon name="arrow" size={18} /></a>}
    </div>
  </div></section>
}
function ServiceCards() {
  return <section className="section"><div className="wrap">
    <SectionTitle label="What We Do" title="Comprehensive Solutions for Coffee & Hospitality Businesses." text="Everything you need to establish, operate, and grow a successful coffee business." centered />
    <div className="card-grid">{services.map((s, i) => <article className="service-card" key={s.id}>
      <Photo id={s.id} alt={s.alt} />
      <div className="card-content"><span className="card-index">SERVICE / 0{i + 1}</span><h3>{s.name}</h3><p>{s.description}</p><a className="text-link" href={`/services/${s.id}`} aria-label={`Explore ${s.name}`}>Explore Service <Icon name="arrow" size={16} /></a></div>
    </article>)}</div>
  </div></section>
}
function Features({ items, className = '' }: { items: string[][]; className?: string }) {
  return <div className={`feature-grid ${className}`}>{items.map(([icon, title, desc]) => <article key={title} className="feature"><span className="feature-icon"><Icon name={icon} /></span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div>
}
function Clients({ warm = false }: { warm?: boolean }) {
  return <section className={`section ${warm ? 'warm' : 'bordered'}`}><div className="wrap">
    <SectionTitle label="Who We Work With" title="Our Target Clients" text="We support new and established businesses across the coffee and hospitality industry." centered />
    <ul className="client-grid">{clients.map(([icon, name]) => <li key={name}><span className="feature-icon"><Icon name={icon} /></span>{name}</li>)}</ul>
  </div></section>
}
function Closing() {
  return <section className="closing"><div className="wrap closing-inner"><div><Label>Work with us</Label><h2>Ready to Build a Better Coffee Business?</h2><p>Whether you're opening a new café, upgrading your equipment, or improving your hospitality operations, Cuppa is ready to help.</p></div><Btn to="/contact">Let’s Talk Business</Btn><Icon name="cup" className="closing-art" size={285} /></div></section>
}
function Promo({ variant }: { variant: 'training' | 'equipment' }) {
  const isTraining = variant === 'training'
  return <section className={`section ${isTraining ? 'warm' : ''}`}><div className={`wrap split ${isTraining ? 'reverse' : ''}`}>
    <Photo id={variant} alt={services.find(s => s.id === variant)!.alt} />
    <div><SectionTitle label={isTraining ? 'Barista Training' : 'Equipment & Machinery'} title={isTraining ? 'Develop Skills. Perfect Every Cup.' : 'The Right Equipment Makes All the Difference.'} text={isTraining ? 'Equip your team with professional coffee preparation skills through practical, hands-on training designed to improve confidence, consistency, and service quality.' : 'Access quality coffee equipment and machinery selected to meet your business requirements. We support equipment selection, installation coordination, and user training.'} /><Btn to={`/${variant}`} tone="dark">{isTraining ? 'Explore Our Training' : 'Explore Equipment'}</Btn></div>
  </div></section>
}
export function Home() {
  return <>
    <section className="hero">
      <Photo id="hero" alt="A Kenyan barista preparing espresso at a Nairobi coffee bar" priority />
      <div className="hero-wash" />
      <div className="wrap hero-inner">
        <Label>Your Partner in Coffee &amp; Hospitality Solutions</Label>
        <h1>Building Better<br className="desktop-break" /> Coffee &amp; Hospitality<br className="desktop-break" /> <em>Businesses.</em></h1>
        <p>From café setup and professional barista training to equipment supply and hospitality management, we provide the expertise and solutions that help your business thrive.</p>
        <div className="actions"><Btn to="/services">Explore Our Services</Btn><Btn to="/contact" tone="outline" icon="diagonal">Book a Consultation</Btn></div>
      </div>
      <div className="wrap hero-location"><span><Icon name="pin" size={15} /> NAIROBI, KENYA</span></div>
    </section>
    <div className="specialties"><div className="wrap specialty-grid">
      {([['shop', 'Café Consultancy', '/services/cafe'], ['cup', 'Barista Training', '/training'], ['machine', 'Equipment Supply', '/equipment'], ['people', 'Hospitality Management', '/services/operations']]).map(([icon, text, to]) => <a key={text} href={to}><Icon name={icon} size={23} /><span>{text}</span></a>)}
    </div></div>
    <Overview />
    <ServiceCards />
    <section className="section warm"><div className="wrap"><SectionTitle label="Why Choose Cuppa?" title="More Than Coffee. We Build Successful Businesses." centered /><Features items={strengths} /></div></section>
    <Clients />
    <section className="section bordered"><div className="wrap"><SectionTitle label="Our Approach" title="A Practical Approach to Lasting Success." centered /><ol className="process">{process.map(([title, text], i) => <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></div></section>
    <Promo variant="training" /><Promo variant="equipment" /><Closing />
  </>
}
function PageHero({ label, title, text, image, children }: { label: string; title: string; text?: string; image?: string; children?: ReactNode }) {
  return <section className={`page-hero ${image ? 'has-photo' : ''}`}><div className="wrap page-hero-inner">
    <div><Label>{label}</Label><h1>{title}</h1>{text && <p>{text}</p>}{children && <div className="actions">{children}</div>}</div>
    {image && <Photo id={image} alt={services.find(s => s.id === image)?.alt ?? 'Coffee professionals at work in Nairobi'} priority />}
  </div></section>
}
export function About() {
  return <><PageHero label="About Cuppa" title="Passionate About Coffee. Committed to Business Excellence." text="Coffee Solutions Made Easy. Professional consultancy rooted in Nairobi, Kenya." image="operations" /><Overview about />
    <section className="section"><div className="wrap"><SectionTitle label="What Drives Us" title="How We Support Our Clients" centered /><Features items={[
      ['trend', 'Our Vision', 'To become a trusted and leading provider of coffee and hospitality solutions in Kenya and across the region, recognised for excellence, innovation, and sustainable business growth.'],
      ['people', 'Our Mission', 'To empower coffee and hospitality businesses with the knowledge, equipment, skills, and professional support they need to deliver exceptional customer experiences and achieve long-term success.'],
      ['shield', 'Our Commitment', 'We are committed to helping our clients build strong coffee brands, improve operational standards, develop skilled teams, and create memorable customer experiences. Our goal is not simply to provide a service, but to build lasting partnerships that contribute to our clients’ success.'],
    ]} /></div></section><Clients warm /><Closing /></>
}
export function Services() {
  return <><PageHero label="Our Services" title="Comprehensive Solutions for Coffee & Hospitality Businesses." text="Everything you need to establish, operate, and grow a successful coffee business." image="cafe" />
    <div className="service-jumps"><div className="wrap">{services.map((s, i) => <a key={s.id} href={`/services/${s.id}`}><span>0{i + 1}</span> {s.name}</a>)}</div></div>
    {services.map((s, i) => <section className={`section ${i % 2 === 0 ? 'warm' : ''}`} id={`service-${s.id}`} tabIndex={-1} key={s.id}><div className={`wrap split ${i % 2 ? 'reverse' : ''}`}>
      <Photo id={s.id} alt={s.alt} /><div><SectionTitle label={`Service 0${i + 1}`} title={s.name} text={s.detail} /><ul className="checklist">{s.list.map(item => <li key={item}><Icon name="check" size={18} />{item}</li>)}</ul><Btn to={enquiry(s.name)} tone="dark">Request a Consultation</Btn></div>
    </div></section>)}<Closing /></>
}
export function Training() {
  return <><PageHero label="Professional Barista Training" title="Develop Skills. Perfect Every Cup." text="Practical, hands-on coffee training for café teams, hospitality staff, and aspiring baristas." image="training"><Btn to={enquiry(services[1].name)}>Enquire About Training</Btn></PageHero>
    <section className="section warm"><div className="wrap"><SectionTitle label="Training Programme" title="From Espresso Extraction to Beverage Standards" text="We tailor the training to your equipment, menu, and team’s experience." centered /><Features items={training} /></div></section>
    <section className="section"><div className="wrap split"><Photo id="about" alt="A barista practising cup preparation at a coffee station" /><div><SectionTitle label="Hands-on Coaching" title="Coffee Skills Your Team Can Use on Shift" text="Your team practises on professional equipment, gets feedback as they work, and leaves with recipes and routines to use on shift." /><Btn to={enquiry(services[1].name)} tone="dark">Enquire About Training</Btn></div></div></section><Closing /></>
}
export function Equipment() {
  return <><PageHero label="Equipment & Machinery" title="The Right Equipment Makes All the Difference." text="Professional coffee equipment and machinery selected for your menu, space, and service needs." image="equipment"><Btn to={enquiry(services[4].name)}>Request Equipment Consultation</Btn></PageHero>
    <section className="section warm"><div className="wrap"><SectionTitle label="Equipment Categories" title="What You Need Behind the Counter" centered /><Features items={equipment} /></div></section>
    <section className="section"><div className="wrap split"><Photo id="cafe" alt="Professional coffee equipment installed on a café counter" /><div><SectionTitle label="Equipment Consultation" title="A Setup That Fits Your Business" text="We recommend equipment based on your menu, budget, expected demand, and available space. We also help coordinate installation and train your team to use and care for the equipment." /><Btn to={enquiry(services[4].name)} tone="dark">Request Equipment Consultation</Btn></div></div></section><Closing /></>
}
/* ---------------------------------------------------------------------------
   Interactive business model. Every starting figure is quoted from the
   "Coffee Company Business Plan"; the plan itself is cited next to each number.
   --------------------------------------------------------------------------- */

const allocationColours = ['#d9a45f', '#c98f47', '#b97d38', '#a66c2f', '#945d28', '#7f4d23', '#6b3f1f', '#57331b', '#3b2418']

const streamIcons = ['cup', 'shop', 'award', 'file', 'trend', 'machine']

const businessAreas = [
  ['machine', 'Sourcing & roasting', 'Direct sourcing from farmers and cooperatives, with specialty roasting for retail, wholesale and export.'],
  ['shop', 'Tuk-tuk coffee bar', 'Espresso-based drinks, brewed coffee and specialty beverages, plus desserts and pastries.'],
  ['award', 'Event mobile bar', 'Weddings, corporate events, exhibitions and festivals served on site.'],
  ['trend', 'Export', 'Green and roasted coffee, private label roasting and international distributor partnerships.'],
]

const rollout = [
  ['Month 1–2', 'Registration, sourcing and brand development'],
  ['Month 3', 'Equipment purchase and tuk-tuk build'],
  ['Month 4', 'Roasting trials and supplier agreements'],
  ['Month 5', 'Soft launch of the mobile bar'],
  ['Month 6', 'Event partnerships and export onboarding'],
]

const risks = [
  ['Coffee price fluctuations', 'Green coffee is a traded commodity; sourcing contracts and stock cover are the plan’s protection.'],
  ['Regulatory & export compliance', 'Export licensing and certifications are funded inside the startup capital.'],
  ['Equipment downtime', 'A single roasting and espresso setup means a breakdown stops revenue.'],
  ['Seasonal event demand', 'Event work is uneven, so daily cup sales carry the cash flow.'],
]

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'warn' }) {
  return <div className={`model-stat ${tone === 'warn' ? 'is-warn' : ''}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    {sub && <small>{sub}</small>}
  </div>
}

function Slider({ id, label, value, min, max, step, onChange, display, compact = false }: {
  id: string; label: string; value: number; min: number; max: number; step: number
  onChange: (value: number) => void; display: string; compact?: boolean
}) {
  return <div className={`model-control ${compact ? 'is-compact' : ''}`}>
    <div className="model-control-head">
      <label htmlFor={id}>{label}</label>
      <span className="model-value">{display}</span>
    </div>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} aria-valuetext={display} />
  </div>
}

export function BusinessModel() {
  const [inputs, setInputs] = useState<ModelInputs>(DEFAULT_INPUTS)
  const m = useMemo(() => calculate(inputs), [inputs])

  function set<K extends keyof ModelInputs>(key: K, value: ModelInputs[K]) {
    setInputs(current => ({ ...current, [key]: value }))
  }
  const setShare = (index: number, share: number) => setInputs(current => {
    // Shares always add up to 100%: raising one item shrinks the others in proportion.
    const next = [...current.allocation]
    next[index] = Math.min(100, Math.max(0, share))
    const others = next.reduce((sum, n, i) => (i === index ? sum : sum + n), 0)
    const room = 100 - next[index]
    if (others > room && others > 0) for (let i = 0; i < next.length; i++) if (i !== index) next[i] = (next[i] * room) / others
    return { ...current, allocation: next }
  })
  const splitEvenly = () => setInputs(current => ({ ...current, allocation: CAPITAL_USES.map(() => 100 / CAPITAL_USES.length) }))
  const clearAllocation = () => setInputs(current => ({ ...current, allocation: CAPITAL_USES.map(() => 0) }))
  const download = () => {
    const blob = new Blob([buildCsv(m)], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'cuppa-coffee-model.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const unitsLabel = `${inputs.units} unit${inputs.units === 1 ? '' : 's'}`
  const mixShare = Math.min(1, Math.max(0, m.mobileShare))
  const rampPeak = Math.max(...m.ramp.map(r => r.monthly), 1)
  const allocationTotal = m.allocations.reduce((sum, a) => sum + a.amount, 0)

  const rows: [string, string, string, boolean?][] = [
    ['Selling price per cup', kes(inputs.pricePerCup), 'Plan §12.2'],
    ['Cost per cup', kes(inputs.costPerCup), 'Plan §12.2'],
    ['Gross profit per cup', kes(m.grossPerCup), 'Price − cost'],
    ['Cups sold per day', `${num(inputs.cupsPerDay)} cups`, 'Plan §12.2'],
    ['Revenue per day', kes(m.dailyRevenue), 'Cups × price'],
    ['Revenue per unit per month', kes(m.monthlyMobile / Math.max(1, inputs.units)), `${inputs.daysPerMonth} days`],
    ['Mobile bar per month', kes(m.monthlyMobile), `${unitsLabel} × plan §12.2`, true],
    ['Other five streams', kes(m.otherChannels), 'Plan §12.3 blended − mobile bar'],
    ['Blended monthly revenue', kes(m.blendedTotal), 'Plan §12.3', true],
    ['Annual mobile revenue', kes(m.annualMobile), 'Monthly × 12'],
  ]

  return <>
    <PageHero label="Business Model" title="A Scalable Mobile & Export Coffee Company." text="Sourcing, roasting and serving high-volume coffee from a tuk-tuk mobile bar, alongside events, wholesale and export. Explore the numbers behind the plan.">
      <Btn to="/contact">Discuss the Model</Btn><Btn to="/services" tone="outline" icon="diagonal">Our Services</Btn>
    </PageHero>

    <section className="section"><div className="wrap">
      <SectionTitle label="Interactive Model" title="Run the Numbers Yourself." text="Every starting figure comes from the business plan. Move a control and the model recalculates instantly; each line is annotated with where it comes from." />
      <div className="model-layout">
        <aside className="model-panel" aria-label="Model assumptions">
          <h2>Assumptions</h2>
          <div className="model-group">
            <h3>Mobile coffee bar</h3>
            <Slider id="model-price" label="Selling price per cup" value={inputs.pricePerCup} min={100} max={600} step={10} onChange={v => set('pricePerCup', v)} display={kes(inputs.pricePerCup)} />
            <Slider id="model-cost" label="Cost per cup" value={inputs.costPerCup} min={20} max={400} step={5} onChange={v => set('costPerCup', v)} display={kes(inputs.costPerCup)} />
            <Slider id="model-cups" label="Cups sold per day" value={inputs.cupsPerDay} min={0} max={500} step={10} onChange={v => set('cupsPerDay', v)} display={`${num(inputs.cupsPerDay)} cups`} />
            <Slider id="model-days" label="Operating days per month" value={inputs.daysPerMonth} min={20} max={31} step={1} onChange={v => set('daysPerMonth', v)} display={`${inputs.daysPerMonth} days`} />
            <Slider id="model-units" label="Mobile units" value={inputs.units} min={1} max={6} step={1} onChange={v => set('units', v)} display={unitsLabel} />
          </div>
          <div className="model-group">
            <h3>Revenue &amp; capital</h3>
            <Slider id="model-blend" label="Blended monthly revenue" value={inputs.blendedMonthly} min={500000} max={5000000} step={50000} onChange={v => set('blendedMonthly', v)} display={kesShort(inputs.blendedMonthly)} />
            <Slider id="model-capital" label="Startup capital" value={inputs.startupCapital} min={5000000} max={100000000} step={1000000} onChange={v => set('startupCapital', v)} display={kesShort(inputs.startupCapital)} />
            <Slider id="model-target" label="Target monthly revenue" value={inputs.targetMonthly} min={5000000} max={50000000} step={500000} onChange={v => set('targetMonthly', v)} display={kesShort(inputs.targetMonthly)} />
            <Slider id="model-years" label="Years to reach it" value={inputs.targetYears} min={1} max={5} step={1} onChange={v => set('targetYears', v)} display={`${inputs.targetYears} year${inputs.targetYears === 1 ? '' : 's'}`} />
          </div>
          <div className="model-actions">
            <button type="button" className="btn btn-dark" onClick={download}>Download CSV</button>
            <button type="button" className="btn btn-quiet" onClick={() => setInputs(DEFAULT_INPUTS)}>Reset to the plan</button>
          </div>
        </aside>

        <div className="model-results">
          <div className="model-stats">
            <Stat label="Startup capital" value={kesShort(inputs.startupCapital)} sub="Plan §12.1" />
            <Stat label="Revenue per day" value={kes(m.dailyRevenue)} sub={`${num(inputs.cupsPerDay)} cups at ${kes(inputs.pricePerCup)}`} />
            <Stat label="Mobile bar / month" value={kesShort(m.monthlyMobile)} sub={`${unitsLabel}, ${inputs.daysPerMonth} days`} />
            <Stat label="Gross profit / month" value={kesShort(m.monthlyGross)} sub={`${pct(m.grossMargin, 0)} margin per cup`} tone={m.grossPerCup < 0 ? 'warn' : undefined} />
          </div>

          {m.grossPerCup <= 0 && <p className="model-warning" role="status">Cost per cup is at or above the selling price, so the mobile bar makes no gross profit. Raise the price or cut the cost per cup.</p>}
          {m.shortfall && <p className="model-warning" role="status">The mobile bar alone is now earning {kesShort(m.monthlyMobile)} a month, more than the {kesShort(inputs.blendedMonthly)} blended total in the plan. Either the other streams are not counted or the blended figure needs raising.</p>}

          <table className="model-table">
            <caption>How the monthly figures build up</caption>
            <thead><tr><th scope="col">Line</th><th scope="col">Amount</th><th scope="col">Where it comes from</th></tr></thead>
            <tbody>{rows.map(([line, value, source, highlight]) => <tr key={line} className={highlight ? 'is-key' : undefined}>
              <th scope="row">{line}</th><td>{value}</td><td>{source}</td>
            </tr>)}</tbody>
          </table>

          <div className="model-ratios">
            <Stat label="Gross-profit payback" value={months(m.paybackMonths)} sub="Startup capital ÷ monthly gross profit" />
            <Stat label="Mobile share of blended" value={pct(m.mobileShare)} sub="Plan §12.3" tone={m.mobileShare > 1 ? 'warn' : undefined} />
            <Stat label="Annual mobile revenue" value={kesShort(m.annualMobile)} sub="Before operating costs" />
            <Stat label="Growth needed" value={pct(m.cagr, 0)} sub={`a year to reach ${kesShort(inputs.targetMonthly)}`} />
          </div>
        </div>
      </div>
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="Revenue Streams" title="Six Ways the Business Earns." text="The plan names six streams but only puts amounts on two of them: the mobile bar and the blended monthly total. The five others are shown as the difference." />
      <div className="model-mix">
        <div className="mix-bar" role="img" aria-label={`Mobile bar ${pct(mixShare)} of blended revenue, other streams ${pct(1 - mixShare)}`}>
          <span style={{ width: `${mixShare * 100}%`, background: '#c58b45' }} />
          <span style={{ width: `${(1 - mixShare) * 100}%`, background: '#3b2418' }} />
        </div>
        <div className="mix-legend">
          <span><i style={{ background: '#c58b45' }} />Mobile bar — {kes(m.monthlyMobile)} a month</span>
          <span><i style={{ background: '#3b2418' }} />Other five streams — {kes(Math.max(0, m.otherChannels))} a month</span>
        </div>
      </div>
      <ul className="stream-grid">{REVENUE_STREAMS.map((stream, index) => <li key={stream.name} className={stream.priced ? 'is-priced' : undefined}>
        <span className="feature-icon"><Icon name={streamIcons[index]} /></span>
        <div><h3>{stream.name}</h3><p>{stream.note}</p>{stream.priced && <strong>{kesShort(m.monthlyMobile)} a month</strong>}</div>
      </li>)}</ul>
    </div></section>

    <section className="section"><div className="wrap">
      <SectionTitle label="Startup Capital" title="Where the Capital Goes." text="The plan lists nine uses for the startup capital but no amounts. It starts from an equal split, so set the mix that matches your own build." />
      <div className="model-allocation">
        <div className="alloc-controls">
          {CAPITAL_USES.map((use, index) => <Slider key={use} id={`alloc-${index}`} label={use} value={inputs.allocation[index]} min={0} max={40} step={0.5} onChange={v => setShare(index, v)} display={`${inputs.allocation[index].toFixed(1)}%`} compact />)}
          <div className="model-actions">
            <button type="button" className="btn btn-quiet" onClick={splitEvenly}>Split evenly</button>
            <button type="button" className="btn btn-quiet" onClick={clearAllocation}>Clear</button>
          </div>
        </div>
        <div className="alloc-view">
          <div className="alloc-bar" role="img" aria-label={`Allocation of ${kes(inputs.startupCapital)}`}>
            {m.allocations.map((a, index) => a.amount > 0 ? <span key={a.label} style={{ width: `${(a.amount / Math.max(1, inputs.startupCapital)) * 100}%`, background: allocationColours[index] }} title={`${a.label}: ${kes(a.amount)}`} /> : null)}
            {m.unallocated > 1 && <span className="is-unallocated" style={{ width: `${(m.unallocated / Math.max(1, inputs.startupCapital)) * 100}%` }} title={`Unallocated: ${kes(m.unallocated)}`} />}
          </div>
          <table className="model-table is-compact">
            <thead><tr><th scope="col">Use of capital</th><th scope="col">Share</th><th scope="col">Amount</th></tr></thead>
            <tbody>{m.allocations.map((a, index) => <tr key={a.label}>
              <th scope="row"><i className="alloc-dot" style={{ background: allocationColours[index] }} />{a.label}</th>
              <td>{a.pct.toFixed(1)}%</td>
              <td>{kes(a.amount)}</td>
            </tr>)}
            <tr className="is-key"><th scope="row">Allocated</th><td>{pct(allocationTotal / Math.max(1, inputs.startupCapital), 1)}</td><td>{kes(allocationTotal)}</td></tr>
            <tr><th scope="row">Unallocated</th><td>{pct(m.unallocated / Math.max(1, inputs.startupCapital), 1)}</td><td>{kes(m.unallocated)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="Growth Plan" title={`From ${kesShort(inputs.blendedMonthly)} to ${kesShort(inputs.targetMonthly)} a Month.`} text="The plan sets a three-year target. The bars below show the monthly revenue path that target implies, compounding at a steady rate." />
      <div className="ramp">
        <div className="ramp-chart" role="img" aria-label={`Monthly revenue rising from ${kesShort(inputs.blendedMonthly)} to ${kesShort(inputs.targetMonthly)} over ${inputs.targetYears} years`}>
          {m.ramp.map(point => <div className="ramp-row" key={point.year}>
            <span className="ramp-year">{point.year === 0 ? 'Today' : `Year ${point.year}`}</span>
            <span className="ramp-track"><span className="ramp-fill" style={{ width: `${(point.monthly / rampPeak) * 100}%`, background: point.year === 0 ? '#3b2418' : '#c58b45' }} /></span>
            <span className="ramp-value">{kesShort(point.monthly)}</span>
          </div>)}
        </div>
        <table className="model-table is-compact">
          <thead><tr><th scope="col">Year</th><th scope="col">Monthly revenue</th><th scope="col">Annual revenue</th><th scope="col">vs today</th></tr></thead>
          <tbody>{m.ramp.map(point => <tr key={point.year}>
            <th scope="row">{point.year === 0 ? 'Today' : `Year ${point.year}`}</th>
            <td>{kes(point.monthly)}</td>
            <td>{kes(point.monthly * 12)}</td>
            <td>{point.year === 0 ? '—' : `${(point.monthly / Math.max(1, inputs.blendedMonthly)).toFixed(1)}×`}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="model-note">Reaching {kesShort(inputs.targetMonthly)} in {inputs.targetYears} year{inputs.targetYears === 1 ? '' : 's'} means growing {pct(m.cagr, 0)} a year, every year. The plan lists the drivers: more mobile units, a bigger event portfolio, wholesale roasting accounts, export contracts, equipment distribution and retail presence.</p>
    </div></section>

    <section className="section"><div className="wrap">
      <SectionTitle label="The Plan Behind the Model" title="Four Business Areas, One Cash Engine." text="Coffee cup sales carry the daily cash flow; events, wholesale, export and equipment spread the risk." centered />
      <Features items={businessAreas} className="is-four" />
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="Rollout & Risk" title="Six Months to a Trading Business." />
      <div className="split">
        <ol className="model-timeline">{rollout.map(([when, what]) => <li key={when}><span>{when}</span><p>{what}</p></li>)}</ol>
        <div>
          <h3 className="model-subhead">Key risks in the plan</h3>
          <ul className="model-risks">{risks.map(([risk, note]) => <li key={risk}><strong>{risk}</strong><span>{note}</span></li>)}</ul>
          <h3 className="model-subhead">The team it assumes</h3>
          <ul className="team-list">{['Founder / Director', 'Head roaster', 'Barista team', 'Sales & partnerships', 'Logistics / export coordinator'].map(role => <li key={role}><Icon name="people" size={17} />{role}</li>)}</ul>
        </div>
      </div>
    </div></section>

    <Closing />
  </>
}

export function Contact({ preselect }: { preselect: string }) {
  const [draft, setDraft] = useState('')
  const [emailOpened, setEmailOpened] = useState(false)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const details = [...data].filter(([, value]) => String(value).trim()).map(([field, value]) => `${field}: ${value}`).join('\n')
    const message = `Hello Cuppa Consult & Trading,\n\nI'd like to discuss a consultation.\n\n${details}`
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    if (via === 'email' && email) {
      const name = String(data.get('Full Name') ?? '').trim()
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Consultation enquiry${name ? ` from ${name}` : ''}`)}&body=${encodeURIComponent(message)}`
      setEmailOpened(true)
      setDraft('')
    } else {
      setDraft(`${whatsapp}?text=${encodeURIComponent(message)}`)
      setEmailOpened(false)
    }
  }
  return <><PageHero label="Contact Us" title="Let’s Build Something Great Together." text="Tell us about your coffee or hospitality business and discover how Cuppa can help you move forward." />
    <section className="section warm"><div className="wrap contact-layout">
      <div><SectionTitle label="Get in Touch" title="Talk to Cuppa" /><div className="contact-list">
        <a href={`tel:${BUSINESS.phone}`}><Icon name="phone" /> <span><strong>Phone / WhatsApp</strong>{BUSINESS.phoneDisplay}</span></a>
        {email && <a href={`mailto:${email}`}><Icon name="mail" /><span><strong>Email</strong>{email}</span></a>}
        <a href={social} target="_blank" rel="noopener noreferrer"><Icon name="instagram" /><span><strong>Social Media</strong>{BUSINESS.instagramHandle}</span></a>
        <div><Icon name="pin" /><span><strong>Location</strong>{BUSINESS.city}, {BUSINESS.country}</span></div>
      </div><Btn to={whatsapp} external tone="dark" icon="chat">Chat on WhatsApp</Btn></div>
      <form className="contact-form" onSubmit={submit} onChange={() => { if (draft) setDraft(''); if (emailOpened) setEmailOpened(false) }}>
        <h2>Tell Us About Your Business</h2>
        <p>{email ? 'We’ll turn your details into a WhatsApp message or an email, whichever you prefer.' : 'We’ll turn your details into a WhatsApp message.'} Nothing is sent until you send it yourself.</p>
        <p className="required-note"><span aria-hidden="true">*</span> Required field</p>
        <div className="fields">
          <label>Full Name <span aria-hidden="true">*</span><input autoComplete="name" name="Full Name" required placeholder="Your name" /></label>
          <label>Business Name<input autoComplete="organization" name="Business Name" placeholder="Your business" /></label>
          <label>Email Address <span aria-hidden="true">*</span><input autoComplete="email" type="email" name="Email Address" required placeholder="you@example.com" /></label>
          <label>Phone Number<input autoComplete="tel" type="tel" name="Phone Number" placeholder="Include country code, e.g. +254…" /></label>
          <label>Country<input autoComplete="country-name" name="Country" placeholder="Where is your business?" /></label>
          <label>Preferred Contact Method<select name="Preferred Contact Method" defaultValue="WhatsApp"><option>WhatsApp</option><option>Email</option><option>Phone call</option></select></label>
          <label className="field-wide">Service of Interest<select name="Service of Interest" defaultValue={services.some(s => s.name === preselect) ? preselect : ''}><option value="">Select a service</option>{services.map(s => <option key={s.id}>{s.name}</option>)}<option>General consultation</option></select></label>
          <label className="field-wide">Message <span aria-hidden="true">*</span><textarea name="Message" required rows={5} placeholder="Tell us about your goals and what you need help with." /></label>
        </div>
        <div className="form-actions">
          <button className="btn btn-dark" type="submit" value="whatsapp">Prepare WhatsApp Message <Icon name="chat" size={17} /></button>
          {email && <button className="btn btn-gold" type="submit" value="email">Send by Email <Icon name="mail" size={17} /></button>}
        </div>
        <p className="form-privacy">By contacting us you agree to our <a href="/privacy">Privacy Policy</a>.</p>
        {draft && <div className="draft"><p role="status">Your message is ready to review and send in WhatsApp.</p><Btn to={draft} external icon="chat">Open WhatsApp</Btn></div>}
        {emailOpened && <div className="draft"><p role="status">Your email app should now open with your message. If it doesn’t, email us at <a href={`mailto:${email}`}>{email}</a>.</p></div>}
      </form>
    </div></section>
    <section className="section"><div className="wrap location"><div className="location-icon"><Icon name="pin" size={55} /></div><div><SectionTitle label="Our Location" title="Based in Nairobi, Kenya" text="Contact us to discuss your project or arrange a consultation." /><Btn to="https://www.google.com/maps/search/?api=1&query=Nairobi%2C%20Kenya" external tone="dark" icon="diagonal">View Nairobi on Maps</Btn></div></div></section>
  </>
}
export function Privacy() {
  return <><PageHero label="Legal" title="Privacy Policy" text="How we handle the details you share when you contact us." />
    <section className="section"><div className="wrap legal">
      <p className="legal-updated">Last updated: 8 December 2026</p>
      <h2>Who we are</h2>
      <p>This website is operated by {BUSINESS.name}, based in {BUSINESS.city}, {BUSINESS.country}. You can reach us by phone or WhatsApp on <a href={`tel:${BUSINESS.phone}`}>{BUSINESS.phoneDisplay}</a>{email && <> or by email at <a href={`mailto:${email}`}>{email}</a></>}.</p>
      <h2>Information you give us</h2>
      <p>Our contact form asks for your name, email address and message, and optionally your business name, phone number, country and the service you are interested in. The form does not send or store anything on our website. It prepares a message that you can review and choose to send to us through WhatsApp{email ? ' or your own email app' : ''}.</p>
      <p>When you send a message through WhatsApp, it is handled by WhatsApp (Meta) under its own privacy policy.</p>
      <h2>How we use it</h2>
      <p>We use the details you send us only to reply to your enquiry and to provide the services you ask about. We do not sell your information or share it with third parties for marketing.</p>
      <h2>How long we keep it</h2>
      <p>We keep enquiry messages only for as long as we need them to respond and to manage any work we carry out for you, or as required by law.</p>
      <h2>Cookies and tracking</h2>
      <p>This website does not use advertising or analytics cookies. Fonts and images are served from this website. Links to WhatsApp, Instagram and Google Maps take you to those services, which have their own privacy policies.</p>
      <h2>Your rights</h2>
      <p>You can ask us to show you, correct or delete the personal information we hold about you by contacting us using the details above. Depending on where you live, for example in Kenya under the Data Protection Act, 2019, or in the EU or UK under the GDPR, you may also have the right to complain to your data protection authority.</p>
    </div></section>
  </>
}
export function NotFound() {
  return <section className="section"><div className="wrap not-found">
    <Label>Error 404</Label>
    <h1>We couldn’t find that page.</h1>
    <p>The link may be out of date, or the page may have moved. Try one of these instead:</p>
    <div className="actions"><Btn to="/" tone="dark">Go to the Homepage</Btn><Btn to="/services">Explore Our Services</Btn><Btn to="/contact" tone="dark" icon="chat">Contact Us</Btn></div>
  </div></section>
}
function Footer() {
  return <footer className="footer"><div className="wrap">
    <div className="footer-grid">
      <div><Brand /><p className="tagline">Coffee Solutions Made Easy.</p><p>Your partner in coffee, consultancy, equipment, and hospitality solutions.</p></div>
      <div><h2>Quick Links</h2>{nav.map(([name, to]) => <a key={to} href={to}>{name}</a>)}</div>
      <div><h2>Our Services</h2>{services.map(s => <a key={s.id} href={`/services/${s.id}`}>{s.name}</a>)}</div>
      <div><h2>Get in Touch</h2><a href={`tel:${BUSINESS.phone}`}><Icon name="phone" size={16} /> {BUSINESS.phoneDisplay}</a><a href={whatsapp} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={16} /> Message us on WhatsApp</a>{email && <a href={`mailto:${email}`}><Icon name="mail" size={16} /> {email}</a>}<p><Icon name="pin" size={16} /> {BUSINESS.city}, {BUSINESS.country}</p><a href={social} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={16} /> {BUSINESS.instagramHandle}</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} {BUSINESS.name}. All Rights Reserved.</span><a href="/privacy">Privacy Policy</a></div>
  </div></footer>
}
/** Floating WhatsApp button (tablet/desktop) and a sticky action bar (phones). */
function QuickContact({ page }: { page: string }) {
  return <>
    <a className="wa-float" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp"><Icon name="chat" size={28} /></a>
    <nav className="mobile-bar" aria-label="Quick contact">
      <a className="btn btn-dark" href={whatsapp} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} />WhatsApp</a>
      {page === '/contact'
        ? <a className="btn btn-gold" href={`tel:${BUSINESS.phone}`}><Icon name="phone" size={18} />Call Us</a>
        : <a className="btn btn-gold" href="/contact">Book a Consultation</a>}
    </nav>
  </>
}

// Elements that fade up as they scroll into view.
const revealSelector = '.section-title, .service-card, .feature, .process li, .client-grid li, .split > .photo, .overview-image, .checklist, .contact-list, .contact-form, .location, .closing-inner > div, .legal, .not-found'
function useScrollReveal(key: string) {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })
    for (const el of document.querySelectorAll<HTMLElement>(revealSelector)) {
      if (el.classList.contains('is-visible') || el.closest('.hero, .page-hero')) continue
      // Stagger items that sit side by side in a grid.
      const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.matches(revealSelector)) : []
      el.style.setProperty('--reveal-delay', `${Math.min(Math.max(siblings.indexOf(el), 0), 5) * 70}ms`)
      el.classList.add('reveal')
      observer.observe(el)
    }
    return () => observer.disconnect()
  }, [key])
}

function readRoute() {
  // Old links used hash routes (/#/about); move them to the real address.
  if (window.location.hash.startsWith('#/')) window.history.replaceState(null, '', window.location.hash.slice(1))
  return window.location.pathname + window.location.search
}
function setHeadTag(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value)
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const update = () => setRoute(readRoute())
    // Handle internal links in the app instead of reloading the page.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.hash && url.pathname === window.location.pathname && url.search === window.location.search) return
      e.preventDefault()
      window.history.pushState(null, '', url.pathname + url.search + url.hash)
      update()
    }
    window.addEventListener('popstate', update)
    document.addEventListener('click', onClick)
    return () => { window.removeEventListener('popstate', update); document.removeEventListener('click', onClick) }
  }, [])
  const [rawPath, query] = route.split('?')
  const path = rawPath.replace(/\/+$/, '') || '/'
  const known = knownPaths.has(path)
  const [, slug, service] = path.split('/')
  const page = known ? `/${slug || ''}` : '/404'
  const preselect = new URLSearchParams(query).get('service') ?? ''
  useEffect(() => {
    const meta = metaFor(path) ?? notFoundMeta
    document.title = meta.title
    setHeadTag('meta[name="description"]', 'content', meta.description || DEFAULT_DESCRIPTION)
    setHeadTag('meta[property="og:title"]', 'content', meta.title)
    setHeadTag('meta[property="og:description"]', 'content', meta.description || DEFAULT_DESCRIPTION)
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) {
      const href = new URL(path, canonical.getAttribute('href') ?? window.location.href).href
      canonical.setAttribute('href', href)
      setHeadTag('meta[property="og:url"]', 'content', href)
    }
    const frame = requestAnimationFrame(() => {
      const target = page === '/services' && service ? document.getElementById(`service-${service}`) : null
      if (target) {
        target.focus({ preventScroll: true })
        target.scrollIntoView({ behavior: 'instant' })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
        if (document.activeElement !== document.body) document.getElementById('main')?.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [route, path, page, service])
  useScrollReveal(route)
  return <><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); document.getElementById('main')?.scrollIntoView() }}>Skip to content</a><Header page={page} route={route} /><main id="main" tabIndex={-1}>
    {page === '/' ? <HomePage /> : page === '/about' ? <AboutPage /> : page === '/services' ? <ServicesPage /> : page === '/business-model' ? <BusinessModelPage /> : page === '/training' ? <TrainingPage /> : page === '/equipment' ? <EquipmentPage /> : page === '/contact' ? <ContactPage key={preselect} preselect={preselect} /> : page === '/privacy' ? <PrivacyPage /> : <NotFoundPage />}
  </main><Footer /><QuickContact page={page} /></>
}
