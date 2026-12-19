import type { Transaction } from './types'

export type TxSort = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'

const signed = (t: Transaction) => (t.direction === 'ENTREE' ? t.amount : -t.amount)

/** Tri par date ou par montant signé (une sortie de 550 € vaut −550). Renvoie une nouvelle liste. */
export function sortTransactions(list: Transaction[], sort: TxSort): Transaction[] {
  const dir = sort.endsWith('asc') ? 1 : -1
  const key = sort.startsWith('date')
    ? (a: Transaction, b: Transaction) => a.date.localeCompare(b.date)
    : (a: Transaction, b: Transaction) => signed(a) - signed(b)
  return [...list].sort((a, b) => dir * key(a, b))
}
