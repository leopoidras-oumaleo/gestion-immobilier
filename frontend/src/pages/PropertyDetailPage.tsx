import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import * as Tabs from '@radix-ui/react-tabs'
import { ArrowLeft, Pencil } from 'lucide-react'
import { api } from '../lib/api'
import type { CashflowSummary, Property } from '../lib/types'
import { slicePeriod, type Period } from '../lib/period'
import { todayIso } from '../lib/today'
import { CashflowChart } from '../components/CashflowChart'
import { PeriodSelector } from '../components/PeriodSelector'
import { Headline } from '../components/Headline'
import { InfoTab } from '../components/property/InfoTab'
import { TransactionsTab } from '../components/property/TransactionsTab'
import { EquipmentTab } from '../components/property/EquipmentTab'
import { PERIOD_LABELS } from './DashboardPage'

const tabClass = 'flex-1 h-9 rounded-full text-sm font-medium text-muted data-[state=active]:bg-fg data-[state=active]:text-bg cursor-pointer'

export function PropertyDetailPage() {
  const id = Number(useParams().id)
  const [period, setPeriod] = useState<Period>('TOUT')
  const property = useQuery({ queryKey: ['property', String(id)], queryFn: () => api.get<Property>(`/api/properties/${id}`) })
  const cashflow = useQuery({ queryKey: ['cashflow', id], queryFn: () => api.get<CashflowSummary>(`/api/properties/${id}/cashflow`) })

  if (property.isPending || cashflow.isPending) return <p className="text-muted pt-10">Chargement…</p>
  if (property.isError || cashflow.isError) return <p className="text-loss pt-10">Bien introuvable.</p>

  const p = property.data
  const { points, delta } = slicePeriod(cashflow.data.series, period, todayIso())
  return (
    <div className="flex flex-col gap-6 pt-2">
      <div className="flex items-center justify-between">
        <Link to="/biens" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={16} /> Mes biens</Link>
        <Link to={`/biens/${id}/modifier`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><Pencil size={14} /> Modifier</Link>
      </div>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">{p.name}</h1>
        <p className="text-muted text-sm mb-5">{p.city}</p>
        <Headline label="Cash-flow cumulé" total={cashflow.data.total} percent={cashflow.data.percent} delta={delta} periodLabel={PERIOD_LABELS[period]} />
        <div className="mt-6 -mx-2"><CashflowChart points={points} height={220} /></div>
        <div className="mt-3"><PeriodSelector value={period} onChange={setPeriod} /></div>
      </section>
      <Tabs.Root defaultValue="transactions" className="flex flex-col gap-4">
        <Tabs.List aria-label="Détails du bien" className="flex gap-1 bg-card rounded-full p-1 border border-line/60">
          <Tabs.Trigger value="infos" className={tabClass}>Infos</Tabs.Trigger>
          <Tabs.Trigger value="transactions" className={tabClass}>Transactions</Tabs.Trigger>
          <Tabs.Trigger value="equipements" className={tabClass}>Équipements</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="infos"><InfoTab p={p} /></Tabs.Content>
        <Tabs.Content value="transactions"><TransactionsTab propertyId={id} /></Tabs.Content>
        <Tabs.Content value="equipements"><EquipmentTab propertyId={id} /></Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
