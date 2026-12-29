import { useState } from 'react'
import { AFFORDABILITY_LIMIT } from '../lib/calc'
import type { Result } from '../lib/calc'
import { compactRupees, percent, rupees } from '../lib/format'

const LIMIT_PCT = AFFORDABILITY_LIMIT * 100

function Verdict({ result }: { result: Result }) {
  const { affordable, share, monthly, netIncome } = result
  const budget = (netIncome * AFFORDABILITY_LIMIT) / 12
  const gap = Math.abs(budget - monthly)
  // The meter runs to twice the limit, so the limit sits in the middle.
  const scale = LIMIT_PCT * 2
  const fill = Math.min((share * 100) / scale, 1) * 100

  return (
    <section
      id="verdict"
      className={`card verdict ${affordable ? 'is-yes' : 'is-no'}`}
    >
      <p className="eyebrow">Can you afford it?</p>
      <div className="verdict-head" role="status">
        <span className="badge" aria-hidden="true">
          {affordable ? '✓' : '✕'}
        </span>
        <h2>{affordable ? 'Yes, go for it.' : 'Not yet.'}</h2>
      </div>
      <p className="verdict-text">
        {netIncome <= 0 ? (
          'Enter your income to see the answer.'
        ) : (
          <>
            This vehicle costs <strong>{rupees(monthly)}</strong> a month on
            average, which is{' '}
            <strong>
              {rupees(gap)} {affordable ? 'under' : 'over'}
            </strong>{' '}
            your {rupees(budget)} limit.
          </>
        )}
      </p>

      <div className="meter-value">
        <span>{percent(share)}</span> of monthly income
      </div>
      <div
        className="meter"
        role="meter"
        aria-label="Share of monthly income"
        aria-valuemin={0}
        aria-valuemax={scale}
        aria-valuenow={Number.isFinite(share) ? share * 100 : scale}
        aria-valuetext={percent(share)}
      >
        <div className="meter-fill" style={{ width: `${fill}%` }} />
        <div className="meter-limit" />
      </div>
      <div className="meter-scale">
        <span>0%</span>
        <span>{LIMIT_PCT}% limit</span>
        <span>{scale}%+</span>
      </div>
    </section>
  )
}

function Targets({ result }: { result: Result }) {
  return (
    <div className="tiles two">
      <div className="card tile">
        <p className="eyebrow">Max ex-showroom price</p>
        <p className="figure">{compactRupees(result.maxExShowroom)}</p>
        <p className="hint">on your income, other inputs unchanged</p>
      </div>
      <div className="card tile">
        <p className="eyebrow">Income needed</p>
        <p className="figure">{compactRupees(result.requiredIncome)}</p>
        <p className="hint">a year after tax, for this vehicle</p>
      </div>
    </div>
  )
}

function Breakdown({ result }: { result: Result }) {
  const [active, setActive] = useState<number | null>(null)
  const parts = [
    {
      label: 'Buying',
      note: 'Down payment + EMIs',
      total: result.buying,
    },
    { label: 'Fuel', note: 'Over the whole period', total: result.running },
    {
      label: 'Insurance',
      note: 'Third + first party',
      total: result.insurance,
    },
    {
      label: 'Maintenance',
      note: 'Service and extras',
      total: result.maintenance,
    },
    { label: 'Accessories', note: 'One-time', total: result.gear },
  ]
  const share = (v: number) => (result.lifetime > 0 ? v / result.lifetime : 0)
  const shown = active === null ? null : parts[active]

  return (
    <section className="card">
      <h3>Where the money goes</h3>
      <p className="sub">Total cost over {result.life} years</p>
      <p className="hero-figure">
        {rupees(shown ? shown.total : result.lifetime)}
        <span>
          {shown
            ? `${shown.label} · ${percent(share(shown.total))}`
            : `${rupees(result.yearly)} a year`}
        </span>
      </p>

      <div className="stack" aria-hidden="true">
        {parts.map((p, i) =>
          p.total > 0 ? (
            <div
              key={p.label}
              className={`seg s${i + 1} ${active !== null && active !== i ? 'dim' : ''}`}
              style={{ flexGrow: share(p.total) }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
            />
          ) : null,
        )}
      </div>

      <ul className="legend">
        {parts.map((p, i) => (
          <li
            key={p.label}
            className={active === i ? 'on' : ''}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
          >
            <span className={`dot s${i + 1}`} />
            <span className="name">
              {p.label}
              <small>{p.note}</small>
            </span>
            <span className="amount">
              {rupees(p.total)}
              <small>{percent(share(p.total))}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Loan({ result, years }: { result: Result; years: number }) {
  const rows = [
    ['On-road price', result.onRoad],
    ['Down payment', result.downPayment],
    ['Loan amount', result.loan],
    ['Total interest', result.interest],
    [`Repaid over ${years} years`, result.repaid],
  ] as const

  return (
    <section className="card">
      <h3>Your loan</h3>
      <p className="sub">Monthly EMI for {years * 12} months</p>
      <p className="hero-figure">{rupees(result.monthlyEmi)}</p>
      <dl className="rows">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{rupees(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function CashFlow({ result }: { result: Result }) {
  const total = result.cashFlow.reduce((sum, c) => sum + c.amount, 0)
  return (
    <section className="card">
      <h3>While you're paying the EMI</h3>
      <p className="sub">
        What actually leaves your pocket each month, down payment aside
      </p>
      <p className="hero-figure">
        {rupees(total)}
        <span>
          {percent(
            result.netIncome > 0 ? total / (result.netIncome / 12) : Infinity,
          )}{' '}
          of monthly income
        </span>
      </p>
      <dl className="rows">
        {result.cashFlow.map((c) => (
          <div key={c.label}>
            <dt>{c.label}</dt>
            <dd>{rupees(c.amount)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Waiting({ missing }: { missing: { label: string }[] }) {
  return (
    <div className="results waiting">
      <section id="verdict" className="card">
        <p className="eyebrow">Can you afford it?</p>
        <h2>Fill in your details.</h2>
        <p className="sub">The answer appears once these are entered:</p>
        <ul className="missing">
          {missing.map((m) => (
            <li key={m.label}>{m.label}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function Results({ result, years }: { result: Result; years: number }) {
  return (
    <div className="results">
      <Verdict result={result} />
      <Targets result={result} />
      <Breakdown result={result} />
      <div className="split">
        <Loan result={result} years={years} />
        <CashFlow result={result} />
      </div>
    </div>
  )
}
