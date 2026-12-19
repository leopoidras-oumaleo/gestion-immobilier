import type { Category, Direction } from './types'

export const CATEGORY_LABELS: Record<Category, string> = {
  LOYER: 'Loyer',
  CHARGES_COPRO: 'Charges de copropriété',
  FRAIS_AGENCE: "Frais d'agence",
  TRAVAUX: 'Travaux',
  TAXE_FONCIERE: 'Taxe foncière',
  ASSURANCE_PNO: 'Assurance PNO',
  FRAIS_GESTION: 'Frais de gestion',
  AUTRE_ENTREE: 'Autre (entrée)',
  AUTRE_SORTIE: 'Autre (sortie)',
}

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

export const defaultDirection = (c: Category): Direction => (c === 'LOYER' || c === 'AUTRE_ENTREE' ? 'ENTREE' : 'SORTIE')
