import { FineC } from '@/lib/classes/Fine'
import { PlayerC } from '@/lib/classes/Player'
import { toPlayerInfoList } from '@/lib/players/to-player-info'
import { type FirebaseFine } from '@/types/fine'
import type { PlayerInfo } from '@/types/player'

/**
 * Retrieves a list of fines from the FinesCollection in FirebaseDB.
 *
 * @returns {Promise<FirebaseFine[]>} A promise that resolves to an array of FirebaseFine objects.
 */
export const getFines = async (): Promise<FirebaseFine[]> => {
  const finesCollection = new FineC()
  const fines = await finesCollection.getFines()

  return fines
}

export const getPlayersInfo = async (): Promise<PlayerInfo[] | null> => {
  const playersCollection = new PlayerC()
  const players = await playersCollection.getPlayer()

  if (!players || players.length === 0) return null

  return toPlayerInfoList(players)
}