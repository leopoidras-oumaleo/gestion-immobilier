import type { ReactNode } from 'react'
import type { Property } from '../../lib/types'
import { formatDate, formatEuros } from '../../lib/format'
import { Card } from '../ui/Card'

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right tabular-nums">{value ?? '—'}</span>
    </div>
  )
}

export function InfoTab({ p }: { p: Property }) {
  const fees = p.notaryFees + p.agencyFees + p.fileFees + p.guaranteeFees
  const address = [p.address, [p.postalCode, p.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  return (
    <div className="grid gap-4">
      <Card className="p-5 divide-y divide-line/60">
        <Row label="Adresse" value={address} />
        <Row label="Type" value={p.type} />
        <Row label="Surface" value={p.surfaceM2 != null ? `${p.surfaceM2.toLocaleString('fr-FR')} m²` : null} />
        <Row label="Année de construction" value={p.constructionYear} />
        <Row label="Taxe foncière annuelle" value={p.annualPropertyTax != null ? formatEuros(p.annualPropertyTax) : null} />
        {p.notes && <Row label="Notes" value={p.notes} />}
      </Card>
      <Card className="p-5 divide-y divide-line/60">
        <h3 className="font-semibold pb-2">Achat</h3>
        <Row label="Date d'achat" value={formatDate(p.purchaseDate)} />
        <Row label="Prix" value={formatEuros(p.purchasePrice)} />
        <Row label="Frais de notaire" value={formatEuros(p.notaryFees)} />
        <Row label="Frais d'agence" value={formatEuros(p.agencyFees)} />
        <Row label="Frais de dossier" value={formatEuros(p.fileFees)} />
        <Row label="Frais de garantie" value={formatEuros(p.guaranteeFees)} />
        <Row label="Total des frais" value={formatEuros(fees)} />
        <Row label="Apport" value={<strong>{formatEuros(p.downPayment ?? 0)}</strong>} />
      </Card>
      {p.loan ? (
        <Card className="p-5 divide-y divide-line/60">
          <h3 className="font-semibold pb-2">Prêt</h3>
          <Row label="Banque" value={p.loan.bank} />
          <Row label="Montant emprunté" value={formatEuros(p.loan.principal)} />
          <Row label="Taux" value={`${p.loan.annualRate.toLocaleString('fr-FR')} %`} />
          <Row label="Durée" value={`${p.loan.durationMonths} mois`} />
          <Row label="1re échéance" value={formatDate(p.loan.firstPaymentDate)} />
          <Row label="Mensualité (hors assurance)" value={<strong>{formatEuros(p.loan.monthlyPayment ?? 0)}</strong>} />
          <Row label="Assurance mensuelle" value={formatEuros(p.loan.monthlyInsurance)} />
          <Row label="Capital restant dû" value={formatEuros(p.loan.remainingPrincipal ?? 0)} />
        </Card>
      ) : (
        <Card className="p-5 text-sm text-muted">Pas de prêt sur ce bien.</Card>
      )}
    </div>
  )
}
