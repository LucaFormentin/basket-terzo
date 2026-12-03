import { beforeEach, describe, expect, it, vi } from 'vitest'

const firebase = vi.hoisted(() => ({
  get: vi.fn(),
  push: vi.fn(),
  ref: vi.fn((_db: unknown, path: string) => ({ path })),
  remove: vi.fn().mockResolvedValue(undefined),
  set: vi.fn().mockResolvedValue(undefined),
  update: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('firebase/database', () => firebase)
vi.mock('@/lib/firebase/config', () => ({ database: {} }))

import { FineC } from './Fine'

const snapshot = (value: unknown) => ({
  exists: () => value !== null && value !== undefined,
  val: () => value,
})

describe('FineC', () => {
  beforeEach(() => {
    process.env.FIREBASE_DB_COLLECTION_FINES = 'fines'
    vi.clearAllMocks()
  })

  it('updates name and penitence on the existing fine node', async () => {
    firebase.get.mockResolvedValue(
      snapshot({
        'fine-key': { fineId: 'catalog-1', name: 'Ritardo', penitence: '5€' },
      })
    )
    const fines = new FineC()

    await fines.updateFine('catalog-1', { name: 'Ritardo lungo', penitence: '10€' })

    expect(firebase.update).toHaveBeenCalledWith(
      { path: 'fines/fine-key' },
      { name: 'Ritardo lungo', penitence: '10€' }
    )
    expect(firebase.set).not.toHaveBeenCalled()
  })

  it('deletes the fine node', async () => {
    firebase.get.mockResolvedValue(
      snapshot({
        'fine-key': { fineId: 'catalog-1', name: 'Ritardo', penitence: '5€' },
      })
    )
    const fines = new FineC()

    await fines.deleteFine('catalog-1')

    expect(firebase.remove).toHaveBeenCalledWith({ path: 'fines/fine-key' })
  })

  it('rejects an unknown fine', async () => {
    firebase.get.mockResolvedValue(snapshot({}))
    const fines = new FineC()

    await expect(
      fines.updateFine('missing', { name: 'Ritardo', penitence: '5€' })
    ).rejects.toThrow('Multa non trovata!')
    expect(firebase.update).not.toHaveBeenCalled()
  })
})
