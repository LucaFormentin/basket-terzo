'use client'

import { api } from '@/lib/api-client'
import {
  hasCachedQueryData,
  shouldShowFullQueryError,
} from '@/lib/react-query/query-ui'
import { useQueryRefetchErrorToast } from '@/lib/react-query/useQueryRefetchErrorToast'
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
  const { data, isError, error, isPending } = useQuery({
    queryKey: ['playersInfo'],
    queryFn: fetchPlayersInfo,
    initialData: initialPlayers,
  })

  useQueryRefetchErrorToast(isError, error, hasCachedQueryData(data))

  if (shouldShowFullQueryError(isError, data))
    return <p>Errore: {error?.message}</p>
  if (isPending && !hasCachedQueryData(data)) return null
  if (data.length === 0) return <p>Nessun giocatore trovato!</p>

  return <PlayersMobileTable playersData={data} />
}

export default PlayersList