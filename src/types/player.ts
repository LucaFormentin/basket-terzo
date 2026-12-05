import { z } from "zod"
import { PlayerFineSchema, type PlayerFine } from "./fine"

export const PlayerBaseInfoSchema = z.object({
  number: z.number().int().min(1, 'Inserisci un numero di maglia valido (minimo 1)'),
  firstName: z.string().trim().min(1, 'Inserisci il nome'),
  lastName: z.string().trim().min(1, 'Inserisci il cognome'),
})

export type PlayerBaseInfo = z.infer<typeof PlayerBaseInfoSchema>

export const PlayerFinesListSchema = z.preprocess(
  (value) => {
    if (value == null) return []
    if (Array.isArray(value)) return value.filter(Boolean)
    if (typeof value === 'object') return Object.values(value)
    return value
  },
  z.array(PlayerFineSchema)
)

export const FirebasePlayerSchema = z.object({
  number: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  key: z.string().nullable(),
  _id: z.string(),
  finesList: PlayerFinesListSchema,
})

export const FirebasePlayerListSchema = z.array(FirebasePlayerSchema)
export type FirebasePlayer = z.infer<typeof FirebasePlayerSchema>

export type PlayerInfo = PlayerBaseInfo & {
  totalFines: number
  stillToPay: number
  firebaseKey: string | null
}

export type CashFlowT = {
  missing: number
  collected: number
  total: number
}
