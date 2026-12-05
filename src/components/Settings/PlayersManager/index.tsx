'use client'

import { api } from '@/lib/api-client'
import {
  hasCachedQueryData,
  shouldShowFullQueryError,
} from '@/lib/react-query/query-ui'
import { useQueryRefetchErrorToast } from '@/lib/react-query/useQueryRefetchErrorToast'
import { FirebasePlayer } from '@/types/player'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import React from 'react'
import PlayersList from './PlayersList'

type Props = {
  initialPlayers: FirebasePlayer[]
}

const PlayersManager = ({ initialPlayers }: Props) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data, isError, error, isPending } = useQuery<{ data: any }>({
    queryKey: ['players'],
    queryFn: () => api.get('/players/get-all'),
    initialData: { data: initialPlayers },
  })

  useQueryRefetchErrorToast(isError, error, hasCachedQueryData(data))

  const revalidateQuery = () => {
    void queryClient.invalidateQueries({ queryKey: ['players'] })
    void queryClient.invalidateQueries({ queryKey: ['playersInfo'] })
    router.refresh()
  }

  if (shouldShowFullQueryError(isError, data))
    return <span>Errore: {error?.message}</span>
  if (isPending && !hasCachedQueryData(data)) return null

  return <PlayersList list={data?.data ?? []} onPlayersChanged={revalidateQuery} />
}

export default PlayersManager