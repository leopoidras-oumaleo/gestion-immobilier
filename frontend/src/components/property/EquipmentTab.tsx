import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2, Wrench } from 'lucide-react'
import { api } from '../../lib/api'
import type { Equipment } from '../../lib/types'
import { formatDate, formatEuros } from '../../lib/format'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Sheet } from '../ui/Sheet'
import { EquipmentForm } from './EquipmentForm'

const iconBtn = 'p-2 rounded-full text-muted hover:text-fg hover:bg-card-hover cursor-pointer'

export function EquipmentTab({ propertyId }: { propertyId: number }) {
  const [editing, setEditing] = useState<Equipment | 'new' | null>(null)
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: ['equipments', propertyId],
    queryFn: () => api.get<Equipment[]>(`/api/properties/${propertyId}/equipments`),
  })
  const refresh = () => queryClient.invalidateQueries()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditing('new')}><Plus size={16} /> Ajouter un changement</Button>
      </div>
      {data?.length === 0 && <p className="text-sm text-muted py-6 text-center">Aucun équipement changé pour l'instant.</p>}
      {!!data?.length && (
        <Card className="divide-y divide-line/60 overflow-hidden">
          {data.map((e) => (
            <div key={e.id} className="flex items-center gap-3 px-4 py-3">
              <span className="size-9 rounded-full bg-card-hover grid place-items-center text-muted shrink-0"><Wrench size={16} /></span>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{e.name}{e.brandModel && <span className="text-muted font-normal"> · {e.brandModel}</span>}</p>
                <p className="text-xs text-muted">
                  Changé le {formatDate(e.replacedOn)}
                  {e.warrantyMonths != null && ` · garantie ${e.warrantyMonths} mois`}
                </p>
              </div>
              {e.cost != null && <span className="tabular-nums text-sm">{formatEuros(e.cost)}</span>}
              <div className="flex">
                <button className={iconBtn} aria-label="Modifier" onClick={() => setEditing(e)}><Pencil size={16} /></button>
                <ConfirmDialog
                  trigger={<button className={iconBtn} aria-label="Supprimer"><Trash2 size={16} /></button>}
                  title="Supprimer ce changement ?" description="La dépense Travaux éventuelle reste dans les transactions."
                  confirmLabel="Supprimer"
                  onConfirm={async () => { await api.del(`/api/equipments/${e.id}`); refresh() }}
                />
              </div>
            </div>
          ))}
        </Card>
      )}
      <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}
             title={editing === 'new' ? 'Nouvel équipement' : "Modifier l'équipement"}>
        {editing !== null && (
          <EquipmentForm propertyId={propertyId} initial={editing === 'new' ? undefined : editing}
                         onSaved={() => { setEditing(null); refresh() }} />
        )}
      </Sheet>
    </div>
  )
}
