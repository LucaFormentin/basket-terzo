'use client'

import { api } from '@/lib/api-client'
import { toPlayerInfoList } from '@/lib/players/to-player-info'
import { type FirebasePlayer, type PlayerInfo } from '@/types/player'
import { useQuery } from '@tanstack/react-query'
import PlayersMobileTable from './PlayersMobileTable'

type Props = {
  initialPlayers: PlayerInfo[]
}

const fetchPlayersInfo = async () => {
  const response = await api.get<{ data: FirebasePlayer[] }>('/players/get-all')
  return toPlayerInfoList(response.data ?? [])
}

const PlayersList = ({ initialPlayers }: Props) => {
  const { data, status, error } = useQuery({
    queryKey: ['playersInfo'],
    queryFn: fetchPlayersInfo,
    initialData: initialPlayers,
  })

  if (status === 'error') return <p>Errore: {error.message}</p>
  if (!data || data.length === 0) return <p>Nessun giocatore trovato!</p>

  return <PlayersMobileTable playersData={data} />
}

export default PlayersList
