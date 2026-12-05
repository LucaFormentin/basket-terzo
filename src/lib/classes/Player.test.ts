import { beforeEach, describe, expect, it, vi } from 'vitest'

const firebase = vi.hoisted(() => ({
  get: vi.fn(),
  push: vi.fn(),
  ref: vi.fn((_db: unknown, path: string) => ({ path })),
  remove: vi.fn().mockResolvedValue(undefined),
  runTransaction: vi.fn(),
  set: vi.fn().mockResolvedValue(undefined),
  update: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('firebase/database', () => firebase)
vi.mock('@/lib/firebase/config', () => ({ database: {} }))

import { PlayerC, PlayerFinesC } from './Player'

const unpaidFine = {
  _id: 'fine-1',
  fineId: 'catalog-1',
  name: 'Ritardo',
  penitence: '10 €',
  date: '2026-09-09',
  paid: false,
}

const snapshot = (value: unknown) => ({
  exists: () => value !== null && value !== undefined,
  val: () => value,
})

const validPlayer = {
  _id: 'player-id',
  key: 'player-1',
  firstName: 'Marco',
  lastName: 'Rossi',
  number: 10,
  finesList: [],
}

describe('PlayerC', () => {
  beforeEach(() => {
    process.env.FIREBASE_DB_COLLECTION = 'players'
    vi.clearAllMocks()
  })

  it('updates name and number without rewriting the player node', async () => {
    const players = new PlayerC()
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({
        ...validPlayer,
        firstName: 'Old',
        lastName: 'Name',
        number: 1,
        finesList: [{ ...unpaidFine }],
      })

      return { committed: true, snapshot: snapshot(next) }
    })

    const updated = await players.updatePlayer('player-1', {
      firstName: 'Davide',
      lastName: 'Contin',
      number: 7,
    })

    expect(updated).toBe(true)
    expect(firebase.runTransaction).toHaveBeenCalledWith(
      { path: 'players/player-1' },
      expect.any(Function),
      { applyLocally: false }
    )
    expect(firebase.runTransaction.mock.calls[0][1]({
      ...validPlayer,
      finesList: [unpaidFine],
    })).toMatchObject({
      _id: 'player-id',
      key: 'player-1',
      firstName: 'Davide',
      lastName: 'Contin',
      number: 7,
      finesList: [unpaidFine],
    })
    expect(firebase.set).not.toHaveBeenCalled()
    expect(firebase.update).not.toHaveBeenCalled()
  })

  it('does not recreate a player when the server node is missing', async () => {
    const players = new PlayerC()
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      return { committed: true, snapshot: snapshot(null) }
    })

    const updated = await players.updatePlayer('player-1', {
      firstName: 'Davide',
      lastName: 'Contin',
      number: 7,
    })

    expect(updated).toBe(false)
  })

  it('updates a player after the empty local cache is reconciled', async () => {
    const players = new PlayerC()
    const serverPlayer = {
      ...validPlayer,
      finesList: [unpaidFine],
    }
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      const next = updateFn(serverPlayer)
      return { committed: true, snapshot: snapshot(next) }
    })

    const updated = await players.updatePlayer('player-1', {
      firstName: 'Davide',
      lastName: 'Contin',
      number: 7,
    })

    expect(updated).toBe(true)
  })

  it('aborts update when the stored player has no id', async () => {
    const players = new PlayerC()
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({
        firstName: 'Partial',
        lastName: 'Node',
        number: 4,
      })
      return {
        committed: next !== undefined,
        snapshot: snapshot(next ?? null),
      }
    })

    const updated = await players.updatePlayer('player-1', {
      firstName: 'Davide',
      lastName: 'Contin',
      number: 7,
    })

    expect(updated).toBe(false)
  })

  it('skips invalid children and still returns valid players', async () => {
    firebase.get.mockResolvedValue(
      snapshot({
        'player-1': validPlayer,
        'player-bad': {
          firstName: 'Partial',
          lastName: 'Node',
          number: 99,
        },
      })
    )
    const players = new PlayerC()

    const result = await players.getPlayer()

    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      _id: 'player-id',
      firstName: 'Marco',
      lastName: 'Rossi',
      key: 'player-1',
    })
  })

  it('deletes the player node', async () => {
    const players = new PlayerC()

    await players.deletePlayer('player-1')

    expect(firebase.remove).toHaveBeenCalledWith({ path: 'players/player-1' })
  })
})

describe('PlayerFinesC', () => {
  beforeEach(() => {
    process.env.FIREBASE_DB_COLLECTION = 'players'
    vi.clearAllMocks()
  })

  it('writes concurrent additions to distinct fine nodes', async () => {
    const player = new PlayerFinesC('player-1')
    const secondFine = { ...unpaidFine, _id: 'fine-2' }

    await Promise.all([player.addFine(unpaidFine), player.addFine(secondFine)])

    expect(firebase.set).toHaveBeenCalledTimes(2)
    expect(firebase.set).toHaveBeenCalledWith(
      { path: 'players/player-1/finesList/fine-1' },
      unpaidFine
    )
    expect(firebase.set).toHaveBeenCalledWith(
      { path: 'players/player-1/finesList/fine-2' },
      secondFine
    )
  })

  it('migrates and pays a legacy array entry inside a transaction', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn([unpaidFine])
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await player.convertToPaid('fine-1')

    expect(firebase.runTransaction).toHaveBeenCalledOnce()
    expect(firebase.runTransaction.mock.calls[0][1]([unpaidFine])).toEqual({
      '0': null,
      'fine-1': { ...unpaidFine, paid: true },
    })
    expect(firebase.set).not.toHaveBeenCalled()
    expect(firebase.update).not.toHaveBeenCalled()
  })

  it('does not rewrite a fine that is already paid', async () => {
    const paidFinesList = { 'fine-1': { ...unpaidFine, paid: true } }
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn(paidFinesList)
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await player.convertToPaid('fine-1')

    expect(firebase.runTransaction.mock.calls[0][1](paidFinesList)).toBe(
      paidFinesList
    )
    expect(firebase.set).not.toHaveBeenCalled()
    expect(firebase.update).not.toHaveBeenCalled()
  })

  it('pays a fine after the empty local cache is reconciled', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      const next = updateFn({ 'fine-1': unpaidFine })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.convertToPaid('fine-1')).resolves.toEqual({
      ...unpaidFine,
      paid: true,
    })
  })

  it('does not recreate a fine that disappeared when paying', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      const next = updateFn({})
      return {
        committed: next !== undefined,
        snapshot: snapshot(next ?? null),
      }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.convertToPaid('missing')).resolves.toBeNull()
    expect(firebase.set).not.toHaveBeenCalled()
    expect(firebase.update).not.toHaveBeenCalled()
  })

  it('treats deletion of a missing fine as a no-op', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({})
      return { committed: false, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.deleteFine('missing')).resolves.toBe(false)
    expect(firebase.remove).not.toHaveBeenCalled()
  })

  it('waits for the server list before deleting a fine', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      const next = updateFn({ 'fine-1': unpaidFine })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.deleteFine('fine-1')).resolves.toBe(true)
    expect(firebase.set).not.toHaveBeenCalled()
    expect(firebase.remove).not.toHaveBeenCalled()
  })

  it('does not recreate a fine list that is missing on the server', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      return { committed: true, snapshot: snapshot(null) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.deleteFine('fine-1')).resolves.toBe(false)
    expect(firebase.set).not.toHaveBeenCalled()
  })

  it('updates only unpaid fines that match the catalog id', async () => {
    const paidFine = {
      ...unpaidFine,
      _id: 'fine-paid',
      paid: true,
      name: 'Vecchio nome',
      penitence: '5 €',
    }
    const otherFine = {
      ...unpaidFine,
      _id: 'fine-other',
      fineId: 'catalog-other',
    }
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({
        'fine-1': unpaidFine,
        'fine-paid': paidFine,
        'fine-other': otherFine,
      })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(
      player.updateUnpaidByCatalogFineId('catalog-1', {
        name: 'Nuovo nome',
        penitence: '20 €',
        amount: 20,
      })
    ).resolves.toBe(true)

    expect(
      firebase.runTransaction.mock.calls[0][1]({
        'fine-1': unpaidFine,
        'fine-paid': paidFine,
        'fine-other': otherFine,
      })
    ).toEqual({
      'fine-1': { ...unpaidFine, name: 'Nuovo nome', penitence: '20 €', amount: 20 },
      'fine-paid': paidFine,
      'fine-other': otherFine,
    })
  })

  it('removes only unpaid fines that match the catalog id', async () => {
    const paidFine = { ...unpaidFine, _id: 'fine-paid', paid: true }
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({
        'fine-1': unpaidFine,
        'fine-paid': paidFine,
      })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.removeUnpaidByCatalogFineId('catalog-1')).resolves.toBe(true)

    expect(
      firebase.runTransaction.mock.calls[0][1]({
        'fine-1': unpaidFine,
        'fine-paid': paidFine,
      })
    ).toEqual({ 'fine-paid': paidFine })
  })

  it('waits for the server list before updating unpaid catalog matches', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      expect(updateFn(null)).toBeNull()
      const next = updateFn({ 'fine-1': unpaidFine })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(
      player.updateUnpaidByCatalogFineId('catalog-1', {
        name: 'Nuovo nome',
        penitence: '20 €',
        amount: 20,
      })
    ).resolves.toBe(true)
  })

  it('deletes only the requested fine node', async () => {
    firebase.runTransaction.mockImplementation(async (_ref, updateFn) => {
      const next = updateFn({ 'fine-1': unpaidFine })
      return { committed: true, snapshot: snapshot(next) }
    })
    const player = new PlayerFinesC('player-1')

    await expect(player.deleteFine('fine-1')).resolves.toBe(true)
    expect(firebase.runTransaction.mock.calls[0][1]({ 'fine-1': unpaidFine })).toEqual(
      {}
    )
    expect(firebase.remove).not.toHaveBeenCalled()
  })
})