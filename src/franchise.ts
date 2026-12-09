/**
 * Target markets and franchise economics.
 *
 * The country list and its regional grouping come from the AgTech valuation
 * dashboard we reviewed (66 markets across Africa and the Arab world). Nothing
 * here is market research: a country is simply a territory Cuppa can award to
 * one master franchisee, and the franchise terms are policy choices, not
 * figures from the business plan — the page says so.
 */

export type Region = 'East Africa' | 'West Africa' | 'North Africa' | 'Southern Africa' | 'Central Africa' | 'Arab World'
export type Continent = 'Africa' | 'Middle East'

export type Country = { id: number; name: string; region: Region; continent: Continent }

const row = (id: number, name: string, region: Region): Country => ({
  id,
  name,
  region,
  continent: region === 'Arab World' ? 'Middle East' : 'Africa',
})

export const COUNTRIES: Country[] = [
  row(1, 'Nigeria', 'West Africa'),
  row(2, 'Ethiopia', 'East Africa'),
  row(3, 'Egypt', 'North Africa'),
  row(4, 'DR Congo', 'Central Africa'),
  row(5, 'Tanzania', 'East Africa'),
  row(6, 'Kenya', 'East Africa'),
  row(7, 'Algeria', 'North Africa'),
  row(8, 'Angola', 'Southern Africa'),
  row(9, 'Benin', 'West Africa'),
  row(10, 'Botswana', 'Southern Africa'),
  row(11, 'Burkina Faso', 'West Africa'),
  row(12, 'Burundi', 'East Africa'),
  row(13, 'Cabo Verde', 'West Africa'),
  row(14, 'Cameroon', 'Central Africa'),
  row(15, 'Central African Republic', 'Central Africa'),
  row(16, 'Chad', 'Central Africa'),
  row(17, 'Comoros', 'East Africa'),
  row(18, 'Republic of Congo', 'Central Africa'),
  row(19, "Cote d'Ivoire", 'West Africa'),
  row(20, 'Djibouti', 'East Africa'),
  row(21, 'Equatorial Guinea', 'Central Africa'),
  row(22, 'Eritrea', 'East Africa'),
  row(23, 'Eswatini', 'Southern Africa'),
  row(24, 'Gabon', 'Central Africa'),
  row(25, 'Gambia', 'West Africa'),
  row(26, 'Ghana', 'West Africa'),
  row(27, 'Guinea', 'West Africa'),
  row(28, 'Guinea-Bissau', 'West Africa'),
  row(29, 'Lesotho', 'Southern Africa'),
  row(30, 'Liberia', 'West Africa'),
  row(31, 'Libya', 'North Africa'),
  row(32, 'Madagascar', 'East Africa'),
  row(33, 'Malawi', 'Southern Africa'),
  row(34, 'Mali', 'West Africa'),
  row(35, 'Mauritania', 'West Africa'),
  row(36, 'Mauritius', 'East Africa'),
  row(37, 'Morocco', 'North Africa'),
  row(38, 'Mozambique', 'Southern Africa'),
  row(39, 'Namibia', 'Southern Africa'),
  row(40, 'Niger', 'West Africa'),
  row(41, 'Rwanda', 'East Africa'),
  row(42, 'Sao Tome and Principe', 'Central Africa'),
  row(43, 'Senegal', 'West Africa'),
  row(44, 'Seychelles', 'East Africa'),
  row(45, 'Sierra Leone', 'West Africa'),
  row(46, 'Somalia', 'East Africa'),
  row(47, 'South Africa', 'Southern Africa'),
  row(48, 'South Sudan', 'East Africa'),
  row(49, 'Sudan', 'North Africa'),
  row(50, 'Togo', 'West Africa'),
  row(51, 'Tunisia', 'North Africa'),
  row(52, 'Uganda', 'East Africa'),
  row(53, 'Zambia', 'Southern Africa'),
  row(54, 'Zimbabwe', 'Southern Africa'),
  row(55, 'Saudi Arabia', 'Arab World'),
  row(56, 'United Arab Emirates', 'Arab World'),
  row(57, 'Iraq', 'Arab World'),
  row(58, 'Jordan', 'Arab World'),
  row(59, 'Lebanon', 'Arab World'),
  row(60, 'Oman', 'Arab World'),
  row(61, 'Yemen', 'Arab World'),
  row(62, 'Kuwait', 'Arab World'),
  row(63, 'Qatar', 'Arab World'),
  row(64, 'Bahrain', 'Arab World'),
  row(65, 'Syria', 'Arab World'),
  row(66, 'Palestine', 'Arab World'),
]

export const REGIONS: Region[] = ['East Africa', 'West Africa', 'North Africa', 'Southern Africa', 'Central Africa', 'Arab World']

export const CONTINENTS: Continent[] = ['Africa', 'Middle East']

/** Eight markets to start with: Kenya plus the largest cities Cuppa can reach. */
export const DEFAULT_SELECTED: number[] = [6, 52, 5, 41, 2, 1, 26, 47]

export const PRESETS: { id: string; label: string; pick: (c: Country) => boolean }[] = [
  { id: 'all', label: 'All 66', pick: () => true },
  { id: 'default', label: 'Starter 8', pick: () => DEFAULT_SELECTED.includes(-1) },
  { id: 'africa', label: 'Africa', pick: c => c.continent === 'Africa' },
  { id: 'east', label: 'East Africa', pick: c => c.region === 'East Africa' },
  { id: 'west', label: 'West Africa', pick: c => c.region === 'West Africa' },
  { id: 'south', label: 'Southern Africa', pick: c => c.region === 'Southern Africa' },
  { id: 'arab', label: 'Middle East', pick: c => c.continent === 'Middle East' },
  { id: 'clear', label: 'Clear', pick: () => false },
]

export type FranchiseTerms = {
  /** Tuk-tuk bars the master franchisee runs inside their territory. */
  unitsPerTerritory: number
  /** One-off fee Cuppa charges for a master territory, in KES. */
  franchiseFee: number
  /** Royalty on franchisee turnover. */
  royaltyPct: number
  /** Margin Cuppa makes supplying coffee and consumables. */
  supplyMarginPct: number
  /** The franchisee's own running costs, as a share of turnover. */
  franchiseeOpexPct: number
}

export const DEFAULT_TERMS: FranchiseTerms = {
  unitsPerTerritory: 2,
  franchiseFee: 2_500_000,
  royaltyPct: 0.08,
  supplyMarginPct: 0.05,
  franchiseeOpexPct: 0.22,
}

export type Selection = { ids: number[]; territories: Record<number, number> }

export function calculateFranchise(
  unit: { cupsPerDay: number; daysPerMonth: number; pricePerCup: number; costPerCup: number },
  terms: FranchiseTerms,
  selection: Selection,
) {
  const perTerritory = {
    units: terms.unitsPerTerritory,
    revenue: terms.unitsPerTerritory * unit.cupsPerDay * unit.pricePerCup * unit.daysPerMonth,
    cogs: terms.unitsPerTerritory * unit.cupsPerDay * unit.costPerCup * unit.daysPerMonth,
  }
  const grossProfit = perTerritory.revenue - perTerritory.cogs
  const royalty = perTerritory.revenue * terms.royaltyPct
  const supply = perTerritory.revenue * terms.supplyMarginPct
  const opex = perTerritory.revenue * terms.franchiseeOpexPct
  const net = grossProfit - royalty - supply - opex
  const payback = net > 0 ? terms.franchiseFee / net : Infinity

  const rows = COUNTRIES.filter(c => selection.ids.includes(c.id)).map(country => {
    const territories = Math.max(1, Math.round(selection.territories[country.id] ?? 1))
    return {
      ...country,
      territories,
      revenue: perTerritory.revenue * territories,
      royalty: royalty * territories,
      supply: supply * territories,
      fees: terms.franchiseFee * territories,
      units: terms.unitsPerTerritory * territories,
    }
  })

  const territories = rows.reduce((sum, r) => sum + r.territories, 0)
  const systemRevenue = rows.reduce((sum, r) => sum + r.revenue, 0)
  const royaltyIncome = rows.reduce((sum, r) => sum + r.royalty, 0)
  const supplyIncome = rows.reduce((sum, r) => sum + r.supply, 0)
  const upfrontFees = rows.reduce((sum, r) => sum + r.fees, 0)

  const byContinent = CONTINENTS.map(continent => {
    const list = rows.filter(r => r.continent === continent)
    return {
      continent,
      territories: list.reduce((s, r) => s + r.territories, 0),
      revenue: list.reduce((s, r) => s + r.revenue, 0),
      royalty: list.reduce((s, r) => s + r.royalty, 0),
    }
  }).filter(c => c.territories > 0)

  return {
    rows,
    territories,
    systemUnits: terms.unitsPerTerritory * territories,
    systemRevenue,
    royaltyIncome,
    supplyIncome,
    upfrontFees,
    franchisorMonthly: royaltyIncome + supplyIncome,
    franchisee: {
      ...perTerritory,
      grossProfit,
      royalty,
      supply,
      opex,
      net,
      paybackMonths: payback,
      margin: perTerritory.revenue > 0 ? net / perTerritory.revenue : 0,
    },
    byContinent,
  }
}

export type FranchiseResult = ReturnType<typeof calculateFranchise>
