import type { CashflowPoint } from './types'

export type Period = '1M' | '6M' | '1A' | '5A' | 'TOUT'

export const PERIODS: Period[] = ['1M', '6M', '1A', '5A', 'TOUT']

const MONTHS: Record<Exclude<Period, 'TOUT'>, number> = { '1M': 1, '6M': 6, '1A': 12, '5A': 60 }

function minusMonths(iso: string, months: number): string {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCMonth(d.getUTCMonth() - months)
  return d.toISOString().slice(0, 10)
}

/**
 * Garde la partie de la série visible sur la période, et la variation sur cette période
 * (dernière valeur − valeur juste avant le début, 0 si le bien n'existait pas encore).
 */
export function slicePeriod(series: CashflowPoint[], period: Period, today: string): { points: CashflowPoint[]; delta: number } {
  if (series.length === 0) return { points: [], delta: 0 }
  const last = series[series.length - 1].value
  if (period === 'TOUT') return { points: series, delta: last }
  const start = minusMonths(today, MONTHS[period])
  const before = series.filter((p) => p.date < start)
  const inside = series.filter((p) => p.date >= start)
  const startValue = before.length ? before[before.length - 1].value : 0
  const points = before.length && inside[0]?.date !== start ? [{ date: start, value: startValue }, ...inside] : inside
  return { points, delta: last - startValue }
}
