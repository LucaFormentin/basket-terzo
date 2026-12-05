import { PlayerBaseInfoSchema } from '@/types/player'

export type PlayerBaseInfoFormValues = {
  firstName: string
  lastName: string
  number: string | number
}

export function parsePlayerBaseInfoFromForm(value: PlayerBaseInfoFormValues) {
  const number =
    value.number === ''
      ? Number.NaN
      : typeof value.number === 'number'
        ? value.number
        : Number.parseInt(String(value.number), 10)

  return PlayerBaseInfoSchema.safeParse({
    firstName: value.firstName,
    lastName: value.lastName,
    number,
  })
}

export function validatePlayerNumberField(value: string | number): string | undefined {
  if (value === '') {
    return 'Inserisci il numero di maglia'
  }

  const number = typeof value === 'number' ? value : Number.parseInt(String(value), 10)
  if (!Number.isFinite(number)) {
    return 'Inserisci il numero di maglia'
  }

  const parsed = PlayerBaseInfoSchema.shape.number.safeParse(number)
  return parsed.success ? undefined : parsed.error.issues[0]?.message
}