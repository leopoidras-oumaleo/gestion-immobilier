import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Home, Plus } from 'lucide-react'
import { api } from '../lib/api'
import type { Dashboard } from '../lib/types'
import { formatPercent, formatSigned } from '../lib/format'
import { cn } from '../lib/cn'
import { Card } from '../components/ui/Card'

export function PropertiesPage() {
  const { data, isPending, isError } = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<Dashboard>('/api/dashboard') })
  return (
    <div className="flex flex-col gap-5 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Mes biens</h1>
        <Link to="/biens/nouveau" className="inline-flex items-center gap-2 rounded-full bg-fg text-bg h-10 px-4 text-sm font-medium">
          <Plus size={16} /> Ajouter un bien
        </Link>
      </div>
      {isPending && <p className="text-muted">Chargement…</p>}
      {isError && <p className="text-loss">Impossible de charger les biens.</p>}
      {data?.properties.length === 0 && <p className="text-muted">Aucun bien pour l'instant.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.properties.map((p) => (
          <Link key={p.id} to={`/biens/${p.id}`}>
            <Card className="p-5 hover:bg-card-hover transition-colors h-full">
              <span className="size-10 rounded-full bg-card-hover grid place-items-center text-muted mb-4"><Home size={18} /></span>
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-muted">{p.city}</p>
              <p className={cn('mt-4 text-xl font-semibold tabular-nums', p.total >= 0 ? 'text-gain' : 'text-loss')}>{formatSigned(p.total)}</p>
              <p className="text-xs text-muted tabular-nums">{formatPercent(p.percent)} de l'apport</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
