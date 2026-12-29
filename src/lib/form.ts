import { GEAR_ITEMS, MIN_DOWNPAYMENT_PCT } from './calc'
import type { GearKey, Inputs } from './calc'

/** What the user has typed so far. null is an empty box. */
export type Form = {
  [K in Exclude<keyof Inputs, 'gear'>]: number | null
} & { gear: Record<GearKey, number | null> }

export const EMPTY_FORM: Form = {
  annualIncome: null,
  incomeTax: null,
  exShowroom: null,
  onRoadExtras: null,
  // Starts at the minimum the calculator allows.
  downPaymentPct: MIN_DOWNPAYMENT_PCT,
  tenureYears: null,
  interestPct: null,
  monthlyKm: null,
  mileage: null,
  fuelPrice: null,
  lifespanYears: null,
  thirdPartyTotal: null,
  firstPartyYearly: null,
  maintenanceYearly: null,
  extraYearly: null,
  gear: Object.fromEntries(GEAR_ITEMS.map((g) => [g.key, null])) as Record<
    GearKey,
    null
  >,
}

/** Without these the answer would be misleading. Everything else counts as 0. */
const REQUIRED = [
  ['annualIncome', 'Annual income'],
  ['exShowroom', 'Ex-showroom price'],
  ['tenureYears', 'Loan tenure'],
  ['interestPct', 'Interest rate'],
  ['monthlyKm', 'Monthly travel'],
  ['mileage', 'Mileage'],
  ['fuelPrice', 'Fuel price'],
  ['lifespanYears', "Years you'll keep the vehicle"],
] as const

export const missingFields = (form: Form) =>
  REQUIRED.filter(([key]) => form[key] === null).map(([key, label]) => ({
    key,
    label,
  }))

export const toInputs = (form: Form): Inputs => ({
  annualIncome: form.annualIncome ?? 0,
  incomeTax: form.incomeTax ?? 0,
  exShowroom: form.exShowroom ?? 0,
  onRoadExtras: form.onRoadExtras ?? 0,
  downPaymentPct: form.downPaymentPct ?? MIN_DOWNPAYMENT_PCT,
  tenureYears: form.tenureYears ?? 0,
  interestPct: form.interestPct ?? 0,
  monthlyKm: form.monthlyKm ?? 0,
  mileage: form.mileage ?? 0,
  fuelPrice: form.fuelPrice ?? 0,
  lifespanYears: form.lifespanYears ?? 0,
  thirdPartyTotal: form.thirdPartyTotal ?? 0,
  firstPartyYearly: form.firstPartyYearly ?? 0,
  maintenanceYearly: form.maintenanceYearly ?? 0,
  extraYearly: form.extraYearly ?? 0,
  gear: Object.fromEntries(
    GEAR_ITEMS.map((g) => [g.key, form.gear[g.key] ?? 0]),
  ) as Record<GearKey, number>,
})
