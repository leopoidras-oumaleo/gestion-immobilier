import { PERIODS, type Period } from '../lib/period'
import { cn } from '../lib/cn'

const LABELS: Record<Period, string> = { '1M': '1M', '6M': '6M', '1A': '1A', '5A': '5A', TOUT: 'Tout' }

export function PeriodSelector({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="radiogroup" aria-label="Période" className="flex justify-between sm:justify-start sm:gap-2">
      {PERIODS.map((p) => (
        <button
          key={p}
          role="radio"
          aria-checked={value === p}
          onClick={() => onChange(p)}
          className={cn('h-8 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer',
            value === p ? 'bg-card-hover text-fg' : 'text-muted hover:text-fg')}
        >
          {LABELS[p]}
        </button>
      ))}
    </div>
  )
}
