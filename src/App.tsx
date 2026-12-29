import { useEffect, useState } from 'react'
import { InputPanel } from './components/Inputs'
import { Results, Waiting } from './components/Results'
import { calculate } from './lib/calc'
import { percent, rupees } from './lib/format'
import { EMPTY_FORM, missingFields, toInputs } from './lib/form'
import type { Form } from './lib/form'

// Old name kept so details people already saved still load.
const STORAGE_KEY = 'bike-calc-form'

function loadForm(): Form {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!saved) return EMPTY_FORM
    return {
      ...EMPTY_FORM,
      ...saved,
      gear: { ...EMPTY_FORM.gear, ...saved.gear },
    }
  } catch {
    return EMPTY_FORM
  }
}

function App() {
  const [form, setForm] = useState(loadForm)
  const result = calculate(toInputs(form))
  const missing = missingFields(form)
  const ready = missing.length === 0

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch {
      // Storage can be blocked; the calculator still works without it.
    }
  }, [form])

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  return (
    <>
      <header className="top">
        <p className="kicker">Vehicle EMI & affordability calculator</p>
        <h1>
          Know the <em>real</em> cost before you buy.
        </h1>
        <p className="lede">
          EMI is only the start. This adds fuel, insurance, maintenance and accessories,
          then checks it all against 15% of your income.
        </p>
        <button type="button" className="clear" onClick={() => setForm(EMPTY_FORM)}>
          Clear all
        </button>
      </header>

      <main className="layout">
        <InputPanel form={form} result={result} set={set} />
        {ready ? (
          <Results result={result} years={form.tenureYears ?? 0} />
        ) : (
          <Waiting missing={missing} />
        )}
      </main>

      <footer>
        Based on the Zero1 affordability spreadsheet. Estimates only, not financial
        advice.
      </footer>

      {ready && (
        <a
          href="#verdict"
          className={`dock ${result.affordable ? 'is-yes' : 'is-no'}`}
        >
          <span className="badge" aria-hidden="true">
            {result.affordable ? '✓' : '✕'}
          </span>
          <span>
            <strong>
              {result.affordable ? 'Affordable' : 'Not affordable'}
            </strong>
            <small>{percent(result.share)} of income</small>
          </span>
          <span className="dock-amount">
            {rupees(result.monthly)}
            <small>per month</small>
          </span>
        </a>
      )}
    </>
  )
}

export default App
