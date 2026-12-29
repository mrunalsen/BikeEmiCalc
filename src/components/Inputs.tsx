import { GEAR_ITEMS, MIN_DOWNPAYMENT_PCT } from '../lib/calc'
import type { Result } from '../lib/calc'
import { rupees } from '../lib/format'
import type { Form } from '../lib/form'
import { Field } from './Field'

interface Props {
  form: Form
  result: Result
  set: <K extends keyof Form>(key: K, value: Form[K]) => void
}

export function InputPanel({ form, result, set }: Props) {
  return (
    <div className="inputs">
      <section className="card">
        <h2>
          <span className="step">1</span> Your income
        </h2>
        <Field
          label="Annual income"
          placeholder="e.g. 7,20,000"
          prefix="₹"
          value={form.annualIncome}
          onChange={(v) => set('annualIncome', v)}
          slider={{ min: 100000, max: 5000000, step: 10000 }}
        />
        <Field
          label="Income tax per year"
          placeholder="0"
          prefix="₹"
          value={form.incomeTax}
          onChange={(v) => set('incomeTax', v)}
        />
        {form.annualIncome !== null && (
          <p className="derived">
            In hand <strong>{rupees(result.netIncome / 12)}</strong> a month
          </p>
        )}
      </section>

      <section className="card">
        <h2>
          <span className="step">2</span> Vehicle & loan
        </h2>
        <Field
          label="Ex-showroom price"
          placeholder="e.g. 8,00,000"
          prefix="₹"
          value={form.exShowroom}
          onChange={(v) => set('exShowroom', v)}
          slider={{ min: 50000, max: 5000000, step: 10000 }}
        />
        <Field
          label="Road tax, insurance & others"
          placeholder="e.g. 1,00,000"
          prefix="₹"
          value={form.onRoadExtras}
          onChange={(v) => set('onRoadExtras', v)}
        />
        <Field
          label="Down payment"
          suffix="%"
          value={form.downPaymentPct}
          min={MIN_DOWNPAYMENT_PCT}
          max={100}
          onChange={(v) => set('downPaymentPct', v)}
          slider={{ min: MIN_DOWNPAYMENT_PCT, max: 100, step: 1 }}
          hint={
            form.exShowroom === null
              ? `Minimum ${MIN_DOWNPAYMENT_PCT}%.`
              : `${rupees(result.downPayment)} of ${rupees(result.onRoad)} on-road. Minimum ${MIN_DOWNPAYMENT_PCT}%.`
          }
        />
        <div className="pair">
          <Field
            label="Loan tenure"
          placeholder="e.g. 5"
            suffix="yrs"
            value={form.tenureYears}
            min={1}
            max={10}
            onChange={(v) => set('tenureYears', v)}
            slider={{ min: 1, max: 7, step: 1 }}
          />
          <Field
            label="Interest rate"
          placeholder="e.g. 12"
            suffix="%"
            value={form.interestPct}
            max={40}
            onChange={(v) => set('interestPct', v)}
            slider={{ min: 6, max: 24, step: 0.25 }}
          />
        </div>
      </section>

      <section className="card">
        <h2>
          <span className="step">3</span> Running it
        </h2>
        <Field
          label="Monthly travel"
          placeholder="e.g. 800"
          suffix="km"
          value={form.monthlyKm}
          onChange={(v) => set('monthlyKm', v)}
          slider={{ min: 100, max: 3000, step: 50 }}
        />
        <div className="pair">
          <Field
            label="Mileage"
          placeholder="e.g. 18"
            suffix="km/l"
            value={form.mileage}
            min={1}
            max={150}
            onChange={(v) => set('mileage', v)}
            hint="CNG: km/kg. Electric: km/kWh."
          />
          <Field
            label="Fuel price"
          placeholder="e.g. 100"
            prefix="₹"
            suffix="/l"
            value={form.fuelPrice}
            onChange={(v) => set('fuelPrice', v)}
            hint="CNG: per kg. Electric: per kWh."
          />
        </div>
        <Field
          label="Years you'll keep the vehicle"
          placeholder="e.g. 8"
          suffix="yrs"
          value={form.lifespanYears}
          min={1}
          max={30}
          onChange={(v) => set('lifespanYears', v)}
          slider={{ min: 1, max: 15, step: 1 }}
        />
      </section>

      <details className="card">
        <summary>
          <h2>
            <span className="step">4</span> Insurance & maintenance
          </h2>
          <span className="summary-value">
            {result.insurance + result.maintenance > 0
              ? rupees(result.insurance + result.maintenance)
              : 'Optional'}
          </span>
        </summary>
        <Field
          label="Third-party premium"
          placeholder="0"
          prefix="₹"
          value={form.thirdPartyTotal}
          onChange={(v) => set('thirdPartyTotal', v)}
          hint="One total for all the years, not per year."
        />
        <Field
          label="First-party premium per year"
          placeholder="0"
          prefix="₹"
          value={form.firstPartyYearly}
          onChange={(v) => set('firstPartyYearly', v)}
          hint="Counted from the 2nd year."
        />
        <Field
          label="Annual maintenance"
          placeholder="0"
          prefix="₹"
          value={form.maintenanceYearly}
          onChange={(v) => set('maintenanceYearly', v)}
        />
        <Field
          label="Additional expenses per year"
          placeholder="0"
          prefix="₹"
          value={form.extraYearly}
          onChange={(v) => set('extraYearly', v)}
        />
      </details>

      <details className="card">
        <summary>
          <h2>
            <span className="step">5</span> Accessories
          </h2>
          <span className="summary-value">
            {result.gear > 0 ? rupees(result.gear) : 'Optional'}
          </span>
        </summary>
        <div className="pair">
          {GEAR_ITEMS.map(({ key, label }) => (
            <Field
              key={key}
              label={label}
              placeholder="0"
              prefix="₹"
              value={form.gear[key]}
              onChange={(v) => set('gear', { ...form.gear, [key]: v })}
            />
          ))}
        </div>
      </details>
    </div>
  )
}
