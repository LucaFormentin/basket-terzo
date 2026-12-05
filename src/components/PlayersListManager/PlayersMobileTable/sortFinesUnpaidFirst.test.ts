import { describe, expect, it } from 'vitest'
import { sortFinesUnpaidFirst } from './sortFinesUnpaidFirst'

describe('sortFinesUnpaidFirst', () => {
  it('does not mutate the input array', () => {
    const input = [
      { _id: '1', paid: true },
      { _id: '2', paid: false },
    ]
    const copy = [...input]

    const sorted = sortFinesUnpaidFirst(input)

    expect(input).toEqual(copy)
    expect(sorted).not.toBe(input)
    expect(sorted.map((fine) => fine._id)).toEqual(['2', '1'])
  })
})