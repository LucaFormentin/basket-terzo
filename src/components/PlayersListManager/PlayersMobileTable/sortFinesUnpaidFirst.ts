export const sortFinesUnpaidFirst = <T extends { paid: boolean }>(
  fines: T[]
): T[] =>
  [...fines].sort((a, b) => {
    if (a.paid && !b.paid) return 1
    if (!a.paid && b.paid) return -1
    return 0
  })