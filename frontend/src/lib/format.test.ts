import { describe, expect, it } from 'vitest'
import { formatEuros, formatSigned, parseEuros, centsToInput, formatPercent } from './format'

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

describe('parseEuros', () => {
  it('lit un montant français avec espaces et virgule', () => {
    expect(parseEuros('1 234,56')).toBe(123456)
  })
  it('accepte le point décimal et le symbole €', () => {
    expect(parseEuros('650.5 €')).toBe(65050)
  })
  it('accepte une espace insécable', () => {
    expect(parseEuros('1\u202f000')).toBe(100000)
  })
  it('renvoie null pour du texte', () => {
    expect(parseEuros('abc')).toBeNull()
  })
  it('renvoie null pour une chaîne vide', () => {
    expect(parseEuros('  ')).toBeNull()
  })
})

describe('centsToInput', () => {
  it('reformate des centimes pour un champ de saisie', () => {
    expect(centsToInput(123456)).toBe('1234,56')
    expect(centsToInput(100000)).toBe('1000')
    expect(centsToInput(null)).toBe('')
  })
})

describe('formatPercent', () => {
  it('signe et une décimale', () => {
    expect(plain(formatPercent(-83.14))).toBe('−83,1 %')
  })
  it('tiret quand le pourcentage n\'a pas de sens (prêt à 110 %)', () => {
    expect(formatPercent(null)).toBe('—')
  })
})
