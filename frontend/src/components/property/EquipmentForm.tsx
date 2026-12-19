import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../../lib/api'
import type { Equipment } from '../../lib/types'
import { centsToInput, parseEuros } from '../../lib/format'
import { todayIso } from '../../lib/today'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'

const SUGGESTIONS = ['Lave-vaisselle', 'Réfrigérateur', 'Lave-linge', 'Four', 'Plaques de cuisson', 'Hotte',
  'Chaudière', 'Chauffe-eau', 'Radiateur', 'Climatisation', 'Volets', 'Fenêtres', 'Serrure', 'Peinture', 'Sol']

export function EquipmentForm({ propertyId, initial, onSaved }: {
  propertyId: number; initial?: Equipment; onSaved: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [replacedOn, setReplacedOn] = useState(initial?.replacedOn ?? todayIso())
  const [cost, setCost] = useState(centsToInput(initial?.cost))
  const [brandModel, setBrandModel] = useState(initial?.brandModel ?? '')
  const [warranty, setWarranty] = useState(initial?.warrantyMonths?.toString() ?? '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [createTransaction, setCreateTransaction] = useState(!initial)
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function submit(e: FormEvent) {
    e.preventDefault()
    const cents = cost.trim() === '' ? null : parseEuros(cost)
    if (cost.trim() !== '' && (cents === null || cents < 0)) return setErrors({ cost: 'Montant invalide' })
    const body = {
      name: name.trim(), replacedOn, cost: cents, brandModel: brandModel.trim() || null,
      warrantyMonths: warranty.trim() === '' ? null : Number(warranty), note: note.trim() || null,
      createTransaction: !initial && createTransaction,
    }
    try {
      if (initial?.id) await api.put(`/api/equipments/${initial.id}`, body)
      else await api.post(`/api/properties/${propertyId}/equipments`, body)
      onSaved()
    } catch (err) {
      setErrors(err instanceof ApiError && err.errors ? err.errors : { form: "L'enregistrement a échoué" })
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field label="Équipement" list="equipment-suggestions" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoFocus />
      <datalist id="equipment-suggestions">{SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
      <Field label="Date de remplacement" type="date" value={replacedOn} onChange={(e) => setReplacedOn(e.target.value)} error={errors.replacedOn} />
      <Field label="Coût (€)" inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} error={errors.cost} />
      <Field label="Marque / modèle" value={brandModel} onChange={(e) => setBrandModel(e.target.value)} />
      <Field label="Garantie (mois)" inputMode="numeric" value={warranty} onChange={(e) => setWarranty(e.target.value)} error={errors.warrantyMonths} />
      <Field label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
      {!initial && (
        <label className="flex items-center gap-3 text-sm cursor-pointer">
          <input type="checkbox" className="size-4 accent-white" checked={createTransaction} onChange={(e) => setCreateTransaction(e.target.checked)} />
          Ajouter aussi la dépense en Travaux
        </label>
      )}
      {errors.form && <p role="alert" className="text-sm text-loss">{errors.form}</p>}
      <Button type="submit" className="mt-2">Enregistrer</Button>
    </form>
  )
}
