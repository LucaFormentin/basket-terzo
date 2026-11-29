import type { FirebasePlayer, PlayerInfo } from '@/types/player'

export const toPlayerInfoList = (players: FirebasePlayer[]): PlayerInfo[] =>
  players.map((player) => ({
    firebaseKey: player.key,
    firstName: player.firstName,
    lastName: player.lastName,
    number: player.number,
    totalFines: player.finesList?.length || 0,
    stillToPay: player.finesList?.filter((fine) => !fine.paid).length || 0,
  }))
