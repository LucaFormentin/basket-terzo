'use client'

import { FirebaseFine } from '@/types/fine'
import { api } from '@/lib/api-client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import FinesList from './FinesList'

type Props = {
  initialFines: FirebaseFine[]
}

const FinesManager = ({ initialFines }: Props) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { status, data, error } = useQuery<{ finesList: FirebaseFine[] }>({
    queryKey: ['fines'],
    queryFn: () => api.get('/fines/get-all'),
    initialData: { finesList: initialFines },
  })

  const revalidateQuery = () => {
    void queryClient.invalidateQueries({ queryKey: ['fines'] })
    router.refresh()
  }

  if (status === 'error') return <span>Errore: {error.message}</span>
  if (status !== 'success') return null

  return <FinesList fines={data?.finesList ?? []} onChanged={revalidateQuery} />
}

export default FinesManager
