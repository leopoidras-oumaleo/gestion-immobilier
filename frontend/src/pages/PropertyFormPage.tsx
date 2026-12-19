import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '../lib/api'
import type { Property } from '../lib/types'
import { centsToInput, parseEuros } from '../lib/format'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, SelectField } from '../components/ui/Field'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'

// Valeurs du formulaire, toutes en texte tant que l'utilisateur tape.
const EMPTY = {
  name: '', address: '', postalCode: '', city: '', surfaceM2: '', type: '', constructionYear: '',
  purchaseDate: '', purchasePrice: '', notaryFees: '', agencyFees: '', fileFees: '', guaranteeFees: '',
  annualPropertyTax: '', notes: '',
  hasLoan: false, bank: '', principal: '', annualRate: '', durationMonths: '', firstPaymentDate: '', monthlyInsurance: '',
}
type FormState = typeof EMPTY

function fromProperty(p: Property): FormState {
  return {
    name: p.name, address: p.address ?? '', postalCode: p.postalCode ?? '', city: p.city,
    surfaceM2: p.surfaceM2?.toString().replace('.', ',') ?? '', type: p.type ?? '', constructionYear: p.constructionYear?.toString() ?? '',
    purchaseDate: p.purchaseDate, purchasePrice: centsToInput(p.purchasePrice), notaryFees: centsToInput(p.notaryFees),
    agencyFees: centsToInput(p.agencyFees), fileFees: centsToInput(p.fileFees), guaranteeFees: centsToInput(p.guaranteeFees),
    annualPropertyTax: centsToInput(p.annualPropertyTax), notes: p.notes ?? '',
    hasLoan: !!p.loan, bank: p.loan?.bank ?? '', principal: centsToInput(p.loan?.principal),
    annualRate: p.loan?.annualRate.toString().replace('.', ',') ?? '', durationMonths: p.loan?.durationMonths.toString() ?? '',
    firstPaymentDate: p.loan?.firstPaymentDate ?? '', monthlyInsurance: centsToInput(p.loan?.monthlyInsurance),
  }
}

const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')))
const text = (s: string) => (s.trim() === '' ? null : s.trim())

/** Convertit le formulaire en DTO ; renvoie les erreurs de saisie des montants. */
function toProperty(f: FormState): { dto?: Property; errors: Record<string, string> } {
  const errors: Record<string, string> = {}
  const money = (key: string, value: string, required = false) => {
    if (value.trim() === '') { if (required) errors[key] = 'Montant obligatoire'; return null }
    const c = parseEuros(value)
    if (c === null) errors[key] = 'Montant invalide (ex. 1 234,56)'
    return c
  }
  if (!f.name.trim()) errors.name = 'Le nom est obligatoire'
  if (!f.city.trim()) errors.city = 'La ville est obligatoire'
  if (!f.purchaseDate) errors.purchaseDate = "La date d'achat est obligatoire"
  if (f.hasLoan && !f.firstPaymentDate) errors.firstPaymentDate = 'La date de 1re échéance est obligatoire'
  const dto: Property = {
    name: f.name.trim(), address: text(f.address), postalCode: text(f.postalCode), city: f.city.trim(),
    surfaceM2: num(f.surfaceM2), type: text(f.type), constructionYear: num(f.constructionYear),
    purchaseDate: f.purchaseDate, purchasePrice: money('purchasePrice', f.purchasePrice, true) ?? 0,
    notaryFees: money('notaryFees', f.notaryFees) ?? 0, agencyFees: money('agencyFees', f.agencyFees) ?? 0,
    fileFees: money('fileFees', f.fileFees) ?? 0, guaranteeFees: money('guaranteeFees', f.guaranteeFees) ?? 0,
    annualPropertyTax: money('annualPropertyTax', f.annualPropertyTax), notes: text(f.notes),
    loan: f.hasLoan ? {
      bank: text(f.bank), principal: money('loan.principal', f.principal, true) ?? 0,
      annualRate: num(f.annualRate) ?? 0, durationMonths: num(f.durationMonths) ?? 0,
      firstPaymentDate: f.firstPaymentDate, monthlyInsurance: money('loan.monthlyInsurance', f.monthlyInsurance) ?? 0,
    } : null,
  }
  return Object.keys(errors).length ? { errors } : { dto, errors }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-semibold mb-4">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  )
}

const TYPES = ['Studio', 'T1', 'T2', 'T3', 'T4', 'T5+', 'Maison', 'Parking', 'Autre']

export function PropertyFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const existing = useQuery({ queryKey: ['property', id], queryFn: () => api.get<Property>(`/api/properties/${id}`), enabled: !!id })
  const [f, setF] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (existing.data) setF(fromProperty(existing.data)) }, [existing.data])

  const bind = (key: keyof FormState) => ({
    value: f[key] as string,
    onChange: (e: { target: { value: string } }) => {
      setF({ ...f, [key]: e.target.value })
      setErrors(({ [key]: _a, [`loan.${key}`]: _b, ...rest }) => rest)
    },
    error: errors[key] ?? errors[`loan.${key}`],
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const { dto, errors: local } = toProperty(f)
    setErrors(local)
    if (!dto) return
    setBusy(true)
    try {
      const saved = id ? await api.put<Property>(`/api/properties/${id}`, dto) : await api.post<Property>('/api/properties', dto)
      await queryClient.invalidateQueries()
      navigate(`/biens/${saved.id}`)
    } catch (err) {
      setErrors(err instanceof ApiError && err.errors ? err.errors : { form: "L'enregistrement a échoué" })
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    await api.del(`/api/properties/${id}`)
    queryClient.removeQueries({ queryKey: ['property', id] })
    await queryClient.invalidateQueries()
    navigate('/biens')
  }

  if (id && existing.isPending) return <p className="text-muted pt-10">Chargement…</p>

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 pt-4" noValidate>
      <h1 className="text-2xl font-semibold tracking-tight">{id ? 'Modifier le bien' : 'Ajouter un bien'}</h1>

      <Section title="Le bien">
        <Field label="Nom *" placeholder="T2 Lyon 3e" {...bind('name')} />
        <SelectField label="Type" {...bind('type')}>
          <option value="">—</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </SelectField>
        <Field label="Adresse" className="sm:col-span-2" {...bind('address')} />
        <Field label="Code postal" inputMode="numeric" {...bind('postalCode')} />
        <Field label="Ville *" {...bind('city')} />
        <Field label="Surface (m²)" inputMode="decimal" {...bind('surfaceM2')} />
        <Field label="Année de construction" inputMode="numeric" {...bind('constructionYear')} />
      </Section>

      <p className="text-sm text-muted">Ces informations sont là pour mémoire : seule la saisie des transactions compte dans la rentabilité.</p>

      <Section title="Achat">
        <Field label="Date d'achat *" type="date" {...bind('purchaseDate')} />
        <Field label="Prix d'achat (€) *" inputMode="decimal" {...bind('purchasePrice')} />
        <Field label="Frais de notaire (€)" inputMode="decimal" {...bind('notaryFees')} />
        <Field label="Frais d'agence (€)" inputMode="decimal" {...bind('agencyFees')} />
        <Field label="Frais de dossier (€)" inputMode="decimal" {...bind('fileFees')} />
        <Field label="Frais de garantie (€)" inputMode="decimal" {...bind('guaranteeFees')} />
        <Field label="Taxe foncière annuelle (€)" inputMode="decimal" hint="Pour info : saisissez-la en transaction quand vous la payez."
               {...bind('annualPropertyTax')} />
      </Section>

      <Card className="p-5 sm:p-6">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold">J'ai un prêt</span>
          <input type="checkbox" className="size-5 accent-white" checked={f.hasLoan} onChange={(e) => setF({ ...f, hasLoan: e.target.checked })} />
        </label>
        {f.hasLoan && (
          <div className="grid gap-4 sm:grid-cols-2 mt-4">
            <Field label="Banque" {...bind('bank')} />
            <Field label="Montant emprunté (€) *" inputMode="decimal" {...bind('principal')} />
            <Field label="Taux annuel (%) *" inputMode="decimal" placeholder="3,5" {...bind('annualRate')} />
            <Field label="Durée (mois) *" inputMode="numeric" placeholder="240" {...bind('durationMonths')} />
            <Field label="Date de 1re échéance *" type="date" {...bind('firstPaymentDate')} />
            <Field label="Assurance mensuelle (€)" inputMode="decimal" {...bind('monthlyInsurance')} />
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <Field label="Notes" {...bind('notes')} />
      </Card>

      {errors.form && <p role="alert" className="text-sm text-loss">{errors.form}</p>}
      {Object.keys(errors).length > 0 && !errors.form && <p role="alert" className="text-sm text-loss">Corrigez les champs en rouge.</p>}

      <div className="flex items-center justify-between gap-2">
        {id ? (
          <ConfirmDialog
            trigger={<Button type="button" variant="danger">Supprimer</Button>}
            title="Supprimer ce bien et toutes ses données ?"
            description="Le prêt, les transactions et les équipements seront aussi supprimés."
            confirmLabel="Supprimer"
            onConfirm={remove}
          />
        ) : <span />}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Annuler</Button>
          <Button type="submit" disabled={busy}>Enregistrer</Button>
        </div>
      </div>
    </form>
  )
}
