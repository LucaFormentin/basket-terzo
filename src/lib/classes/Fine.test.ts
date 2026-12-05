import { beforeEach, describe, expect, it, vi } from 'vitest'

const firebase = vi.hoisted(() => ({
  get: vi.fn(),
  push: vi.fn(),
  ref: vi.fn((_db: unknown, path: string) => ({ path })),
  remove: vi.fn().mockResolvedValue(undefined),
  set: vi.fn().mockResolvedValue(undefined),
  update: vi.fn().mockResolvedValue(undefined),
}))

const playerCatalogSync = vi.hoisted(() => ({
  syncUnpaidPlayerFinesForCatalog: vi.fn().mockResolvedValue(undefined),
  removeUnpaidPlayerFinesForCatalog: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('firebase/database', () => firebase)
vi.mock('@/lib/firebase/config', () => ({ database: {} }))
vi.mock('./Player', () => ({
  PlayerC: vi.fn(function PlayerCMock() {
    return playerCatalogSync
  }),
  PlayerFinesC: vi.fn(),
}))

import { FineC } from './Fine'
import { PlayerC } from './Player'

const snapshot = (value: unknown) => ({
  exists: () => value !== null && value !== undefined,
  val: () => value,
})

describe('FineC', () => {
  beforeEach(() => {
    process.env.FIREBASE_DB_COLLECTION_FINES = 'fines'
    vi.clearAllMocks()
    playerCatalogSync.syncUnpaidPlayerFinesForCatalog.mockResolvedValue(undefined)
    playerCatalogSync.removeUnpaidPlayerFinesForCatalog.mockResolvedValue(undefined)
  })

  it('updates catalog fields and syncs unpaid player copies', async () => {
    firebase.get.mockResolvedValue(
      snapshot({
        'fine-key': { fineId: 'catalog-1', name: 'Ritardo', penitence: '5 €' },
      })
    )
    const fines = new FineC()

    await fines.updateFine('catalog-1', { name: 'Ritardo lungo', amount: 10 })

    expect(firebase.update).toHaveBeenCalledWith(
      { path: 'fines/fine-key' },
      { name: 'Ritardo lungo', amount: 10, penitence: '10 €' }
    )
    expect(PlayerC).toHaveBeenCalled()
    expect(playerCatalogSync.syncUnpaidPlayerFinesForCatalog).toHaveBeenCalledWith(
      'catalog-1',
      { name: 'Ritardo lungo', amount: 10, penitence: '10 €' }
    )
    expect(firebase.set).not.toHaveBeenCalled()
  })

  it('removes unpaid player copies before deleting the catalog node', async () => {
    firebase.get.mockResolvedValue(
      snapshot({
        'fine-key': { fineId: 'catalog-1', name: 'Ritardo', penitence: '5 €' },
      })
    )
    const fines = new FineC()

    await fines.deleteFine('catalog-1')

    expect(playerCatalogSync.removeUnpaidPlayerFinesForCatalog).toHaveBeenCalledWith(
      'catalog-1'
    )
    expect(firebase.remove).toHaveBeenCalledWith({ path: 'fines/fine-key' })
    expect(
      playerCatalogSync.removeUnpaidPlayerFinesForCatalog.mock.invocationCallOrder[0]
    ).toBeLessThan(firebase.remove.mock.invocationCallOrder[0]!)
  })

  it('rejects an unknown fine', async () => {
    firebase.get.mockResolvedValue(snapshot({}))
    const fines = new FineC()

    await expect(
      fines.updateFine('missing', { name: 'Ritardo', amount: 5 })
    ).rejects.toThrow('Multa non trovata!')
    expect(firebase.update).not.toHaveBeenCalled()
    expect(playerCatalogSync.syncUnpaidPlayerFinesForCatalog).not.toHaveBeenCalled()
  })
})