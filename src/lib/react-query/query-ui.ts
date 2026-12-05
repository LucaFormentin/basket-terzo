export function shouldShowFullQueryError(
  isError: boolean,
  data: unknown
): boolean {
  return isError && data == null
}

export function hasCachedQueryData(data: unknown): boolean {
  return data != null
}

export function isPlayerHistoryQueryEnabled(
  playerFirebaseKey: string,
  openHistory: boolean
): boolean {
  return !!playerFirebaseKey && openHistory
}