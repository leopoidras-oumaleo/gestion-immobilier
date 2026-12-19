// Miroir exact des DTO du backend (montants en centimes).
export type Loan = {
  bank: string | null
  principal: number
  annualRate: number
  durationMonths: number
  firstPaymentDate: string
  monthlyInsurance: number
  monthlyPayment?: number | null
  remainingPrincipal?: number | null
}

export type Property = {
  id?: number
  name: string
  address: string | null
  postalCode: string | null
  city: string
  surfaceM2: number | null
  type: string | null
  constructionYear: number | null
  purchaseDate: string
  purchasePrice: number
  notaryFees: number
  agencyFees: number
  fileFees: number
  guaranteeFees: number
  annualPropertyTax: number | null
  notes: string | null
  loan: Loan | null
  downPayment?: number
}

export type Category =
  | 'LOYER' | 'CHARGES_COPRO' | 'FRAIS_AGENCE' | 'TRAVAUX' | 'TAXE_FONCIERE'
  | 'ASSURANCE_PNO' | 'FRAIS_GESTION' | 'AUTRE_ENTREE' | 'AUTRE_SORTIE'

export type Direction = 'ENTREE' | 'SORTIE'

export type Transaction = {
  id?: number
  propertyId?: number
  date: string
  amount: number
  direction: Direction
  category: Category
  label: string | null
  note: string | null
}

export type Equipment = {
  id?: number
  propertyId?: number
  name: string
  replacedOn: string
  cost: number | null
  brandModel: string | null
  warrantyMonths: number | null
  note: string | null
  createTransaction?: boolean
}

export type CashflowPoint = { date: string; value: number }

export type CashflowSummary = {
  total: number
  initialOutlay: number
  percent: number | null
  series: CashflowPoint[]
}

export type Dashboard = CashflowSummary & {
  properties: { id: number; name: string; city: string; total: number; percent: number | null }[]
}
