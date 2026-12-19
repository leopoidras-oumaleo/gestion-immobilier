import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../lib/api'
import type { Category, Transaction } from '../../lib/types'
import { formatDate, formatSigned } from '../../lib/format'
import { CATEGORIES, CATEGORY_LABELS } from '../../lib/categories'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Sheet } from '../ui/Sheet'
import { TransactionForm } from './TransactionForm'

const iconBtn = 'p-2 rounded-full text-muted hover:text-fg hover:bg-card-hover cursor-pointer'

export function TransactionsTab({ propertyId }: { propertyId: number }) {
  const [category, setCategory] = useState<Category | ''>('')
  const [editing, setEditing] = useState<Transaction | 'new' | null>(null)
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: ['transactions', propertyId, category],
    queryFn: () => api.get<Transaction[]>(`/api/properties/${propertyId}/transactions${category ? `?category=${category}` : ''}`),
  })
  const refresh = () => queryClient.invalidateQueries()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2 items-center">
        <select aria-label="Filtrer par catégorie" value={category} onChange={(e) => setCategory(e.target.value as Category | '')}
                className="h-10 rounded-full bg-card border border-line px-4 text-sm flex-1 sm:flex-none">
          <option value="">Toutes les catégories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
        <Button onClick={() => setEditing('new')}><Plus size={16} /> Ajouter</Button>
      </div>

      {data?.length === 0 && <p className="text-sm text-muted py-6 text-center">Aucune transaction.</p>}
      {!!data?.length && (
        <Card className="divide-y divide-line/60 overflow-hidden">
          {data.map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{t.label || CATEGORY_LABELS[t.category]}</p>
                <p className="text-xs text-muted">{formatDate(t.date)} · {CATEGORY_LABELS[t.category]}</p>
              </div>
              <span className={cn('font-semibold tabular-nums', t.direction === 'ENTREE' ? 'text-gain' : 'text-fg')}>
                {formatSigned(t.direction === 'ENTREE' ? t.amount : -t.amount)}
              </span>
              <div className="flex">
                <button className={iconBtn} aria-label="Dupliquer le mois suivant" title="Dupliquer le mois suivant"
                        onClick={async () => { await api.post(`/api/transactions/${t.id}/duplicate`); refresh() }}><Copy size={16} /></button>
                <button className={iconBtn} aria-label="Modifier" onClick={() => setEditing(t)}><Pencil size={16} /></button>
                <ConfirmDialog
                  trigger={<button className={iconBtn} aria-label="Supprimer"><Trash2 size={16} /></button>}
                  title="Supprimer cette transaction ?" confirmLabel="Supprimer"
                  onConfirm={async () => { await api.del(`/api/transactions/${t.id}`); refresh() }}
                />
              </div>
            </div>
          ))}
        </Card>
      )}

      <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}
             title={editing === 'new' ? 'Nouvelle transaction' : 'Modifier la transaction'}>
        {editing !== null && (
          <TransactionForm propertyId={propertyId} initial={editing === 'new' ? undefined : editing}
                           onSaved={() => { setEditing(null); refresh() }} />
        )}
      </Sheet>
    </div>
  )
}
