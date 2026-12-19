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

/** null (rien n'a été avancé, ex. prêt à 110 %) → "—". */
export function formatPercent(value: number | null): string {
  if (value == null) return '—'
  const s = Math.abs(value).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return (value > 0 ? '+' : value < 0 ? '−' : '') + s + ' %'
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "1 234,56" / "650.5 €" → centimes ; null si vide ou illisible. */
export function parseEuros(input: string): number | null {
  const s = input.replace(/[\s\u202f\u00a0€]/g, '').replace(',', '.')
  if (s === '' || !/^-?\d+(\.\d{0,2})?$/.test(s)) return null
  return Math.round(Number(s) * 100)
}

/** Centimes → texte modifiable ("1234,56", "1000"). */
export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return ''
  return (cents / 100).toString().replace('.', ',')
}
