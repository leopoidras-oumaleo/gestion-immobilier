import { formatPercent, formatSigned } from '../lib/format'
import { cn } from '../lib/cn'

/** Gros chiffre façon appli de bourse : total, % et variation sur la période. */
export function Headline({ label, total, percent, delta, periodLabel }: {
  label: string; total: number; percent: number | null; delta: number; periodLabel: string
}) {
  const tone = (v: number) => (v >= 0 ? 'text-gain' : 'text-loss')
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p className={cn('text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums mt-1', tone(total))}>
        {formatSigned(total)}
      </p>
      <p className="mt-2 text-sm tabular-nums">
        <span className={tone(delta)}>{delta >= 0 ? '▲' : '▼'} {formatSigned(delta)}</span>
        <span className="text-muted"> · {periodLabel}</span>
        {percent != null && <span className="text-muted"> · {formatPercent(percent)} de l'apport</span>}
      </p>
    </div>
  )
}
