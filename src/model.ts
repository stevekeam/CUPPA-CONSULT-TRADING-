/**
 * Numbers, text and formulas for the interactive business model page.
 *
 * Every default below is taken from "Coffee Company Business Plan" (the mobile &
 * export coffee company plan). Nothing here is an assumption of our own:
 *  - startup capital KES 30,000,000, plan §12.1
 *  - cost KES 80 / selling price KES 250 per cup, plan §12.2
 *  - 150 cups a day -> KES 37,500 a day -> KES 1,125,000 a month, plan §12.2
 *  - blended monthly revenue KES 1,500,000, plan §12.3
 *  - 3-year target KES 10,000,000 a month, plan §12.5
 * Where the plan lists items without amounts (the nine uses of the startup
 * capital) the model starts from an equal split and says so on the page.
 */

export type ModelInputs = {
  costPerCup: number
  pricePerCup: number
  cupsPerDay: number
  daysPerMonth: number
  units: number
  blendedMonthly: number
  startupCapital: number
  targetMonthly: number
  targetYears: number
  /** Share of startup capital per item, in percent. Same order as PLAN.capitalUses. */
  allocation: number[]
}

export const DEFAULT_INPUTS: ModelInputs = {
  costPerCup: 80,
  pricePerCup: 250,
  cupsPerDay: 150,
  daysPerMonth: 30,
  units: 1,
  blendedMonthly: 1_500_000,
  startupCapital: 30_000_000,
  targetMonthly: 10_000_000,
  targetYears: 3,
  allocation: Array.from({ length: 9 }, () => 100 / 9),
}

/** The nine uses of the startup capital, in the order the plan lists them (§12.1). */
export const CAPITAL_USES = [
  'Coffee roasting machine (5 kg) & installation',
  'Tuk-tuk purchase & mobile bar conversion',
  'Espresso machines & grinders',
  'Generator / power systems',
  'Export licensing & certifications',
  'Initial green coffee stock',
  'Packaging & branding',
  'Marketing & launch activations',
  'Working capital reserve',
]

/** The six revenue streams named in the plan (§7). Only the mobile bar carries an amount. */
export const REVENUE_STREAMS = [
  { name: 'Mobile cup sales', note: 'The primary cash engine: 150 cups a day at KES 250', priced: true },
  { name: 'Dessert & add-on sales', note: 'Sold alongside the tuk-tuk bar', priced: false },
  { name: 'Event services', note: '4 events a month', priced: false },
  { name: 'Wholesale & roasting', note: 'Roasted coffee supplied to cafés and offices', priced: false },
  { name: 'Export', note: 'Green and roasted coffee', priced: false },
  { name: 'Equipment sales', note: 'Machines, grinders, tools and servicing', priced: false },
]

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min))

export function calculate(raw: ModelInputs) {
  const i: ModelInputs = {
    ...raw,
    costPerCup: clamp(raw.costPerCup, 0, 100000),
    pricePerCup: clamp(raw.pricePerCup, 0, 100000),
    cupsPerDay: clamp(raw.cupsPerDay, 0, 5000),
    daysPerMonth: clamp(raw.daysPerMonth, 0, 31),
    units: clamp(raw.units, 0, 50),
    blendedMonthly: clamp(raw.blendedMonthly, 0, 1e12),
    startupCapital: clamp(raw.startupCapital, 0, 1e12),
    targetMonthly: clamp(raw.targetMonthly, 0, 1e12),
    targetYears: clamp(raw.targetYears, 1, 10),
  }

  // Mobile bar unit economics (§12.2).
  const grossPerCup = i.pricePerCup - i.costPerCup
  const grossMargin = i.pricePerCup > 0 ? grossPerCup / i.pricePerCup : 0
  const dailyRevenue = i.cupsPerDay * i.pricePerCup
  const dailyGross = i.cupsPerDay * grossPerCup
  const monthlyMobile = dailyRevenue * i.daysPerMonth * i.units
  const monthlyGross = dailyGross * i.daysPerMonth * i.units
  const annualMobile = monthlyMobile * 12

  // The plan gives the blended total as well as the mobile-bar figure, so the
  // other five streams are the difference between the two.
  const otherChannels = i.blendedMonthly - monthlyMobile
  const mobileShare = i.blendedMonthly > 0 ? monthlyMobile / i.blendedMonthly : 0
  const shortfall = otherChannels < 0
  const blendedTotal = Math.max(i.blendedMonthly, monthlyMobile)

  // Gross-profit payback. The plan does not list operating costs, so this is
  // the time to earn back the capital out of gross profit, before overheads.
  const paybackMonths = monthlyGross > 0 ? i.startupCapital / monthlyGross : Infinity

  // 3-year target (§12.5) expressed as the compound growth it implies.
  const cagr = i.blendedMonthly > 0 ? Math.pow(i.targetMonthly / i.blendedMonthly, 1 / i.targetYears) - 1 : 0
  const ramp = Array.from({ length: Math.round(i.targetYears) + 1 }, (_, y) => ({
    year: y,
    monthly: i.blendedMonthly * Math.pow(1 + cagr, y),
  }))

  const totalAllocatedPct = i.allocation.reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0)
  const allocations = i.allocation.map((pct, index) => ({
    label: CAPITAL_USES[index],
    pct,
    amount: (i.startupCapital * pct) / 100,
  }))
  const unallocated = Math.max(0, i.startupCapital - allocations.reduce((sum, a) => sum + a.amount, 0))

  return {
    inputs: i,
    grossPerCup,
    grossMargin,
    dailyRevenue,
    dailyGross,
    monthlyMobile,
    monthlyGross,
    annualMobile,
    annualGross: monthlyGross * 12,
    otherChannels,
    mobileShare,
    shortfall,
    blendedTotal,
    paybackMonths,
    cagr,
    ramp,
    allocations,
    totalAllocatedPct,
    unallocated,
  }
}

export type ModelResult = ReturnType<typeof calculate>

/* ---------- formatting ---------- */

export type Currency = 'KES' | 'USD'

/** KES per USD. Editable in the UI; the plan itself is quoted in KES. */
export const DEFAULT_FX = 130

/** Everything is calculated in KES and converted for display only. */
export const toDisplay = (n: number, currency: Currency, fx: number) =>
  currency === 'USD' ? n / (fx || 1) : n

/** Exact money: "KES 1,125,000" or "$8,654". */
export const money = (n: number, currency: Currency = 'KES', fx = DEFAULT_FX) => {
  if (!Number.isFinite(n)) return '—'
  const v = toDisplay(n, currency, fx)
  const sign = v < 0 ? '−' : ''
  const digits = Math.abs(v) < 10 ? 2 : 0
  return `${sign}${currency === 'USD' ? '$' : 'KES '}${Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: digits })}`
}

/** Compact money for headline cards: KES 1.13M, $8.65K. */
export const moneyShort = (n: number, currency: Currency = 'KES', fx = DEFAULT_FX) => {
  if (!Number.isFinite(n)) return '—'
  const v = toDisplay(n, currency, fx)
  const abs = Math.abs(v)
  const sign = v < 0 ? '−' : ''
  const unit = currency === 'USD' ? '$' : 'KES '
  const scale = (x: number, suffix: string) => `${sign}${unit}${x.toFixed(2)}${suffix}`
  if (abs >= 1e9) return scale(abs / 1e9, 'B')
  if (abs >= 1e6) return scale(abs / 1e6, 'M')
  if (abs >= 1e3) return `${sign}${unit}${Math.round(abs / 1e3).toLocaleString('en-US')}K`
  return `${sign}${unit}${Math.round(abs).toLocaleString('en-US')}`
}

export const pct = (n: number, digits = 0) =>
  `${(n * 100).toFixed(digits)}%`

export const months = (n: number) => {
  if (!Number.isFinite(n)) return '—'
  if (n < 1) return '<1 month'
  return `${Math.round(n)} months`
}

export const num = (n: number) => Math.round(n).toLocaleString('en-US')

/* ---------- CSV ---------- */

export function buildCsv(result: ModelResult) {
  const i = result.inputs
  const rows: (string | number)[][] = [
    ['CUPPA CONSULT & TRADING — MOBILE & EXPORT COFFEE MODEL'],
    ['Source', 'Coffee Company Business Plan'],
    ['Generated', new Date().toISOString()],
    [],
    ['ASSUMPTIONS', 'VALUE'],
    ['Cost per cup (KES)', i.costPerCup],
    ['Selling price per cup (KES)', i.pricePerCup],
    ['Cups per day (per unit)', i.cupsPerDay],
    ['Operating days per month', i.daysPerMonth],
    ['Mobile units', i.units],
    ['Blended monthly revenue (KES)', i.blendedMonthly],
    ['Startup capital (KES)', i.startupCapital],
    [`Target monthly revenue, year ${i.targetYears} (KES)`, i.targetMonthly],
    [],
    ['MOBILE BAR', 'VALUE'],
    ['Gross profit per cup (KES)', result.grossPerCup],
    ['Gross margin', pct(result.grossMargin, 1)],
    ['Daily revenue (KES)', Math.round(result.dailyRevenue)],
    ['Monthly mobile revenue (KES)', Math.round(result.monthlyMobile)],
    ['Monthly gross profit (KES)', Math.round(result.monthlyGross)],
    ['Annual mobile revenue (KES)', Math.round(result.annualMobile)],
    ['Gross-profit payback (months)', Math.round(result.paybackMonths)],
    [],
    ['REVENUE MIX', 'MONTHLY (KES)'],
    ['Mobile bar', Math.round(result.monthlyMobile)],
    ['Other five streams', Math.round(result.otherChannels)],
    ['Blended total', Math.round(result.blendedTotal)],
    [],
    ['STARTUP CAPITAL ALLOCATION', 'PERCENT', 'KES'],
    ...result.allocations.map(a => [a.label, a.pct.toFixed(1), Math.round(a.amount)]),
    ['Unallocated', '', Math.round(result.unallocated)],
    ['TOTAL', result.totalAllocatedPct.toFixed(1), Math.round(i.startupCapital)],
    [],
    ['GROWTH TO TARGET', 'MONTHLY (KES)'],
    ...result.ramp.map(r => [`Year ${r.year}`, Math.round(r.monthly)]),
    ['Required annual growth', pct(result.cagr, 1)],
  ]
  return rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
}
