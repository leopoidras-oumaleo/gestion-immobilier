import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Home, Plus } from 'lucide-react'
import { api } from '../lib/api'
import type { Dashboard } from '../lib/types'
import { slicePeriod, type Period } from '../lib/period'
import { formatPercent, formatSigned } from '../lib/format'
import { todayIso } from '../lib/today'
import { cn } from '../lib/cn'
import { Card } from '../components/ui/Card'
import { CashflowChart } from '../components/CashflowChart'
import { PeriodSelector } from '../components/PeriodSelector'
import { Headline } from '../components/Headline'

export const PERIOD_LABELS: Record<Period, string> = {
  '1M': 'sur 1 mois', '6M': 'sur 6 mois', '1A': 'sur 1 an', '5A': 'sur 5 ans', TOUT: 'depuis le début',
}

export function DashboardPage() {
  const [period, setPeriod] = useState<Period>('1A')
  const { data, isPending, isError } = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<Dashboard>('/api/dashboard') })

  if (isPending) return <p className="text-muted py-20 text-center">Chargement…</p>
  if (isError) return <p className="text-loss py-20 text-center">Impossible de charger le tableau de bord.</p>

  if (data.properties.length === 0) {
    return (
      <Card className="p-10 mt-10 text-center flex flex-col items-center gap-4">
        <Home className="text-muted" size={32} />
        <p className="text-lg font-medium">Aucun bien pour l'instant</p>
        <p className="text-muted text-sm max-w-xs">Ajoutez votre premier appartement pour suivre sa rentabilité.</p>
        <Link to="/biens/nouveau" className="inline-flex items-center gap-2 rounded-full bg-fg text-bg h-10 px-4 text-sm font-medium">
          <Plus size={16} /> Ajouter un bien
        </Link>
      </Card>
    )
  }

  const { points, delta } = slicePeriod(data.series, period, todayIso())
  return (
    <div className="flex flex-col gap-6">
      <section className="pt-4">
        <Headline label="Cash-flow cumulé" total={data.total} percent={data.percent} delta={delta} periodLabel={PERIOD_LABELS[period]} />
        <div className="mt-6 -mx-2"><CashflowChart points={points} height={260} /></div>
        <div className="mt-3"><PeriodSelector value={period} onChange={setPeriod} /></div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Mes biens</h2>
        <Card className="divide-y divide-line/60 overflow-hidden">
          {data.properties.map((p) => (
            <Link key={p.id} to={`/biens/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-card-hover transition-colors">
              <span className="size-10 rounded-full bg-card-hover grid place-items-center text-muted"><Home size={18} /></span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{p.name}</span>
                <span className="block text-sm text-muted">{p.city}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className={cn('block font-semibold', p.total >= 0 ? 'text-gain' : 'text-loss')}>{formatSigned(p.total)}</span>
                <span className="block text-xs text-muted">{formatPercent(p.percent)}</span>
              </span>
            </Link>
          ))}
        </Card>
      </section>
    </div>
  )
}
