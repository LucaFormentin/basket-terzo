import { describe, expect, it } from 'vitest'
import { formatCalendarDateInRome } from './rome-calendar-date'

describe('formatCalendarDateInRome', () => {
  it('uses the Rome calendar date before local midnight (UTC+1 in winter)', () => {
    expect(formatCalendarDateInRome(new Date('2026-01-15T22:30:00.000Z'))).toBe('2026-01-15')
  })

  it('rolls to the next Rome calendar date just after local midnight', () => {
    expect(formatCalendarDateInRome(new Date('2026-01-15T23:30:00.000Z'))).toBe('2026-01-16')
  })
})