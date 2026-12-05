const ROME_TIME_ZONE = 'Europe/Rome'

/** Calendar date (YYYY-MM-DD) for an instant in Europe/Rome. */
export function formatCalendarDateInRome(instant: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ROME_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)
}

export { ROME_TIME_ZONE }