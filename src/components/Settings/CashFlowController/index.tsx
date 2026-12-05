'use client'

import { api } from '@/lib/api-client'
import { useQueryRefetchErrorToast } from '@/lib/react-query/useQueryRefetchErrorToast'
import { type CashFlowT } from '@/types/player'
import { SyncRounded } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Image from 'next/image'

const AmountSkeleton = () => (
  <div
    className='mt-1 h-7 w-20 max-w-full animate-pulse rounded-2xl bg-blue-900/50'
    aria-hidden
  />
)

const TotalAmountSkeleton = () => (
  <div
    className='mt-1 h-12 w-28 max-w-full animate-pulse rounded-2xl bg-blue-900/60'
    aria-hidden
  />
)

const CashFlowController = () => {
  const queryClient = useQueryClient()

  const getCashFlow = async (): Promise<{ data: CashFlowT }> => {
    const res = (await api.get(`/cash/${Date.now()}/get-cash-flow`, {
      cache: 'no-store',
    })) as { data: CashFlowT }
    return { data: res.data }
  }

  const { data, error, isError, isPending, isFetching } = useQuery<{
    data: CashFlowT
  }>({
    queryKey: ['cashFlow'],
    queryFn: () => getCashFlow(),
  })

  useQueryRefetchErrorToast(isError, error, data != null)

  const refreshCashFlow = () => {
    if (isFetching) return
    queryClient.invalidateQueries({
      queryKey: ['cashFlow'],
    })
  }

  const hasAmounts = data?.data != null
  const showInitialLoading = isPending && !hasAmounts
  const showInitialError = isError && !hasAmounts

  const missingDisplay = showInitialLoading ? (
    <AmountSkeleton />
  ) : showInitialError ? (
    'Errore nel caricamento'
  ) : (
    `${data!.data.missing} €`
  )

  const collectedDisplay = showInitialLoading ? (
    <AmountSkeleton />
  ) : showInitialError ? (
    'Errore nel caricamento'
  ) : (
    `${data!.data.collected} €`
  )

  const totalDisplay = showInitialLoading ? (
    <TotalAmountSkeleton />
  ) : showInitialError ? (
    'Errore nel caricamento'
  ) : (
    `${data!.data.total} €`
  )

  return (
    <>
      <div className='flex flex-col items-center justify-center'>
        <div className='bg-blue-950 rounded-3xl w-full my-4 p-4 flex flex-col gap-3 items-center justify-center'>
          <div className='flex items-center justify-center gap-3 w-full'>
            <div className='bg-blue-800/40 p-4 rounded-3xl w-full'>
              <p>Soldi mancanti:</p>
              <div className='font-semibold text-xl'>{missingDisplay}</div>
            </div>
            <div className='bg-blue-800/40 p-4 rounded-3xl w-full'>
              <p>Soldi incassati:</p>
              <div className='font-semibold text-xl'>{collectedDisplay}</div>
            </div>
          </div>
          <div className='p-4 rounded-3xl w-full flex items-center justify-center gap-5 bg-blue-800'>
            <Image
              src={'/assets/earning.png'}
              alt='earnings'
              width={80}
              height={80}
              priority
            />
            <div>
              <p>Totale Cassa:</p>
              <div className='font-bold text-5xl'>{totalDisplay}</div>
            </div>
          </div>
        </div>
      </div>
      <Button
        startIcon={<SyncRounded />}
        className='bg-green-800 text-white p-2 rounded-3xl w-full'
        onClick={() => refreshCashFlow()}
        disabled={isFetching}
      >
        Aggiorna Cassa
      </Button>
    </>
  )
}

export default CashFlowController