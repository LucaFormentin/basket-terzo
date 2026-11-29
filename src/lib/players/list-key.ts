export const uniquePlayerKey = (
  player: { key?: string | null; _id: string },
  index: number
) => player.key || `${player._id}:${index}`
