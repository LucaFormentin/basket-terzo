'use client'

import { FirebaseFine } from '@/types/fine'
import { api } from '@/lib/api-client'
import {
  hasCachedQueryData,
  shouldShowFullQueryError,
} from '@/lib/react-query/query-ui'
import { useQueryRefetchErrorToast } from '@/lib/react-query/useQueryRefetchErrorToast'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import FinesList from './FinesList'

type Props = {
  initialFines: FirebaseFine[]
}

const FinesManager = ({ initialFines }: Props) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data, isError, error, isPending } = useQuery<{
    finesList: FirebaseFine[]
  }>({
    queryKey: ['fines'],
    queryFn: () => api.get('/fines/get-all'),
    initialData: { finesList: initialFines },
  })

  useQueryRefetchErrorToast(isError, error, hasCachedQueryData(data))

  const revalidateQuery = () => {
    void queryClient.invalidateQueries({ queryKey: ['fines'] })
    router.refresh()
  }

  if (shouldShowFullQueryError(isError, data))
    return <span>Errore: {error?.message}</span>
  if (isPending && !hasCachedQueryData(data)) return null

  return <FinesList fines={data?.finesList ?? []} onChanged={revalidateQuery} />
}

export default FinesManager