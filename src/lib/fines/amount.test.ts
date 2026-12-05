import { describe, expect, it } from 'vitest'
import {
  formatPenitenceDisplay,
  parsePenitenceAmount,
  resolveFineAmount,
} from './amount'

describe('parsePenitenceAmount', () => {
  it.each(['10', '10€', '10 €', '€10', '€ 10'])('parses %s', (penitence) => {
    expect(parsePenitenceAmount(penitence)).toBe(10)
  })

  it.each(['5 giri', '2 birre', 'Multa 10€', 'Penitenza'])(
    'rejects %s',
    (penitence) => {
      expect(parsePenitenceAmount(penitence)).toBeNull()
    }
  )

  it('rounds decimal amounts half up to whole euros', () => {
    expect(parsePenitenceAmount('10,50 €')).toBe(11)
    expect(parsePenitenceAmount('10.5 €')).toBe(11)
  })
})

describe('resolveFineAmount', () => {
  it('prefers explicit amount over misleading penitence', () => {
    expect(
      resolveFineAmount({ amount: 3, penitence: 'Multa 10€' })
    ).toBe(3)
  })

  it('falls back to strict penitence parsing', () => {
    expect(resolveFineAmount({ penitence: '€10' })).toBe(10)
    expect(resolveFineAmount({ penitence: '5 giri' })).toBe(0)
  })
})

describe('formatPenitenceDisplay', () => {
  it('formats canonical display', () => {
    expect(formatPenitenceDisplay(10)).toBe('10 €')
  })
})