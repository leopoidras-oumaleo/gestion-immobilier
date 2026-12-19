import { useId } from 'react'
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CashflowPoint } from '../lib/types'
import { formatDate, formatSigned } from '../lib/format'

const GAIN = 'var(--color-gain)'
const LOSS = 'var(--color-loss)'

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: CashflowPoint }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl bg-card-hover border border-line px-3 py-2 text-xs shadow-xl">
      <div className="text-muted">{formatDate(p.date)}</div>
      <div className="font-semibold text-fg tabular-nums">{formatSigned(p.value)}</div>
    </div>
  )
}

/** Courbe du cash-flow cumulé (trait droit entre deux valeurs), verte si la dernière valeur est ≥ 0, rouge sinon. */
export function CashflowChart({ points, height = 240 }: { points: CashflowPoint[]; height?: number }) {
  const gradientId = useId()
  if (points.length === 0) {
    return <div style={{ height }} className="grid place-items-center text-sm text-muted">Ajoutez une transaction pour voir la courbe</div>
  }
  const color = points[points.length - 1].value >= 0 ? GAIN : LOSS
  const data = points.map((p) => ({ ...p, t: new Date(p.date + 'T00:00:00Z').getTime() }))
  return (
    <div style={{ height }} role="img" aria-label="Évolution du cash-flow cumulé">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} hide />
          {/* 1 centime de marge : une courbe plate (un seul montant) reste visible */}
          <YAxis hide domain={[(min: number) => min - 1, (max: number) => max + 1]} />
          <ReferenceLine y={0} stroke="var(--color-line)" strokeDasharray="3 4" />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--color-muted)', strokeWidth: 1 }} />
          <Area type="linear" dataKey="value" baseValue="dataMin" stroke={color} strokeWidth={2} fill={`url(#${gradientId})`}
                isAnimationActive animationDuration={500} activeDot={{ r: 4, stroke: 'var(--color-card)', strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
