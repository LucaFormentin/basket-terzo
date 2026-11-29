'use client'

import { api } from '@/lib/api-client'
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
  const { status, data, error } = useQuery<{ data: any }>({
    queryKey: ['players'],
    queryFn: () => api.get('/players/get-all'),
    initialData: { data: initialPlayers },
  })

  const revalidateQuery = () => {
    void queryClient.invalidateQueries({ queryKey: ['players'] })
    void queryClient.invalidateQueries({ queryKey: ['playersInfo'] })
    router.refresh()
  }

  if (status === 'error') return <span>Errore: {error.message}</span>
  if (status !== 'success') return null

  return <PlayersList list={data?.data ?? []} onPlayersChanged={revalidateQuery} />
}

export default PlayersManager
