import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

interface FieldProps {
  label: string
  /** null is an empty box. */
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
  prefix?: string
  suffix?: string
  hint?: string
  min?: number
  max?: number
  /** Adds a slider under the box. Its range is only a shortcut, not a limit. */
  slider?: { min: number; max: number; step: number }
}

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

export function Field({
  label,
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  hint,
  min = 0,
  max = 1e9,
  slider,
}: FieldProps) {
  const id = useId()
  // Holds the raw text while typing, so "12." or an empty box is not overwritten.
  const [draft, setDraft] = useState<string | null>(null)
  // Set on focus, so the click that focused the box does not undo select-all.
  const justFocused = useRef(false)

  const clamp = (n: number) => Math.min(Math.max(n, min), max)

  const fill =
    slider && value !== null
    ? ((Math.min(Math.max(value, slider.min), slider.max) - slider.min) /
        (slider.max - slider.min)) *
      100
    : 0

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input">
        {prefix && <span className="affix">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={draft ?? (value === null ? '' : grouped.format(value))}
          onFocus={(e) => {
            // Swap in the unformatted number first, then select it.
            flushSync(() => setDraft(String(value ?? '')))
            e.target.select()
            justFocused.current = true
          }}
          onMouseUp={(e) => {
            if (justFocused.current) e.preventDefault()
            justFocused.current = false
          }}
          onChange={(e) => {
            const text = e.target.value.replace(/[^\d.]/g, '')
            setDraft(text)
            const n = Number(text)
            if (text === '') onChange(null)
            else if (Number.isFinite(n)) onChange(clamp(n))
          }}
          onBlur={() => setDraft(null)}
        />
        {suffix && <span className="affix">{suffix}</span>}
      </div>
      {slider && (
        <input
          type="range"
          aria-label={`${label} slider`}
          {...slider}
          value={value ?? slider.min}
          style={{ '--fill': `${fill}%` } as React.CSSProperties}
          onChange={(e) => {
            setDraft(null)
            onChange(clamp(Number(e.target.value)))
          }}
        />
      )}
      {hint && <p className="hint">{hint}</p>}
    </div>
  )
}
