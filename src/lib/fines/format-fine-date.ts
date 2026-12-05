const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatFineDateDisplay(isoDate: string): string {
  const match = ISO_DATE.exec(isoDate)
  if (!match) return isoDate

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (Number.isNaN(date.getTime())) return isoDate

  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}