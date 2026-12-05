import { DatabaseReference, ref, remove, runTransaction, set } from 'firebase/database'
import {
  type FirebasePlayer,
  FirebasePlayerSchema,
  type PlayerBaseInfo,
} from '@/types/player'
import { generateRandomStr } from '../utils/helpers'
import { PlayerFineSchema, type PlayerFine } from '@/types/fine'
import { FirebaseUtils } from '../firebase/FirebaseUtils'

export class PlayerC extends FirebaseUtils {
  protected coll: string
  protected dbRef: DatabaseReference

  constructor() {
    super()
    this.coll = process.env.FIREBASE_DB_COLLECTION!
    this.dbRef = this.createDbRef(this.coll)
  }

  private initPlayerData = (data: PlayerBaseInfo): FirebasePlayer => ({
    ...data,
    finesList: [],
    _id: generateRandomStr(16),
    key: null,
  })

  getPlayer = async (): Promise<FirebasePlayer[]> => {
    let snapValues = await this.getSnapshot(this.dbRef)
    let entries = (await this.getEntries(snapValues)) as FirebasePlayer[]

    return entries.flatMap((entry) => {
      const validatedEntry = FirebasePlayerSchema.safeParse(entry)
      return validatedEntry.success ? [validatedEntry.data] : []
    })
  }

  addPlayer = async (data: any) => {
    await this.pushData(this.dbRef, data)
  }

  createPlayer = async (pData: PlayerBaseInfo) => {
    let p = this.initPlayerData(pData)
    await this.addPlayer(p)
  }

  updatePlayer = async (
    playerKey: string,
    data: PlayerBaseInfo
  ): Promise<boolean> => {
    const playerRef = ref(this.db, `${this.coll}/${playerKey}`)
    const result = await runTransaction(
      playerRef,
      (current) => {
        // An empty local cache is null on the first attempt. Returning
        // undefined aborts before the server value is read.
        if (current == null) return current
        if (typeof current !== 'object') return undefined

        const player = current as FirebasePlayer
        if (typeof player._id !== 'string' || !player._id) return undefined

        return {
          ...player,
          firstName: data.firstName,
          lastName: data.lastName,
          number: data.number,
        }
      },
      { applyLocally: false }
    )

    const committedPlayer = result.snapshot.val()
    if (!result.committed || !committedPlayer || typeof committedPlayer !== 'object') {
      return false
    }

    return typeof committedPlayer._id === 'string' && committedPlayer._id.length > 0
  }

  deletePlayer = async (playerKey: string) => {
    const playerRef = ref(this.db, `${this.coll}/${playerKey}`)
    await remove(playerRef)
  }

  syncUnpaidPlayerFinesForCatalog = async (
    catalogFineId: string,
    patch: { name: string; penitence: string; amount: number }
  ) => {
    const players = await this.getPlayer()

    for (const player of players) {
      if (!player.key) continue

      const playerFines = new PlayerFinesC(player.key)
      await playerFines.updateUnpaidByCatalogFineId(catalogFineId, patch)
    }
  }

  removeUnpaidPlayerFinesForCatalog = async (catalogFineId: string) => {
    const players = await this.getPlayer()

    for (const player of players) {
      if (!player.key) continue

      const playerFines = new PlayerFinesC(player.key)
      await playerFines.removeUnpaidByCatalogFineId(catalogFineId)
    }
  }
}

export class PlayerFinesC extends PlayerC {
  private playerKey: string
  private playerRef: DatabaseReference

  constructor(key: string) {
    super()
    this.playerKey = key
    this.playerRef = ref(this.db, `${this.coll}/${this.playerKey}`)
  }

  private getPlayerFinesEntries = async () => {
    const playerData = (await this.getSnapshot(this.playerRef)) as {
      finesList?: unknown
    }
    const rawFines = playerData.finesList

    if (!rawFines || typeof rawFines !== 'object') return []

    return Object.entries(rawFines).map(([storageKey, value]) => {
      const parsedFine = PlayerFineSchema.safeParse(value)

      if (!parsedFine.success) throw new Error(parsedFine.error.message)

      return { storageKey, fine: parsedFine.data }
    })
  }

  private findFineEntryById = async (fineId: string) => {
    const entries = await this.getPlayerFinesEntries()
    return entries.find(({ fine }) => fine._id === fineId) ?? null
  }

  getPlayerFinesList = async (): Promise<PlayerFine[]> => {
    const entries = await this.getPlayerFinesEntries()
    return entries.map(({ fine }) => fine)
  }

  getFineById = async (fineId: string): Promise<PlayerFine | null> => {
    const entry = await this.findFineEntryById(fineId)
    return entry?.fine ?? null
  }

  addFine = async (newFineData: PlayerFine) => {
    const fineRef = ref(
      this.db,
      `${this.coll}/${this.playerKey}/finesList/${newFineData._id}`
    )
    await set(fineRef, newFineData)
  }

  private finesListRef = () =>
    ref(this.db, `${this.coll}/${this.playerKey}/finesList`)

  private findFineEntryInRaw = (
    raw: unknown,
    fineId: string
  ): { storageKey: string; fine: PlayerFine } | null => {
    if (!raw || typeof raw !== 'object') return null

    for (const [storageKey, value] of Object.entries(raw)) {
      const parsedFine = PlayerFineSchema.safeParse(value)

      if (parsedFine.success && parsedFine.data._id === fineId) {
        return { storageKey, fine: parsedFine.data }
      }
    }

    return null
  }

  private removeFineFromRaw = (raw: unknown, storageKey: string) => {
    if (Array.isArray(raw)) {
      const index = Number(storageKey)

      if (!Number.isNaN(index)) {
        return raw.filter((_, itemIndex) => itemIndex !== index)
      }
    }

    if (raw && typeof raw === 'object') {
      const next = { ...(raw as Record<string, unknown>) }
      delete next[storageKey]
      return next
    }

    return raw
  }

  private commitPaidFineInRaw = (
    raw: unknown,
    entry: { storageKey: string; fine: PlayerFine },
    fineId: string,
    paidFine: PlayerFine
  ) => {
    if (entry.storageKey === fineId) {
      if (Array.isArray(raw)) {
        const index = Number(fineId)

        if (!Number.isNaN(index) && index >= 0 && index < raw.length) {
          const next = [...raw]
          next[index] = paidFine
          return next
        }
      }

      return { ...(raw as Record<string, unknown>), [fineId]: paidFine }
    }

    const next =
      raw && typeof raw === 'object'
        ? { ...(raw as Record<string, unknown>) }
        : {}

    next[entry.storageKey] = null
    next[fineId] = paidFine

    return next
  }

  deleteFine = async (fineId: string) => {
    let removed = false
    const result = await runTransaction(
      this.finesListRef(),
      (raw) => {
        if (raw == null) {
          removed = false
          return raw
        }

        const entry = this.findFineEntryInRaw(raw, fineId)
        if (!entry) {
          removed = false
          return undefined
        }

        removed = true
        return this.removeFineFromRaw(raw, entry.storageKey)
      },
      { applyLocally: false }
    )

    return result.committed && removed
  }

  updateUnpaidByCatalogFineId = async (
    catalogFineId: string,
    patch: { name: string; penitence: string; amount: number }
  ) => {
    let updated = false

    const result = await runTransaction(
      this.finesListRef(),
      (raw) => {
        if (raw == null) return raw

        if (Array.isArray(raw)) {
          let anyChange = false
          const next = raw.map((value) => {
            const parsedFine = PlayerFineSchema.safeParse(value)

            if (
              !parsedFine.success ||
              parsedFine.data.fineId !== catalogFineId ||
              parsedFine.data.paid
            ) {
              return value
            }

            anyChange = true
            return { ...parsedFine.data, ...patch }
          })

          if (!anyChange) return raw

          updated = true
          return next
        }

        if (raw && typeof raw === 'object') {
          const record = raw as Record<string, unknown>
          let anyChange = false
          const next: Record<string, unknown> = { ...record }

          for (const [storageKey, value] of Object.entries(record)) {
            const parsedFine = PlayerFineSchema.safeParse(value)

            if (
              !parsedFine.success ||
              parsedFine.data.fineId !== catalogFineId ||
              parsedFine.data.paid
            ) {
              continue
            }

            anyChange = true
            next[storageKey] = { ...parsedFine.data, ...patch }
          }

          if (!anyChange) return raw

          updated = true
          return next
        }

        return raw
      },
      { applyLocally: false }
    )

    return result.committed && updated
  }

  removeUnpaidByCatalogFineId = async (catalogFineId: string) => {
    let removed = false

    const result = await runTransaction(
      this.finesListRef(),
      (raw) => {
        if (raw == null) return raw

        if (Array.isArray(raw)) {
          let anyRemove = false
          const next = raw.filter((value) => {
            const parsedFine = PlayerFineSchema.safeParse(value)

            if (
              parsedFine.success &&
              parsedFine.data.fineId === catalogFineId &&
              !parsedFine.data.paid
            ) {
              anyRemove = true
              return false
            }

            return true
          })

          if (!anyRemove) return raw

          removed = true
          return next
        }

        if (raw && typeof raw === 'object') {
          const record = raw as Record<string, unknown>
          let anyRemove = false
          const next: Record<string, unknown> = { ...record }

          for (const [storageKey, value] of Object.entries(record)) {
            const parsedFine = PlayerFineSchema.safeParse(value)

            if (
              parsedFine.success &&
              parsedFine.data.fineId === catalogFineId &&
              !parsedFine.data.paid
            ) {
              delete next[storageKey]
              anyRemove = true
            }
          }

          if (!anyRemove) return raw

          removed = true
          return next
        }

        return raw
      },
      { applyLocally: false }
    )

    return result.committed && removed
  }

  convertToPaid = async (fineId: string) => {
    let paidFineResult: PlayerFine | null = null

    const result = await runTransaction(
      this.finesListRef(),
      (raw) => {
        if (raw == null) {
          paidFineResult = null
          return raw
        }

        const entry = this.findFineEntryInRaw(raw, fineId)

        if (!entry) {
          paidFineResult = null
          return undefined
        }

        if (entry.fine.paid) {
          paidFineResult = entry.fine
          return raw
        }

        paidFineResult = { ...entry.fine, paid: true }

        return this.commitPaidFineInRaw(raw, entry, fineId, paidFineResult)
      },
      { applyLocally: false }
    )

    if (!result.committed) return null

    return paidFineResult
  }
}
