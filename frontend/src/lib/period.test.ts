import { describe, expect, it } from 'vitest'
import { slicePeriod } from './period'

const series = [
  { date: '2025-01-10', value: -100 },
  { date: '2025-06-01', value: -50 },
  { date: '2025-12-01', value: -50 },
]
const today = '2025-12-01'

describe('slicePeriod', () => {
  it('1M démarre à today − 1 mois avec la dernière valeur connue', () => {
    expect(slicePeriod(series, '1M', today)).toEqual({
      points: [{ date: '2025-11-01', value: -50 }, { date: '2025-12-01', value: -50 }],
      delta: 0,
    })
  })
  it('1A garde tout quand le bien a été acheté dans la période, delta depuis 0', () => {
    expect(slicePeriod(series, '1A', today)).toEqual({ points: series, delta: -50 })
  })
  it('TOUT garde tout', () => {
    expect(slicePeriod(series, 'TOUT', today)).toEqual({ points: series, delta: -50 })
  })
  it('6M démarre au 1er juin, point existant à cette date conservé', () => {
    expect(slicePeriod(series, '6M', today)).toEqual({
      points: [{ date: '2025-06-01', value: -50 }, { date: '2025-12-01', value: -50 }],
      delta: 50,
    })
  })
  it('série vide', () => {
    expect(slicePeriod([], '1M', today)).toEqual({ points: [], delta: 0 })
  })
})
