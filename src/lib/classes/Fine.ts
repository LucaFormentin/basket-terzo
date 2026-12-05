import { DatabaseReference, ref, remove, update } from 'firebase/database'
import { formatPenitenceDisplay } from '@/lib/fines/amount'
import { type FirebaseFine, FirebaseFineListSchema } from '@/types/fine'
import { FirebaseUtils } from '../firebase/FirebaseUtils'
import { PlayerC } from './Player'

export type CatalogFineUpdate = {
  name: string
  amount: number
}

const catalogFinePayload = (data: CatalogFineUpdate) => ({
  name: data.name,
  amount: data.amount,
  penitence: formatPenitenceDisplay(data.amount),
})

export class FineC extends FirebaseUtils {
  private coll: string
  private dbRef: DatabaseReference

  constructor() {
    super()
    this.coll = process.env.FIREBASE_DB_COLLECTION_FINES!
    this.dbRef = this.createDbRef(this.coll)
  }

  getFines = async (): Promise<FirebaseFine[]> => {
    let snapValues = await this.getSnapshot(this.dbRef)
    let entries = (await this.getEntries(snapValues)) as FirebaseFine[]

    let validatedEntries = FirebaseFineListSchema.safeParse(entries)

    if (!validatedEntries.success)
      throw new Error(validatedEntries.error.message)

    return validatedEntries.data
  }

  addFine = async (data: CatalogFineUpdate & { fineId: string }) => {
    await this.pushData(this.dbRef, {
      fineId: data.fineId,
      ...catalogFinePayload(data),
    })
  }

  updateFine = async (fineId: string, data: CatalogFineUpdate) => {
    const fineKey = await this.findFineKey(fineId)

    if (!fineKey) throw new Error('Multa non trovata!')

    const payload = catalogFinePayload(data)
    const fineRef = ref(this.db, `${this.coll}/${fineKey}`)
    await update(fineRef, payload)

    const players = new PlayerC()
    await players.syncUnpaidPlayerFinesForCatalog(fineId, payload)
  }

  private findFineKey = async (fineId: string) => {
    const fineSnapshots = await this.getSnapshot(this.dbRef)

    if (!fineSnapshots || Array.isArray(fineSnapshots)) return undefined

    return Object.keys(fineSnapshots).find((key) => {
      const currentFine: FirebaseFine = fineSnapshots[key]
      return currentFine.fineId === fineId
    })
  }

  deleteFine = async (fineId: string) => {
    const fineKey = await this.findFineKey(fineId)

    if (!fineKey) throw new Error('Multa non trovata!')

    const players = new PlayerC()
    await players.removeUnpaidPlayerFinesForCatalog(fineId)

    const fineRef = ref(this.db, `${this.coll}/${fineKey}`)
    await remove(fineRef)
  }
}