import { describe, expect, it } from 'vitest'
import { labelOrDefault, sortTransactions } from './transactions'
import type { Transaction } from './types'

const tx = (id: number, date: string, amount: number, direction: 'ENTREE' | 'SORTIE'): Transaction =>
  ({ id, date, amount, direction, category: 'LOYER', label: null, note: null })

const list = [
  tx(1, '2026-01-01', 52000, 'ENTREE'),
  tx(2, '2026-03-01', 55000, 'SORTIE'),
  tx(3, '2026-02-01', 120000, 'ENTREE'),
]

const ids = (l: Transaction[]) => l.map((t) => t.id)

describe('sortTransactions', () => {
  it('date décroissante (plus récente en premier)', () => {
    expect(ids(sortTransactions(list, 'date-desc'))).toEqual([2, 3, 1])
  })
  it('date croissante', () => {
    expect(ids(sortTransactions(list, 'date-asc'))).toEqual([1, 3, 2])
  })
  it('montant croissant : les sorties (négatives) avant les entrées', () => {
    expect(ids(sortTransactions(list, 'amount-asc'))).toEqual([2, 1, 3])
  })
  it('montant décroissant', () => {
    expect(ids(sortTransactions(list, 'amount-desc'))).toEqual([3, 1, 2])
  })
  it('ne modifie pas la liste reçue', () => {
    sortTransactions(list, 'date-asc')
    expect(ids(list)).toEqual([1, 2, 3])
  })
})

describe('labelOrDefault', () => {
  it('sans libellé : catégorie + mois', () => {
    expect(labelOrDefault('  ', 'LOYER', '2026-05')).toBe('Loyer 2026-05')
  })
  it('garde le libellé saisi', () => {
    expect(labelOrDefault(' Loyer de mai ', 'LOYER', '2026-05')).toBe('Loyer de mai')
  })
})
