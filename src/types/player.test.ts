import { describe, expect, it } from 'vitest'
import {
  FirebasePlayerSchema,
  PlayerBaseInfoSchema,
  PlayerFinesListSchema,
} from './player'

const fine = {
  _id: 'fine-1',
  fineId: 'catalog-1',
  name: 'Ritardo',
  penitence: '10 €',
  date: '2026-09-09',
  paid: false,
}

describe('PlayerBaseInfoSchema', () => {
  it('trims names and requires jersey number >= 1', () => {
    expect(
      PlayerBaseInfoSchema.parse({
        firstName: '  Anna ',
        lastName: 'Bianchi',
        number: 12,
      })
    ).toEqual({
      firstName: 'Anna',
      lastName: 'Bianchi',
      number: 12,
    })

    expect(
      PlayerBaseInfoSchema.safeParse({ firstName: ' ', lastName: 'Bianchi', number: 5 }).success
    ).toBe(false)
    expect(
      PlayerBaseInfoSchema.safeParse({ firstName: 'Anna', lastName: 'Bianchi', number: 0 }).success
    ).toBe(false)
  })
})

describe('FirebasePlayerSchema', () => {
  it('keeps a legacy player with jersey 0 readable', () => {
    const parsed = FirebasePlayerSchema.parse({
      _id: 'player-id',
      key: 'player-1',
      firstName: 'Marco',
      lastName: 'Rossi',
      number: 0,
      finesList: [],
    })

    expect(parsed.number).toBe(0)
  })
})

describe('PlayerFinesListSchema', () => {
  it('normalizes legacy arrays', () => {
    expect(PlayerFinesListSchema.parse([fine])).toEqual([fine])
  })

  it('normalizes keyed records', () => {
    expect(PlayerFinesListSchema.parse({ [fine._id]: fine })).toEqual([fine])
  })

  it('normalizes missing collections to an empty array', () => {
    expect(PlayerFinesListSchema.parse(undefined)).toEqual([])
    expect(PlayerFinesListSchema.parse(null)).toEqual([])
  })
})
