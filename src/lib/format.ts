const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const rupees = (n: number) => rupeeFormat.format(Math.round(n))

/** Short Indian form: 5.36 L, 1.2 Cr. */
export function compactRupees(n: number) {
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`
  return rupees(n)
}

export const percent = (ratio: number) =>
  Number.isFinite(ratio) ? `${(ratio * 100).toFixed(1)}%` : '—'
