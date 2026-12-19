const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** Centimes → "1 234,56 €" */
export function formatEuros(cents: number): string {
  return euros.format(cents / 100)
}

/** Centimes → "+1 234,56 €" / "−1 234,56 €" (zéro sans signe). */
export function formatSigned(cents: number): string {
  if (cents === 0) return formatEuros(0)
  return (cents > 0 ? '+' : '−') + formatEuros(Math.abs(cents))
}

export function formatPercent(value: number): string {
  const s = Math.abs(value).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return (value > 0 ? '+' : value < 0 ? '−' : '') + s + ' %'
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}
