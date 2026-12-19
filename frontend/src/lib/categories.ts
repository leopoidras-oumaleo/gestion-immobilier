import type { Category, Direction } from './types'

export const CATEGORY_LABELS: Record<Category, string> = {
  LOYER: 'Loyer',
  ACOMPTE: 'Acompte',
  MENSUALITE_BANCAIRE: 'Mensualité bancaire',
  CHARGES_COPRO: 'Charges de copropriété',
  FRAIS_AGENCE: "Frais d'agence",
  TRAVAUX: 'Travaux',
  TAXE_FONCIERE: 'Taxe foncière',
  ASSURANCE_PNO: 'Assurance PNO',
  FRAIS_GESTION: 'Frais de gestion',
  AUTRE_ENTREE: 'Autre (entrée)',
  AUTRE_SORTIE: 'Autre (sortie)',
}

/** Catégories proposées à la saisie, dans cet ordre (les autres ne servent qu'à afficher d'anciennes données). */
export const CATEGORIES: Category[] = ['LOYER', 'ACOMPTE', 'TAXE_FONCIERE', 'TRAVAUX', 'FRAIS_AGENCE', 'MENSUALITE_BANCAIRE']

export const defaultDirection = (c: Category): Direction => (c === 'LOYER' || c === 'AUTRE_ENTREE' ? 'ENTREE' : 'SORTIE')
