import { describe, expect, it } from 'vitest'
import { formatEuros, formatSigned } from './format'

const plain = (s: string) => s.replace(/\s/g, ' ')

describe('formatEuros', () => {
  it('formate des centimes en euros à la française', () => {
    expect(plain(formatEuros(123456))).toBe('1 234,56 €')
  })
  it('formate zéro', () => {
    expect(plain(formatEuros(0))).toBe('0,00 €')
  })
  it('formate un montant négatif', () => {
    expect(plain(formatEuros(-5000))).toBe('-50,00 €')
  })
})

describe('formatSigned', () => {
  it('ajoute + aux gains', () => {
    expect(plain(formatSigned(123456))).toBe('+1 234,56 €')
  })
  it('utilise le vrai signe moins pour les pertes', () => {
    expect(plain(formatSigned(-123456))).toBe('−1 234,56 €')
  })
  it('laisse zéro sans signe', () => {
    expect(plain(formatSigned(0))).toBe('0,00 €')
  })
})
