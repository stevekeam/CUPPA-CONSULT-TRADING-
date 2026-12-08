import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

const services = [
  { id: 'cafe', icon: 'shop', name: 'Café Consultancy & Setup', description: 'Concept development, business planning, coffee station design, equipment selection, and operational preparation.', detail: 'Turn your café concept into a workable operation. We help you plan the space, choose the right equipment, and prepare your team and workflows for opening day.', list: ['Café concept and business planning', 'Coffee station layout and workflow design', 'Equipment selection and opening-readiness support'], alt: 'A contemporary café with a warm timber counter' },
  { id: 'training', icon: 'cup', name: 'Coffee & Beverage Training', description: 'Professional barista training, espresso techniques, milk steaming, latte art, brewing methods, and beverage standards.', detail: 'Build confidence behind the bar with practical coaching tailored to your menu, equipment, and team’s skill level.', list: ['Hands-on espresso extraction and grinder calibration', 'Milk texturing, latte art, and brewing methods', 'Beverage standards and staff assessment'], alt: 'Two baristas working together at an espresso station' },
  { id: 'menu', icon: 'file', name: 'Menu Engineering & Development', description: 'Menu creation, recipe standardisation, food and beverage costing, pricing, and profitability analysis.', detail: 'Create a menu your team can deliver consistently and your customers want to return for. We consider prep time, ingredient costs, and pricing alongside flavour.', list: ['Menu development and recipe specifications', 'Portion standards and food and beverage costing', 'Pricing and profitability analysis'], alt: 'A selection of drinks and ingredients beside a recipe notebook' },
  { id: 'operations', icon: 'settings', name: 'Hospitality Operations Management', description: 'Staff development, operational assessments, inventory management, service standards, and cost control.', detail: 'Identify what slows your operation down and put clearer systems in place for stock, service, and staff development.', list: ['Operational assessment and staff development', 'Inventory routines and cost controls', 'Service standards and operating procedures'], alt: 'Two hospitality team leads reviewing their café operations' },
  { id: 'equipment', icon: 'machine', name: 'Coffee Equipment & Machinery Supply', description: 'Espresso machines, grinders, brewing equipment, accessories, installation coordination, and technical guidance.', detail: 'Choose equipment suited to your menu, daily volume, and available space, with guidance on installation and how your team will use it.', list: ['Equipment requirements and selection guidance', 'Supply and installation coordination', 'User training and routine care guidance'], alt: 'Commercial espresso machine and grinders on a café counter' },
  { id: 'growth', icon: 'trend', name: 'Coffee Business Development', description: 'Business growth strategies, supplier sourcing, quality control, business planning, and operational improvement.', detail: 'Plan your next stage of growth around what your business and team can deliver. We help you find better suppliers, protect product quality, and prioritise improvements.', list: ['Growth planning and business review', 'Supplier sourcing and quality controls', 'Prioritised operational improvement plan'], alt: 'Two professionals discussing coffee business strategy' },
]

const strengths = [
  ['award', 'Industry Expertise', 'Practical experience across specialty coffee and hospitality operations.'],
  ['sliders', 'Tailored Solutions', 'Recommendations shaped by your goals, budget, and team.'],
  ['shield', 'Quality & Consistency', 'Clear standards that help your team deliver reliably on every shift.'],
  ['trend', 'Business-Focused Thinking', 'Advice that considers costs, customer experience, and long-term growth.'],
  ['cup', 'Practical Training', 'Hands-on coaching that your team can put to work behind the bar.'],
  ['people', 'End-to-End Support', 'Guidance from your first planning conversation through implementation.'],
]
const process = [
  ['Assessment', 'Understanding your needs, challenges, and business objectives.'],
  ['Planning', 'Developing practical strategies and implementation plans.'],
  ['Training', 'Equipping your team with the necessary skills and knowledge.'],
  ['Implementation', 'Introducing systems, standards, menus, and operational improvements.'],
  ['Evaluation', 'Reviewing performance and identifying opportunities for improvement.'],
]
const overview = [
  'Cuppa Consult & Trading is a coffee and hospitality solutions company dedicated to helping cafés, restaurants, hotels, and food and beverage businesses establish, improve, and grow successful operations.',
  'We combine practical industry experience, technical coffee expertise, and hospitality management knowledge to deliver tailored solutions that improve efficiency, product quality, customer satisfaction, and profitability.',
]
const training = [
  ['people', 'Professional barista training', 'Build confidence, organise the coffee station, and practise an efficient service routine.'],
  ['machine', 'Espresso preparation & extraction', 'Learn to dial in the grinder and adjust dose, yield, and extraction to taste.'],
  ['cup', 'Milk steaming & latte art', 'Practise milk texture, temperature control, and repeatable pouring techniques.'],
  ['settings', 'Coffee brewing methods', 'Explore brewing variables, recipes, and how to evaluate the finished cup.'],
  ['shield', 'Beverage preparation standards', 'Set clear preparation and presentation standards for every shift.'],
  ['file', 'Recipe development', 'Create documented recipes your team can reproduce at service pace.'],
  ['award', 'Staff assessment & coaching', 'Identify skill gaps and agree practical next steps with each team member.'],
]
const equipment = [
  ['machine', 'Commercial espresso machines', 'Select for expected drink volume, available space, and your coffee bar workflow.'],
  ['settings', 'Coffee grinders', 'Find a grinder suited to your espresso or filter programme and daily demand.'],
  ['cup', 'Coffee brewing equipment', 'Plan a brewing setup that suits your menu and service style.'],
  ['sliders', 'Accessories', 'Complete your station with practical tools for preparation, cleaning, and service.'],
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
const whatsapp = 'https://wa.me/254755970772'
const email = import.meta.env.VITE_CONTACT_EMAIL?.trim()
const social = 'https://www.instagram.com/cuppa_consult/'
const nav = [['Home', '/'], ['About Us', '/about'], ['Services', '/services'], ['Training', '/training'], ['Equipment', '/equipment'], ['Contact', '/contact']]
const img = (id: string) => `/images/${id}.webp`
const enquiry = (service: string) => `/contact?service=${encodeURIComponent(service)}`

function Icon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name]} /></svg>
}
function Btn({ to, children, tone = 'gold', external = false, icon = 'arrow' }: { to: string; children: ReactNode; tone?: string; external?: boolean; icon?: string }) {
  return <a className={`btn btn-${tone}`} href={external ? to : `#${to}`} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{children}<Icon name={icon} size={17} /></a>
}
function Label({ children }: { children: ReactNode }) {
  return <div className="eyebrow"><span />{children}</div>
}
function Photo({ id, alt, className = '', priority = false }: { id: string; alt: string; className?: string; priority?: boolean }) {
  const [missing, setMissing] = useState(false)
  return <div className={`photo ${className}`}>{missing ? <div role="img" aria-label={alt} className="image-fallback"><Icon name="cup" size={42} /></div> : <img src={img(id)} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} onError={() => setMissing(true)} />}</div>
}
function Brand() {
  return <a href="#/" className="brand" aria-label="Cuppa Consult & Trading home"><span className="brand-mark"><Icon name="cup" size={25} /></span><span><strong>CUPPA</strong><small>CONSULT &amp; TRADING</small></span></a>
}
function Header({ page, route }: { page: string; route: string }) {
  const [menu, setMenu] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  useEffect(() => { setMenu(false); setDropdown(false) }, [route])
  const close = () => { setMenu(false); setDropdown(false) }
  return <header className="site-header" onKeyDown={e => {
    if (e.key !== 'Escape') return
    if (dropdown) { setDropdown(false); document.getElementById('services-toggle')?.focus() }
    else if (menu) { setMenu(false); document.getElementById('nav-toggle')?.focus() }
  }}>
    <div className="wrap header-inner">
      <Brand />
      <button id="nav-toggle" className="menu-toggle" type="button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} /></button>
      <nav id="main-nav" aria-label="Main navigation" className={`nav ${menu ? 'nav-open' : ''}`}>
        {nav.map(([name, to]) => to === '/services'
          ? <div className="nav-services" key={to} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropdown(false) }}>
            <a href={`#${to}`} onClick={close} aria-current={page === to ? 'page' : undefined}>{name}</a>
            <button id="services-toggle" type="button" aria-label="Toggle service links" aria-expanded={dropdown} aria-controls="service-nav" onClick={() => setDropdown(!dropdown)}><Icon name="chevron" size={15} /></button>
            {dropdown && <div className="dropdown" id="service-nav">{services.map(s => <a key={s.id} href={`#/services/${s.id}`} onClick={close}>{s.name}</a>)}</div>}
          </div>
          : <a key={to} href={`#${to}`} onClick={close} aria-current={page === to ? 'page' : undefined}>{name}</a>)}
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
      {!about && <a className="text-link" href="#/about">Get to Know Cuppa <Icon name="arrow" size={18} /></a>}
    </div>
  </div></section>
}
function ServiceCards() {
  return <section className="section"><div className="wrap">
    <SectionTitle label="What We Do" title="Comprehensive Solutions for Coffee & Hospitality Businesses." text="Everything you need to establish, operate, and grow a successful coffee business." centered />
    <div className="card-grid">{services.map((s, i) => <article className="service-card" key={s.id}>
      <Photo id={s.id} alt={s.alt} />
      <div className="card-content"><span className="card-index">SERVICE / 0{i + 1}</span><h3>{s.name}</h3><p>{s.description}</p><a className="text-link" href={`#/services/${s.id}`} aria-label={`Explore ${s.name}`}>Explore Service <Icon name="arrow" size={16} /></a></div>
    </article>)}</div>
  </div></section>
}
function Features({ items }: { items: string[][] }) {
  return <div className="feature-grid">{items.map(([icon, title, desc]) => <article key={title} className="feature"><span className="feature-icon"><Icon name={icon} /></span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div>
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
function Home() {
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
      {([['shop', 'Café Consultancy', '/services/cafe'], ['cup', 'Barista Training', '/training'], ['machine', 'Equipment Supply', '/equipment'], ['people', 'Hospitality Management', '/services/operations']]).map(([icon, text, to]) => <a key={text} href={`#${to}`}><Icon name={icon} size={23} /><span>{text}</span></a>)}
    </div></div>
    <Overview />
    <ServiceCards />
    <section className="section warm"><div className="wrap"><SectionTitle label="Why Choose Cuppa?" title="More Than Coffee. We Build Successful Businesses." centered /><Features items={strengths} /></div></section>
    <section className="section"><div className="wrap"><SectionTitle label="Our Approach" title="A Practical Approach to Lasting Success." centered /><ol className="process">{process.map(([title, text], i) => <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></div></section>
    <Promo variant="training" /><Promo variant="equipment" /><Closing />
  </>
}
function PageHero({ label, title, text, image, children }: { label: string; title: string; text?: string; image?: string; children?: ReactNode }) {
  return <section className={`page-hero ${image ? 'has-photo' : ''}`}><div className="wrap page-hero-inner">
    <div><Label>{label}</Label><h1>{title}</h1>{text && <p>{text}</p>}{children && <div className="actions">{children}</div>}</div>
    {image && <Photo id={image} alt={services.find(s => s.id === image)?.alt ?? 'Coffee professionals at work in Nairobi'} priority />}
  </div></section>
}
function About() {
  return <><PageHero label="About Cuppa" title="Passionate About Coffee. Committed to Business Excellence." text="Coffee Solutions Made Easy. Professional consultancy rooted in Nairobi, Kenya." image="operations" /><Overview about />
    <section className="section"><div className="wrap"><SectionTitle label="What Drives Us" title="How We Support Our Clients" centered /><Features items={[
      ['trend', 'Our Vision', 'To become a trusted and leading provider of coffee and hospitality solutions in Kenya and across the region, recognised for excellence, innovation, and sustainable business growth.'],
      ['people', 'Our Mission', 'To empower coffee and hospitality businesses with the knowledge, equipment, skills, and professional support they need to deliver exceptional customer experiences and achieve long-term success.'],
      ['shield', 'Our Commitment', 'We are committed to helping our clients build strong coffee brands, improve operational standards, develop skilled teams, and create memorable customer experiences.'],
    ]} /></div></section><Closing /></>
}
function Services() {
  return <><PageHero label="Our Services" title="Comprehensive Solutions for Coffee & Hospitality Businesses." text="Everything you need to establish, operate, and grow a successful coffee business." image="cafe" />
    <div className="service-jumps"><div className="wrap">{services.map((s, i) => <a key={s.id} href={`#/services/${s.id}`}><span>0{i + 1}</span> {s.name}</a>)}</div></div>
    {services.map((s, i) => <section className={`section ${i % 2 === 0 ? 'warm' : ''}`} id={`service-${s.id}`} tabIndex={-1} key={s.id}><div className={`wrap split ${i % 2 ? 'reverse' : ''}`}>
      <Photo id={s.id} alt={s.alt} /><div><SectionTitle label={`Service 0${i + 1}`} title={s.name} text={s.detail} /><ul className="checklist">{s.list.map(item => <li key={item}><Icon name="check" size={18} />{item}</li>)}</ul><Btn to={enquiry(s.name)} tone="dark">Request a Consultation</Btn></div>
    </div></section>)}<Closing /></>
}
function Training() {
  return <><PageHero label="Professional Barista Training" title="Develop Skills. Perfect Every Cup." text="Practical, hands-on coffee training for café teams, hospitality staff, and aspiring baristas." image="training"><Btn to={enquiry(services[1].name)}>Enquire About Training</Btn></PageHero>
    <section className="section warm"><div className="wrap"><SectionTitle label="Training Programme" title="From Espresso Extraction to Beverage Standards" text="We tailor the training to your equipment, menu, and team’s experience." centered /><Features items={training} /></div></section>
    <section className="section"><div className="wrap split"><Photo id="about" alt="A barista practising cup preparation at a coffee station" /><div><SectionTitle label="Hands-on Coaching" title="Coffee Skills Your Team Can Use on Shift" text="Your team practises on professional equipment, gets feedback as they work, and leaves with recipes and routines to use on shift." /><Btn to={enquiry(services[1].name)} tone="dark">Enquire About Training</Btn></div></div></section><Closing /></>
}
function Equipment() {
  return <><PageHero label="Equipment & Machinery" title="The Right Equipment Makes All the Difference." text="Professional coffee equipment and machinery selected for your menu, space, and service needs." image="equipment"><Btn to={enquiry(services[4].name)}>Request Equipment Consultation</Btn></PageHero>
    <section className="section warm"><div className="wrap"><SectionTitle label="Equipment Categories" title="What You Need Behind the Counter" centered /><Features items={equipment} /></div></section>
    <section className="section"><div className="wrap split"><Photo id="cafe" alt="Professional coffee equipment installed on a café counter" /><div><SectionTitle label="Equipment Consultation" title="A Setup That Fits Your Business" text="We recommend equipment based on your menu, budget, expected demand, and available space. We also help coordinate installation and train your team to use and care for the equipment." /><Btn to={enquiry(services[4].name)} tone="dark">Request Equipment Consultation</Btn></div></div></section><Closing /></>
}
function Contact({ preselect }: { preselect: string }) {
  const [draft, setDraft] = useState('')
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const message = `Hello Cuppa Consult & Trading,\n\nI'd like to discuss a consultation.\n\n${[...data].filter(([, value]) => String(value).trim()).map(([field, value]) => `${field}: ${value}`).join('\n')}`
    setDraft(`${whatsapp}?text=${encodeURIComponent(message)}`)
  }
  return <><PageHero label="Contact Us" title="Let’s Build Something Great Together." text="Tell us about your coffee or hospitality business and discover how Cuppa can help you move forward." />
    <section className="section warm"><div className="wrap contact-layout">
      <div><SectionTitle label="Get in Touch" title="Talk to Cuppa" /><div className="contact-list">
        <a href="tel:+254755970772"><Icon name="phone" /> <span><strong>Phone / WhatsApp</strong>+254 755 970 772</span></a>
        {email && <a href={`mailto:${email}`}><Icon name="mail" /><span><strong>Email</strong>{email}</span></a>}
        <a href={social} target="_blank" rel="noopener noreferrer"><Icon name="instagram" /><span><strong>Social Media</strong>@Cuppa_consult</span></a>
        <div><Icon name="pin" /><span><strong>Location</strong>Nairobi, Kenya</span></div>
      </div><Btn to={whatsapp} external tone="dark" icon="chat">Chat on WhatsApp</Btn></div>
      <form className="contact-form" onSubmit={submit} onChange={() => { if (draft) setDraft('') }}>
        <h2>Tell Us About Your Business</h2><p>We’ll turn your details into a WhatsApp message. Nothing is sent until you send it there.</p>
        <div className="fields">
          <label>Full Name <span>*</span><input autoComplete="name" name="Full Name" required placeholder="Your name" /></label>
          <label>Business Name<input autoComplete="organization" name="Business Name" placeholder="Your business" /></label>
          <label>Email Address <span>*</span><input autoComplete="email" type="email" name="Email Address" required placeholder="you@example.com" /></label>
          <label>Phone Number<input autoComplete="tel" type="tel" name="Phone Number" placeholder="+254 …" /></label>
          <label className="field-wide">Service of Interest<select name="Service of Interest" defaultValue={services.some(s => s.name === preselect) ? preselect : ''}><option value="">Select a service</option>{services.map(s => <option key={s.id}>{s.name}</option>)}<option>General consultation</option></select></label>
          <label className="field-wide">Message <span>*</span><textarea name="Message" required rows={5} placeholder="Tell us about your goals and what you need help with." /></label>
        </div>
        <button className="btn btn-dark" type="submit">Prepare WhatsApp Enquiry <Icon name="arrow" size={17} /></button>
        {draft && <div className="draft"><p role="status">Your message is ready to review and send in WhatsApp.</p><Btn to={draft} external icon="chat">Open WhatsApp</Btn></div>}
      </form>
    </div></section>
    <section className="section"><div className="wrap location"><div className="location-icon"><Icon name="pin" size={55} /></div><div><SectionTitle label="Our Location" title="Based in Nairobi, Kenya" text="Contact us to discuss your project or arrange a consultation." /><Btn to="https://www.google.com/maps/search/?api=1&query=Nairobi%2C%20Kenya" external tone="dark" icon="diagonal">View Nairobi on Maps</Btn></div></div></section>
  </>
}
function Footer() {
  return <footer className="footer"><div className="wrap">
    <div className="footer-grid">
      <div><Brand /><p className="tagline">Coffee Solutions Made Easy.</p><p>Practical consultancy, training, and equipment support for coffee and hospitality businesses.</p></div>
      <div><h2>Quick Links</h2>{nav.map(([name, to]) => <a key={to} href={`#${to}`}>{name}</a>)}</div>
      <div><h2>Our Services</h2>{services.map(s => <a key={s.id} href={`#/services/${s.id}`}>{s.name}</a>)}</div>
      <div><h2>Get in Touch</h2><a href="tel:+254755970772"><Icon name="phone" size={16} /> +254 755 970 772</a><a href={whatsapp} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={16} /> Message us on WhatsApp</a>{email && <a href={`mailto:${email}`}><Icon name="mail" size={16} /> {email}</a>}<p><Icon name="pin" size={16} /> Nairobi, Kenya</p><a href={social} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={16} /> @Cuppa_consult</a></div>
    </div>
    <div className="footer-bottom">© 2026 Cuppa Consult &amp; Trading. All Rights Reserved.</div>
  </div></footer>
}
export default function App() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const update = () => setRoute(window.location.hash.slice(1) || '/')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const [path, query] = route.split('?')
  const [, slug, service] = path.split('/')
  const page = `/${slug || ''}`
  const preselect = new URLSearchParams(query).get('service') ?? ''
  useEffect(() => {
    const label = nav.find(([, to]) => to === page)?.[0]
    document.title = label && page !== '/' ? `${label} | Cuppa Consult & Trading` : 'Cuppa Consult & Trading | Coffee & Hospitality Consultancy in Nairobi'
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
  }, [route, page, service])
  return <><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); document.getElementById('main')?.scrollIntoView() }}>Skip to content</a><Header page={page} route={route} /><main id="main" tabIndex={-1}>
    {page === '/about' ? <About /> : page === '/services' ? <Services /> : page === '/training' ? <Training /> : page === '/equipment' ? <Equipment /> : page === '/contact' ? <Contact key={preselect} preselect={preselect} /> : <Home />}
  </main><Footer /></>
}
