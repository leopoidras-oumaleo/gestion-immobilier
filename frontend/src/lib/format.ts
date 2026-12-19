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

/** "2026-12-05" → "décembre 2026" */
export function formatMonth(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

/** Valeur d'un <input type="month"> ("2026-03") → date du 1er du mois ("2026-03-01"). */
export const monthToDate = (month: string) => `${month}-01`
