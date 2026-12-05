import { describe, expect, it } from 'vitest'
import { calculateCashFlow } from './Cash'

const fine = (
  penitence: string,
  paid: boolean,
  id: string,
  amount?: number
) => ({
  _id: id,
  fineId: `catalog-${id}`,
  name: `Multa ${id}`,
  penitence,
  date: '2026-09-09',
  paid,
  ...(amount !== undefined ? { amount } : {}),
})

describe('calculateCashFlow', () => {
  it('derives totals from paid and unpaid fines across players', () => {
    const result = calculateCashFlow([
      { finesList: [fine('10 €', false, '1'), fine('5 €', true, '2')] },
      { finesList: [fine('20 €', false, '3')] },
      { finesList: [] },
    ])

    expect(result).toEqual({ missing: 30, collected: 5, total: 35 })
  })

  it('ignores fines without a numeric amount', () => {
    expect(
      calculateCashFlow([{ finesList: [fine('Penitenza', false, '1')] }])
    ).toEqual({ missing: 0, collected: 0, total: 0 })
  })

  it('treats non-monetary penitence as zero cash', () => {
    expect(
      calculateCashFlow([{ finesList: [fine('5 giri', false, '1')] }])
    ).toEqual({ missing: 0, collected: 0, total: 0 })
  })

  it('parses euro-only penitence amounts', () => {
    expect(
      calculateCashFlow([{ finesList: [fine('€10', false, '1')] }])
    ).toEqual({ missing: 10, collected: 0, total: 10 })
  })

  it('rounds decimal penitence half up', () => {
    expect(
      calculateCashFlow([{ finesList: [fine('10,50 €', false, '1')] }])
    ).toEqual({ missing: 11, collected: 0, total: 11 })
  })

  it('uses explicit amount over misleading penitence', () => {
    expect(
      calculateCashFlow([
        { finesList: [fine('Multa 10€', false, '1', 3)] },
      ])
    ).toEqual({ missing: 3, collected: 0, total: 3 })
  })
})
