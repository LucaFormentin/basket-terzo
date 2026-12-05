const MONEY_ONLY =
  /^\s*(?:€\s*)?(\d+(?:[.,]\d+)?)(?:\s*€)?\s*$/u

export function parsePenitenceAmount(penitence: string): number | null {
  const match = penitence.match(MONEY_ONLY)
  if (!match) return null

  const normalized = match[1].replace(',', '.')
  const value = Number.parseFloat(normalized)

  if (!Number.isFinite(value) || value < 0) return null

  return Math.round(value)
}

export function isValidStoredAmount(amount: unknown): amount is number {
  return (
    typeof amount === 'number' &&
    Number.isFinite(amount) &&
    Number.isInteger(amount) &&
    amount >= 0
  )
}

export function resolveFineAmount(fine: {
  amount?: number
  penitence: string
}): number {
  if (isValidStoredAmount(fine.amount)) return fine.amount

  return parsePenitenceAmount(fine.penitence) ?? 0
}

export function formatPenitenceDisplay(amount: number): string {
  return `${amount} €`
}