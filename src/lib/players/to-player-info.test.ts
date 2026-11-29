import { describe, expect, it } from 'vitest'
import type { FirebasePlayer } from '@/types/player'
import { toPlayerInfoList } from './to-player-info'

const player = (
  overrides: Partial<FirebasePlayer> & Pick<FirebasePlayer, 'key' | '_id'>
): FirebasePlayer => ({
  firstName: 'Davide',
  lastName: 'Contin',
  number: 0,
  finesList: [],
  ...overrides,
})

describe('toPlayerInfoList', () => {
  it('keeps a player created without fines', () => {
    const [info] = toPlayerInfoList([
      player({ key: '-P6kd_zAmy9tr25SNxOJ', _id: 'llu79ja25f1fur8s' }),
    ])

    expect(info).toEqual({
      firebaseKey: '-P6kd_zAmy9tr25SNxOJ',
      firstName: 'Davide',
      lastName: 'Contin',
      number: 0,
      totalFines: 0,
      stillToPay: 0,
    })
  })

  it('counts paid and unpaid fines from the latest list', () => {
    const fine = {
      _id: 'fine-1',
      fineId: 'catalog-1',
      name: 'Ritardo',
      penitence: '10€',
      date: '2026-11-29',
      paid: false,
    }
    const [info] = toPlayerInfoList([
      player({
        key: 'player-1',
        _id: 'player-id',
        finesList: [fine, { ...fine, _id: 'fine-2', paid: true }],
      }),
    ])

    expect(info.totalFines).toBe(2)
    expect(info.stillToPay).toBe(1)
  })
})
