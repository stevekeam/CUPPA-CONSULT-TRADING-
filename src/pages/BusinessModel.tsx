import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Closing, Features, Icon, PageHero, SectionTitle } from '../App'
import {
  calculate,
  CAPITAL_USES,
  DEFAULT_FX,
  DEFAULT_INPUTS,
  money,
  moneyShort,
  months,
  num,
  pct,
  REVENUE_STREAMS,
  toDisplay,
  type Currency,
  type ModelInputs,
} from '../model'
import {
  calculateFranchise,
  CONTINENTS,
  COUNTRIES,
  DEFAULT_SELECTED,
  DEFAULT_TERMS,
  PRESETS,
  REGIONS,
  type FranchiseTerms,
  type Region,
} from '../franchise'

/* ---------------------------------------------------------------------------
   Small inputs. Every number on the page can be typed as well as dragged.
   --------------------------------------------------------------------------- */

/** Digits are grouped while resting and stripped while editing, so long figures stay readable. */
const groupDigits = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })

function NumberInput({ id, value, onChange, min = 0, max = 1e12, step = 1, ariaLabel, disabled = false }: {
  id?: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; ariaLabel?: string; disabled?: boolean
}) {
  const [text, setText] = useState(() => groupDigits(value))
  const editing = useRef(false)
  useEffect(() => { if (!editing.current) setText(groupDigits(value)) }, [value])
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return <input
    id={id}
    className="numfield-input"
    type="text"
    inputMode="decimal"
    aria-label={ariaLabel}
    disabled={disabled}
    value={text}
    step={step}
    style={{ width: `${Math.max(3, text.length)}ch` }}
    onFocus={() => { editing.current = true; setText(String(value)) }}
    onChange={e => {
      const raw = e.target.value.replace(/[^0-9.]/g, '')
      setText(raw)
      const parsed = parseFloat(raw)
      if (Number.isFinite(parsed)) onChange(clamp(parsed))
    }}
    onBlur={() => {
      editing.current = false
      const parsed = parseFloat(text)
      const next = Number.isFinite(parsed) ? clamp(parsed) : value
      setText(groupDigits(next))
      onChange(next)
    }}
  />
}

/** A slider paired with a typed field, so both work. */
function Control({ id, label, value, min, max, step, onChange, suffix }: {
  id: string; label: string; value: number; min: number; max: number; step: number
  onChange: (n: number) => void; suffix?: string
}) {
  return <div className="model-control">
    <div className="model-control-head">
      <label htmlFor={id}>{label}</label>
      <span className="numfield">
        <NumberInput id={id} value={value} min={min} max={max} step={step} onChange={onChange} ariaLabel={label} />
        {suffix && <span className="numfield-affix is-suffix">{suffix}</span>}
      </span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
      onChange={e => onChange(Number(e.target.value))} />
  </div>
}

/** Money field: stored in KES, shown in whichever currency is selected. */
function MoneyControl({ id, label, value, onChange, currency, fx, min = 0, max = 1e10, hint }: {
  id: string; label: string; value: number; onChange: (n: number) => void
  currency: Currency; fx: number; min?: number; max?: number; hint?: string
}) {
  const shown = toDisplay(value, currency, fx)
  return <div className="model-control">
    <div className="model-control-head">
      <label htmlFor={id}>{label}</label>
      <span className="numfield">
        <span className="numfield-affix">{currency === 'USD' ? '$' : 'KES'}</span>
        <NumberInput id={id} value={Math.round(shown * 100) / 100} min={toDisplay(min, currency, fx)} max={toDisplay(max, currency, fx)}
          onChange={n => onChange(Math.round(currency === 'USD' ? n * fx : n))} ariaLabel={label} />
      </span>
    </div>
    {hint && <p className="model-hint">{hint}</p>}
  </div>
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'warn' }) {
  return <div className={`model-stat ${tone === 'warn' ? 'is-warn' : ''}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    {sub && <small>{sub}</small>}
  </div>
}

/* ---------------------------------------------------------------------------
   Static content quoted from the Coffee Company Business Plan.
   --------------------------------------------------------------------------- */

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
  ['Regulatory & export compliance', 'Each territory has its own food, licensing and import rules — the master franchisee carries them.'],
  ['Equipment downtime', 'A single roasting and espresso setup means a breakdown stops revenue.'],
  ['Franchisee quality', 'The brand travels only as fast as the weakest master franchisee’s standards.'],
]

const streamIcons = ['cup', 'shop', 'award', 'file', 'trend', 'machine']

const allocationColours = ['#d9a45f', '#c98f47', '#b97d38', '#a66c2f', '#945d28', '#7f4d23', '#6b3f1f', '#57331b', '#3b2418']

export default function BusinessModel() {
  const [inputs, setInputs] = useState<ModelInputs>(DEFAULT_INPUTS)
  const [currency, setCurrency] = useState<Currency>('KES')
  const [fx, setFx] = useState(DEFAULT_FX)
  const [terms, setTerms] = useState<FranchiseTerms>(DEFAULT_TERMS)
  const [selected, setSelected] = useState<number[]>(DEFAULT_SELECTED)
  const [territories, setTerritories] = useState<Record<number, number>>({})
  const [regionFilter, setRegionFilter] = useState<Region | 'all'>('all')

  // The plan's revenue figures are per mobile bar, so scale them with the territory's units.
  const m = useMemo(
    () => calculate({ ...inputs, units: terms.unitsPerTerritory, blendedMonthly: inputs.blendedMonthly * terms.unitsPerTerritory }),
    [inputs, terms.unitsPerTerritory],
  )
  const f = useMemo(() => calculateFranchise(inputs, terms, { ids: selected, territories }), [inputs, terms, selected, territories])

  const cash = (n: number) => money(n, currency, fx)
  const short = (n: number) => moneyShort(n, currency, fx)

  function set<K extends keyof ModelInputs>(key: K, value: ModelInputs[K]) {
    setInputs(current => ({ ...current, [key]: value }))
  }
  function setTerm<K extends keyof FranchiseTerms>(key: K, value: FranchiseTerms[K]) {
    setTerms(current => ({ ...current, [key]: value }))
  }
  const toggleCountry = (id: number) => setSelected(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id])
  const applyPreset = (id: string) => {
    if (id === 'clear') return setSelected([])
    if (id === 'default') return setSelected(DEFAULT_SELECTED)
    const preset = PRESETS.find(p => p.id === id)
    if (preset) setSelected(COUNTRIES.filter(preset.pick).map(c => c.id))
  }

  const scale = useMemo(() => {
    const start = f.franchisorMonthly
    const end = inputs.targetMonthly
    const years = Math.max(1, inputs.targetYears)
    const aboveTarget = start > 0 && end > 0 && start >= end
    const cagr = start > 0 && end > 0 && !aboveTarget ? Math.pow(end / start, 1 / years) - 1 : 0
    const ramp = Array.from({ length: years + 1 }, (_, y) => ({ year: y, income: start * Math.pow(1 + cagr, y) }))
    const perTerritory = f.territories > 0 ? f.franchisorMonthly / f.territories : 0
    const territoriesNeeded = perTerritory > 0 ? Math.ceil(end / perTerritory) : 0
    return { ramp, cagr, perTerritory, territoriesNeeded, aboveTarget }
  }, [f.franchisorMonthly, f.territories, inputs.targetMonthly, inputs.targetYears])

  const visibleCountries = regionFilter === 'all' ? COUNTRIES : COUNTRIES.filter(c => c.region === regionFilter)

  function downloadCsv() {
    const rows: (string | number)[][] = [
      ['CUPPA CONSULT & TRADING — FRANCHISE MODEL'],
      ['Currency', currency, 'FX (KES per USD)', fx],
      ['Generated', new Date().toISOString()],
      [],
      ['ASSUMPTIONS (KES)', 'VALUE'],
      ['Price per cup', inputs.pricePerCup],
      ['Cost per cup', inputs.costPerCup],
      ['Cups per day per unit', inputs.cupsPerDay],
      ['Operating days per month', inputs.daysPerMonth],
      ['Units per territory', terms.unitsPerTerritory],
      ['Franchise fee per territory', terms.franchiseFee],
      ['Royalty % of turnover', terms.royaltyPct],
      ['Supply margin %', terms.supplyMarginPct],
      ['Franchisee operating costs %', terms.franchiseeOpexPct],
      ['Territories', f.territories],
      [],
      ['FRANCHISEE PER TERRITORY (monthly)', 'KES'],
      ['Revenue', Math.round(f.franchisee.revenue)],
      ['Coffee & consumables', Math.round(f.franchisee.cogs)],
      ['Gross profit', Math.round(f.franchisee.grossProfit)],
      ['Royalty to Cuppa', Math.round(f.franchisee.royalty)],
      ['Supply margin to Cuppa', Math.round(f.franchisee.supply)],
      ['Operating costs', Math.round(f.franchisee.opex)],
      ['Net before tax', Math.round(f.franchisee.net)],
      [],
      ['CUPPA (franchisor)', 'KES'],
      ['Royalty income / month', Math.round(f.royaltyIncome)],
      ['Supply income / month', Math.round(f.supplyIncome)],
      ['Total recurring / month', Math.round(f.franchisorMonthly)],
      ['Upfront fees (one-off)', Math.round(f.upfrontFees)],
      ['System revenue / month', Math.round(f.systemRevenue)],
      [],
      ['TERRITORIES', 'REGION', 'FRANCHISEES', 'UNITS', 'SYSTEM REVENUE / MO', 'ROYALTY / MO'],
      ...f.rows.map(r => [r.name, r.region, r.territories, r.units, Math.round(r.revenue), Math.round(r.royalty)]),
    ]
    const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'cuppa-franchise-model.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const allocationTotal = m.allocations.reduce((sum, a) => sum + a.amount, 0)
  const rampPeak = Math.max(...scale.ramp.map(r => r.income), 1)

  return <>
    <PageHero label="Business Model" title="A Kenyan Coffee Franchise, Priced Out." text="Take the mobile tuk-tuk bar from the business plan and licence it: territory by territory, master franchisee by master franchisee. Every figure is editable, in shillings or dollars.">
      <Btn to="/contact">Discuss a Territory</Btn><Btn to="/services" tone="outline" icon="diagonal">Our Services</Btn>
    </PageHero>

    <section className="section"><div className="wrap">
      <SectionTitle label="Franchise Model" title="Run the Numbers Yourself." text="Unit economics come from the business plan; the franchise terms are policy choices — set your own. Everything is calculated in shillings and shown in the currency you pick." />

      <div className="model-toolbar">
        <div className="model-currency" role="group" aria-label="Display currency">
          {(['KES', 'USD'] as Currency[]).map(c => <button key={c} type="button" className={currency === c ? 'is-active' : ''} aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c}</button>)}
        </div>
        <label className="model-fx">1 USD = <NumberInput value={fx} min={50} max={500} onChange={setFx} ariaLabel="Exchange rate, shillings per dollar" /> KES</label>
        <span className="model-toolbar-note">All amounts {currency === 'USD' ? 'converted at this rate' : 'in Kenyan shillings'}</span>
      </div>

      <div className="model-layout">
        <aside className="model-panel" aria-label="Model assumptions">
          <h2>Assumptions</h2>

          <div className="model-group">
            <h3>Mobile coffee bar</h3>
            <MoneyControl id="price" label="Selling price per cup" value={inputs.pricePerCup} onChange={v => set('pricePerCup', v)} currency={currency} fx={fx} max={5000} />
            <MoneyControl id="cost" label="Cost per cup" value={inputs.costPerCup} onChange={v => set('costPerCup', v)} currency={currency} fx={fx} max={5000} />
            <Control id="cups" label="Cups sold per day" value={inputs.cupsPerDay} min={0} max={600} step={5} onChange={v => set('cupsPerDay', v)} suffix="cups" />
            <Control id="days" label="Operating days per month" value={inputs.daysPerMonth} min={1} max={31} step={1} onChange={v => set('daysPerMonth', v)} suffix="days" />
            <Control id="units" label="Tuk-tuk units per territory" value={terms.unitsPerTerritory} min={1} max={20} step={1} onChange={v => setTerm('unitsPerTerritory', v)} suffix="units" />
          </div>

          <div className="model-group">
            <h3>Franchise terms</h3>
            <MoneyControl id="fee" label="Franchise fee per territory" value={terms.franchiseFee} onChange={v => setTerm('franchiseFee', v)} currency={currency} fx={fx} max={1e9} hint="One-off, paid by the master franchisee." />
            <Control id="royalty" label="Royalty on turnover" value={Math.round(terms.royaltyPct * 1000) / 10} min={0} max={25} step={0.5} onChange={v => setTerm('royaltyPct', v / 100)} suffix="%" />
            <Control id="supply" label="Coffee supply margin" value={Math.round(terms.supplyMarginPct * 1000) / 10} min={0} max={20} step={0.5} onChange={v => setTerm('supplyMarginPct', v / 100)} suffix="%" />
            <Control id="opex" label="Franchisee operating costs" value={Math.round(terms.franchiseeOpexPct * 1000) / 10} min={5} max={60} step={1} onChange={v => setTerm('franchiseeOpexPct', v / 100)} suffix="%" />
          </div>

          <div className="model-group">
            <h3>Targets</h3>
            <MoneyControl id="capital" label="Startup capital (head office)" value={inputs.startupCapital} onChange={v => set('startupCapital', v)} currency={currency} fx={fx} max={1e10} />
            <MoneyControl id="target" label="Target income a month" value={inputs.targetMonthly} onChange={v => set('targetMonthly', v)} currency={currency} fx={fx} max={1e10} />
            <Control id="years" label="Years to reach it" value={inputs.targetYears} min={1} max={5} step={1} onChange={v => set('targetYears', v)} suffix="yrs" />
          </div>

          <div className="model-actions">
            <button type="button" className="btn btn-dark" onClick={downloadCsv}>Download CSV</button>
            <button type="button" className="btn btn-quiet" onClick={() => { setInputs(DEFAULT_INPUTS); setTerms(DEFAULT_TERMS); setSelected(DEFAULT_SELECTED); setTerritories({}); setCurrency('KES'); setFx(DEFAULT_FX) }}>Reset</button>
          </div>
        </aside>

        <div className="model-results">
          <div className="model-stats">
            <Stat label="Territories" value={num(f.territories)} sub={`${num(selected.length)} countries selected`} />
            <Stat label="Tuk-tuk units" value={num(f.systemUnits)} sub={`${terms.unitsPerTerritory} per territory`} />
            <Stat label="System turnover / mo" value={short(f.systemRevenue)} sub="All franchisees, retail value" />
            <Stat label="Cuppa income / mo" value={short(f.franchisorMonthly)} sub="Royalty + supply margin" />
          </div>

          {f.franchisee.net <= 0 && <p className="model-warning" role="status">A franchisee clears {cash(f.franchisee.net)} a month at these settings — nobody would sign. Lower the royalty or the supply margin, or fix the cup economics.</p>}

          <table className="model-table">
            <caption>One territory, one month</caption>
            <thead><tr><th scope="col">Line</th><th scope="col">Amount</th><th scope="col">% of revenue</th></tr></thead>
            <tbody>
              {[
                ['Revenue', f.franchisee.revenue, 1],
                ['Coffee, milk & consumables', -f.franchisee.cogs, f.franchisee.cogs / Math.max(1, f.franchisee.revenue)],
                ['Gross profit', f.franchisee.grossProfit, f.franchisee.grossProfit / Math.max(1, f.franchisee.revenue)],
                ['Royalty to Cuppa', -f.franchisee.royalty, f.franchisee.royalty / Math.max(1, f.franchisee.revenue)],
                ['Coffee supply margin to Cuppa', -f.franchisee.supply, f.franchisee.supply / Math.max(1, f.franchisee.revenue)],
                ['Franchisee operating costs', -f.franchisee.opex, f.franchisee.opex / Math.max(1, f.franchisee.revenue)],
              ].map(([label, value, share], i) => <tr key={label as string} className={i === 0 ? 'is-key' : undefined}>
                <th scope="row">{label}</th><td>{cash(value as number)}</td><td>{pct(share as number, 1)}</td>
              </tr>)}
              <tr className="is-key"><th scope="row">Franchisee net before tax</th><td>{cash(f.franchisee.net)}</td><td>{pct(f.franchisee.margin, 1)}</td></tr>
            </tbody>
          </table>

          <div className="model-ratios">
            <Stat label="Franchisee net / month" value={cash(f.franchisee.net)} sub={`${pct(f.franchisee.margin, 0)} margin`} tone={f.franchisee.net < 0 ? 'warn' : undefined} />
            <Stat label="Fee payback" value={months(f.franchisee.paybackMonths)} sub="Franchise fee ÷ monthly net" />
            <Stat label="Upfront fees" value={short(f.upfrontFees)} sub={`${num(f.territories)} × ${short(terms.franchiseFee)}`} />
            <Stat label="Recurring, annualised" value={short(f.franchisorMonthly * 12)} sub="At today's territory count" />
          </div>

          <table className="model-table">
            <caption>What Cuppa earns as franchisor</caption>
            <thead><tr><th scope="col">Line</th><th scope="col">Per month</th><th scope="col">Per year</th></tr></thead>
            <tbody>
              <tr><th scope="row">Royalty income ({pct(terms.royaltyPct, 1)})</th><td>{cash(f.royaltyIncome)}</td><td>{cash(f.royaltyIncome * 12)}</td></tr>
              <tr><th scope="row">Coffee supply margin ({pct(terms.supplyMarginPct, 1)})</th><td>{cash(f.supplyIncome)}</td><td>{cash(f.supplyIncome * 12)}</td></tr>
              <tr className="is-key"><th scope="row">Recurring total</th><td>{cash(f.franchisorMonthly)}</td><td>{cash(f.franchisorMonthly * 12)}</td></tr>
              <tr><th scope="row">Upfront franchise fees</th><td>—</td><td>{short(f.upfrontFees)} one-off</td></tr>
              <tr><th scope="row">System turnover</th><td>{cash(f.systemRevenue)}</td><td>{cash(f.systemRevenue * 12)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="Target Countries & Continents" title="Where the Brand Travels Next." text="Each country is one master territory. Pick the markets, then set how many franchisees each one can carry — every number is editable." />

      <div className="country-toolbar">
        <div className="preset-buttons">
          {PRESETS.map(p => <button key={p.id} type="button" className="preset-btn" onClick={() => applyPreset(p.id)}>{p.label}</button>)}
        </div>
        <select className="model-select" value={regionFilter} onChange={e => setRegionFilter(e.target.value as Region | 'all')} aria-label="Filter by region">
          <option value="all">All regions ({COUNTRIES.length})</option>
          {REGIONS.map(r => <option key={r} value={r}>{r} ({COUNTRIES.filter(c => c.region === r).length})</option>)}
        </select>
        <span className="country-count">{selected.length} of {COUNTRIES.length} selected</span>
      </div>

      <div className="continent-grid">
        {CONTINENTS.map(continent => {
          const stats = f.byContinent.find(c => c.continent === continent)
          return <div key={continent} className="continent-card">
            <span>{continent}</span>
            <strong>{num(stats?.territories ?? 0)} territories</strong>
            <small>{cash(stats?.revenue ?? 0)} turnover · {cash(stats?.royalty ?? 0)} royalty</small>
          </div>
        })}
        <div className="continent-card is-total">
          <span>Total</span>
          <strong>{num(f.territories)} territories</strong>
          <small>{cash(f.systemRevenue)} turnover · {cash(f.royaltyIncome)} royalty</small>
        </div>
      </div>

      <div className="model-table-wrap">
        <table className="model-table is-country">
          <thead><tr>
            <th scope="col"><span className="visually-hidden">In model</span></th>
            <th scope="col">Country</th>
            <th scope="col">Region</th>
            <th scope="col">Franchisees</th>
            <th scope="col">Units</th>
            <th scope="col">Turnover / month</th>
            <th scope="col">Royalty / month</th>
          </tr></thead>
          <tbody>
            {visibleCountries.map(country => {
              const isOn = selected.includes(country.id)
              const row = f.rows.find(r => r.id === country.id)
              const count = territories[country.id] ?? 1
              return <tr key={country.id} className={isOn ? '' : 'is-off'}>
                <td><input type="checkbox" checked={isOn} onChange={() => toggleCountry(country.id)} aria-label={`Include ${country.name}`} /></td>
                <th scope="row">{country.name}</th>
                <td className="is-muted">{country.region}</td>
                <td>
                  <span className="numfield is-tiny">
                    <NumberInput value={count} min={1} max={50} disabled={!isOn} onChange={n => setTerritories(t => ({ ...t, [country.id]: Math.round(n) }))} ariaLabel={`Franchisees in ${country.name}`} />
                  </span>
                </td>
                <td>{isOn ? num(row?.units ?? 0) : '—'}</td>
                <td>{isOn ? cash(row?.revenue ?? 0) : '—'}</td>
                <td>{isOn ? cash(row?.royalty ?? 0) : '—'}</td>
              </tr>
            })}
          </tbody>
        </table>
      </div>
    </div></section>

    <section className="section"><div className="wrap">
      <SectionTitle label="Path to Scale"
        title={scale.aboveTarget ? 'Already Past the Target.' : `From ${short(f.franchisorMonthly)} to ${short(inputs.targetMonthly)} a Month.`}
        text={f.territories === 0
          ? 'Pick at least one territory above and the path fills in.'
          : scale.aboveTarget
            ? `At today’s settings Cuppa already earns ${short(f.franchisorMonthly)} a month — more than the ${short(inputs.targetMonthly)} target. ${num(scale.territoriesNeeded)} territories would still deliver it.`
            : 'The target is your own. These are the territories and the growth rate it implies at today’s unit economics.'} />
      {f.territories > 0 && <div className="ramp">
        <div className="ramp-chart" role="img" aria-label={`Franchisor income rising from ${cash(f.franchisorMonthly)} to ${short(inputs.targetMonthly)}`}>
          {scale.ramp.map(point => <div className="ramp-row" key={point.year}>
            <span className="ramp-year">{point.year === 0 ? 'Today' : `Year ${point.year}`}</span>
            <span className="ramp-track"><span className="ramp-fill" style={{ width: `${(point.income / rampPeak) * 100}%`, background: point.year === 0 ? '#3b2418' : '#c58b45' }} /></span>
            <span className="ramp-value">{short(point.income)}</span>
          </div>)}
        </div>
        <div>
          <table className="model-table is-compact">
            <thead><tr><th scope="col">Year</th><th scope="col">Income / month</th><th scope="col">Income / year</th></tr></thead>
            <tbody>{scale.ramp.map(p => <tr key={p.year}>
              <th scope="row">{p.year === 0 ? 'Today' : `Year ${p.year}`}</th>
              <td>{cash(p.income)}</td>
              <td>{cash(p.income * 12)}</td>
            </tr>)}</tbody>
          </table>
          <div className="model-callout">
            <strong>{num(scale.territoriesNeeded)} territories</strong>
            <p>{scale.aboveTarget ? 'deliver the' : 'are needed to reach'} {cash(inputs.targetMonthly)} a month at {cash(scale.perTerritory)} per territory{scale.aboveTarget ? '.' : `, growing ${pct(scale.cagr, 0)} a year for ${inputs.targetYears} year${inputs.targetYears === 1 ? '' : 's'}.`}</p>
          </div>
        </div>
      </div>}
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="Revenue Streams" title="Six Ways the Business Earns." text="The plan names six streams but only puts amounts on two of them: the mobile bar and the blended monthly total. The five others are shown as the difference." />
      <div className="model-mix">
        <div className="mix-bar" role="img" aria-label={`Mobile bar ${pct(Math.min(1, m.mobileShare))} of blended revenue`}>
          <span style={{ width: `${Math.min(1, m.mobileShare) * 100}%`, background: '#c58b45' }} />
          <span style={{ width: `${(1 - Math.min(1, m.mobileShare)) * 100}%`, background: '#3b2418' }} />
        </div>
        <div className="mix-legend">
          <span><i style={{ background: '#c58b45' }} />Mobile bar — {cash(m.monthlyMobile)} a month</span>
          <span><i style={{ background: '#3b2418' }} />Other five streams — {cash(Math.max(0, m.otherChannels))} a month</span>
        </div>
      </div>
      <ul className="stream-grid">{REVENUE_STREAMS.map((stream, index) => <li key={stream.name} className={stream.priced ? 'is-priced' : undefined}>
        <span className="feature-icon"><Icon name={streamIcons[index]} /></span>
        <div><h3>{stream.name}</h3><p>{stream.note}</p>{stream.priced && <strong>{cash(m.monthlyMobile)} a month</strong>}</div>
      </li>)}</ul>
    </div></section>

    <section className="section"><div className="wrap">
      <SectionTitle label="Startup Capital" title="Where the Capital Goes." text="The plan lists nine uses for the startup capital but no amounts. It starts from an equal split, so set the mix that matches your own build." />
      <div className="model-allocation">
        <div className="alloc-controls">
          {CAPITAL_USES.map((use, index) => <div className="model-control is-compact" key={use}>
            <div className="model-control-head">
              <label>{use}</label>
              <span className="numfield">
                <NumberInput value={inputs.allocation[index]} min={0} max={100} onChange={v => {
                  setInputs(current => {
                    const next = [...current.allocation]
                    next[index] = Math.min(100, Math.max(0, v))
                    const others = next.reduce((sum, n, i) => (i === index ? sum : sum + n), 0)
                    const room = 100 - next[index]
                    if (others > room && others > 0) for (let i = 0; i < next.length; i++) if (i !== index) next[i] = (next[i] * room) / others
                    return { ...current, allocation: next }
                  })
                }} ariaLabel={`${use} share`} />
                <span className="numfield-affix is-suffix">%</span>
              </span>
            </div>
            <input type="range" min={0} max={40} step={0.5} value={inputs.allocation[index]} aria-label={`${use} share`} onChange={e => {
              const v = Number(e.target.value)
              setInputs(current => {
                const next = [...current.allocation]
                next[index] = Math.min(100, Math.max(0, v))
                const others = next.reduce((sum, n, i) => (i === index ? sum : sum + n), 0)
                const room = 100 - next[index]
                if (others > room && others > 0) for (let i = 0; i < next.length; i++) if (i !== index) next[i] = (next[i] * room) / others
                return { ...current, allocation: next }
              })
            }} />
          </div>)}
          <div className="model-actions">
            <button type="button" className="btn btn-quiet" onClick={() => setInputs(c => ({ ...c, allocation: CAPITAL_USES.map(() => 100 / CAPITAL_USES.length) }))}>Split evenly</button>
            <button type="button" className="btn btn-quiet" onClick={() => setInputs(c => ({ ...c, allocation: CAPITAL_USES.map(() => 0) }))}>Clear</button>
          </div>
        </div>
        <div className="alloc-view">
          <div className="alloc-bar" role="img" aria-label={`Allocation of ${cash(inputs.startupCapital)}`}>
            {m.allocations.map((a, index) => a.amount > 0 ? <span key={a.label} style={{ width: `${(a.amount / Math.max(1, inputs.startupCapital)) * 100}%`, background: allocationColours[index] }} title={`${a.label}: ${cash(a.amount)}`} /> : null)}
            {m.unallocated > 1 && <span className="is-unallocated" style={{ width: `${(m.unallocated / Math.max(1, inputs.startupCapital)) * 100}%` }} />}
          </div>
          <table className="model-table is-compact">
            <thead><tr><th scope="col">Use of capital</th><th scope="col">Share</th><th scope="col">Amount</th></tr></thead>
            <tbody>{m.allocations.map((a, index) => <tr key={a.label}>
              <th scope="row"><i className="alloc-dot" style={{ background: allocationColours[index] }} />{a.label}</th>
              <td>{a.pct.toFixed(1)}%</td>
              <td>{cash(a.amount)}</td>
            </tr>)}
            <tr className="is-key"><th scope="row">Allocated</th><td>{pct(allocationTotal / Math.max(1, inputs.startupCapital), 1)}</td><td>{cash(allocationTotal)}</td></tr>
            <tr><th scope="row">Unallocated</th><td>{pct(m.unallocated / Math.max(1, inputs.startupCapital), 1)}</td><td>{cash(m.unallocated)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div></section>

    <section className="section warm"><div className="wrap">
      <SectionTitle label="The Plan Behind the Model" title="Four Business Areas, One Cash Engine." text="Coffee cup sales carry the daily cash flow; events, wholesale, export and equipment spread the risk." centered />
      <Features items={businessAreas} className="is-four" />
    </div></section>

    <section className="section"><div className="wrap">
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
