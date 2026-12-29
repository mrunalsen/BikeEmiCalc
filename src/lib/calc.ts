// The model mirrors "Zero1 Bike Affordability Calculator.xlsx".
// The maths is the same for any vehicle. Comments name the cells on the "GT 650" sheet.

export const AFFORDABILITY_LIMIT = 0.15
export const MIN_DOWNPAYMENT_PCT = 20

export const GEAR_ITEMS = [
  { key: 'guards', label: 'Guards & protection' },
  { key: 'cover', label: 'Vehicle cover' },
  { key: 'interior', label: 'Seat covers & mats' },
  { key: 'electronics', label: 'Electronics' },
  { key: 'safetyGear', label: 'Helmet & safety gear' },
  { key: 'other', label: 'Other' },
] as const

export type GearKey = (typeof GEAR_ITEMS)[number]['key']

export interface Inputs {
  annualIncome: number
  incomeTax: number
  exShowroom: number
  onRoadExtras: number
  downPaymentPct: number
  tenureYears: number
  interestPct: number
  monthlyKm: number
  mileage: number
  fuelPrice: number
  lifespanYears: number
  thirdPartyTotal: number
  firstPartyYearly: number
  maintenanceYearly: number
  extraYearly: number
  gear: Record<GearKey, number>
}

/** Monthly instalment, same as the sheet's PMT(). */
export function emi(principal: number, annualRatePct: number, years: number) {
  const months = years * 12
  if (principal <= 0 || months <= 0) return 0
  const r = annualRatePct / 100 / 12
  if (r === 0) return principal / months
  return (principal * r) / (1 - (1 + r) ** -months)
}

export function calculate(i: Inputs) {
  const life = Math.max(i.lifespanYears, 1)
  const netIncome = Math.max(i.annualIncome - i.incomeTax, 0) // C9
  const onRoad = i.exShowroom + i.onRoadExtras // C14
  const downPayment = (onRoad * i.downPaymentPct) / 100 // C15
  const loan = onRoad - downPayment // C16
  const monthlyEmi = emi(loan, i.interestPct, i.tenureYears) // C19
  const repaid = monthlyEmi * i.tenureYears * 12 // C20
  const interest = repaid - loan
  const buying = downPayment + repaid // C21

  const fuelYearly =
    i.mileage > 0 ? (i.monthlyKm / i.mileage) * i.fuelPrice * 12 : 0 // C28
  const running = fuelYearly * life // C29
  const insurance = i.thirdPartyTotal + i.firstPartyYearly * (life - 1) // C34
  const maintenance = (i.maintenanceYearly + i.extraYearly) * life // C39
  const gear = Object.values(i.gear).reduce((sum, v) => sum + v, 0) // C49

  const lifetime = buying + running + insurance + maintenance + gear
  const yearly = lifetime / life // G12
  const monthly = yearly / 12 // G13
  const share = netIncome > 0 ? monthly / (netIncome / 12) : Infinity // G14
  const affordable = yearly <= AFFORDABILITY_LIMIT * netIncome // G17

  // What the month looks like while the loan is running (F29 to F49).
  const cashFlow = [
    { label: 'EMI', amount: monthlyEmi },
    { label: 'Fuel', amount: fuelYearly / 12 },
    { label: 'Insurance', amount: insurance / life / 12 },
    { label: 'Maintenance', amount: maintenance / life / 12 },
    { label: 'Accessories', amount: gear / life / 12 },
  ]

  // Highest ex-showroom price that still passes, everything else unchanged.
  // Buying cost is linear in the on-road price, so it can be solved directly.
  const dp = i.downPaymentPct / 100
  const costPerRupee =
    dp + emi(1 - dp, i.interestPct, i.tenureYears) * i.tenureYears * 12
  const budgetForBuying =
    AFFORDABILITY_LIMIT * netIncome * life - (lifetime - buying)
  const maxExShowroom =
    costPerRupee > 0
      ? Math.max(budgetForBuying / costPerRupee - i.onRoadExtras, 0)
      : 0

  return {
    life,
    netIncome,
    onRoad,
    downPayment,
    loan,
    monthlyEmi,
    repaid,
    interest,
    buying,
    fuelYearly,
    running,
    insurance,
    maintenance,
    gear,
    lifetime,
    yearly,
    monthly,
    share,
    affordable,
    cashFlow,
    maxExShowroom,
    requiredIncome: yearly / AFFORDABILITY_LIMIT,
  }
}

export type Result = ReturnType<typeof calculate>
