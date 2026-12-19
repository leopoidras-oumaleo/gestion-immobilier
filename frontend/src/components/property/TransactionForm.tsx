import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../../lib/api'
import type { Category, Direction, Transaction } from '../../lib/types'
import { centsToInput, monthToDate, parseEuros } from '../../lib/format'
import { CATEGORIES, CATEGORY_LABELS, defaultDirection } from '../../lib/categories'
import { todayIso } from '../../lib/today'
import { labelOrDefault } from '../../lib/transactions'
import { Button } from '../ui/Button'
import { Field, SelectField } from '../ui/Field'

export function TransactionForm({ propertyId, initial, onSaved }: {
  propertyId: number; initial?: Transaction; onSaved: () => void
}) {
  const [category, setCategory] = useState<Category>(initial?.category ?? 'LOYER')
  const [direction, setDirection] = useState<Direction>(initial?.direction ?? 'ENTREE')
  const [month, setMonth] = useState((initial?.date ?? todayIso()).slice(0, 7))
  const [amount, setAmount] = useState(centsToInput(initial?.amount))
  const [label, setLabel] = useState(initial?.label ?? '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function submit(e: FormEvent) {
    e.preventDefault()
    const cents = parseEuros(amount)
    if (cents === null || cents <= 0) return setErrors({ amount: 'Le montant doit être positif' })
    if (!month) return setErrors({ date: 'Le mois est obligatoire' })
    const body = { date: monthToDate(month), amount: cents, direction, category, label: labelOrDefault(label, category, month), note: note.trim() || null }
    try {
      if (initial?.id) await api.put(`/api/transactions/${initial.id}`, body)
      else await api.post(`/api/properties/${propertyId}/transactions`, body)
      onSaved()
    } catch (err) {
      setErrors(err instanceof ApiError && err.errors ? err.errors : { form: "L'enregistrement a échoué" })
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <SelectField label="Catégorie" value={category} onChange={(e) => {
        const c = e.target.value as Category
        setCategory(c)
        setDirection(defaultDirection(c))
      }}>
        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
      </SelectField>
      <SelectField label="Sens" value={direction} onChange={(e) => setDirection(e.target.value as Direction)}>
        <option value="ENTREE">Entrée d'argent</option>
        <option value="SORTIE">Sortie d'argent</option>
      </SelectField>
      <Field label="Montant (€)" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} autoFocus />
      <Field label="Mois" type="month" value={month} onChange={(e) => setMonth(e.target.value)} error={errors.date} />
      <Field label="Libellé" value={label} onChange={(e) => setLabel(e.target.value)} placeholder={labelOrDefault('', category, month)} />
      <Field label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
      {errors.form && <p role="alert" className="text-sm text-loss">{errors.form}</p>}
      <Button type="submit" className="mt-2">Enregistrer</Button>
    </form>
  )
}
