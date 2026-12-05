import { z } from "zod"

const fineAmountSchema = z.number().int().min(0)

export const FineBaseSchema = z.object({
  name: z.string(),
  amount: fineAmountSchema,
})

const optionalFineAmountSchema = fineAmountSchema.optional()

const FirebaseFineSchema = z.object({
  name: z.string(),
  penitence: z.string(),
  amount: optionalFineAmountSchema,
  key: z.string().optional(),
  fineId: z.string(),
})

export const FirebaseFineListSchema = z.array(FirebaseFineSchema)

export const PlayerFineSchema = FirebaseFineSchema.extend({
  date: z.string(),
  paid: z.boolean(),
  _id: z.string(),
})

export type FirebaseFine = z.infer<typeof FirebaseFineSchema>

export type PlayerFine = z.infer<typeof PlayerFineSchema>

const FineDbSchema = z.object({
  _id: z.string(),
  fineId: z.string(),
  name: z.string(),
  penitence: z.string(),
  amount: optionalFineAmountSchema,
  date: z.string(),
  paid: z.boolean(),
})

export const FineDbListSchema = z.array(FineDbSchema)