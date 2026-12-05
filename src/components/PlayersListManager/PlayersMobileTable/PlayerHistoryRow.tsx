import { api } from '@/lib/api-client'
import { isPlayerHistoryQueryEnabled } from '@/lib/react-query/query-ui'
import { useQueryRefetchErrorToast } from '@/lib/react-query/useQueryRefetchErrorToast'
import { type PlayerFine } from '@/types/fine'
import { Collapse } from '@mui/material'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import PlayerHistoryTable from './PlayerHistoryTable'

type Props = {
  openHistory: boolean
  playerFirebaseKey: string
}

const PlayerHistoryRow = (props: Props) => {
  const queryClient = useQueryClient()
  const [pendingFineId, setPendingFineId] = useState<string | null>(null)
  const inFlightFineIdRef = useRef<string | null>(null)

  const { status, data, error, isError } = useQuery<{ data: PlayerFine[] }>({
    queryKey: ['finesList', props.playerFirebaseKey],
    queryFn: () => api.get(`/players/${props.playerFirebaseKey}/get-history`),
    enabled: isPlayerHistoryQueryEnabled(
      props.playerFirebaseKey,
      props.openHistory
    ),
    placeholderData: keepPreviousData,
  })

  useQueryRefetchErrorToast(isError, error, data != null)

  const refreshPlayerData = async () => {
    try {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['finesList', props.playerFirebaseKey],
        }),
        queryClient.invalidateQueries({ queryKey: ['playersInfo'] }),
      ])
    } catch {
      toast.error('Operazione completata, ma i dati non sono stati aggiornati')
    }
  }

  const convertToPaidFine = async (fineObjId: string) => {
    if (inFlightFineIdRef.current) return

    inFlightFineIdRef.current = fineObjId
    setPendingFineId(fineObjId)

    try {
      await api.get(`/players/${props.playerFirebaseKey}/convert-to-paid`, {
        params: { fineObjId },
      })
    } catch {
      toast.error('Errore durante il pagamento della multa')
      return
    } finally {
      inFlightFineIdRef.current = null
      setPendingFineId(null)
    }

    toast.success('Multa segnata come pagata!')
    await refreshPlayerData()
  }

  const deleteFine = async (fineObjId: string) => {
    if (inFlightFineIdRef.current) return

    inFlightFineIdRef.current = fineObjId
    setPendingFineId(fineObjId)

    try {
      await api.get(`/players/${props.playerFirebaseKey}/delete-fine`, {
        params: { fineObjId },
      })
    } catch {
      toast.error('Errore durante l’eliminazione della multa')
      return
    } finally {
      inFlightFineIdRef.current = null
      setPendingFineId(null)
    }

    toast.success('Multa eliminata!')
    await refreshPlayerData()
  }

  const finesList = data?.data ?? []

  const renderFeedback = () => {
    if (status === 'pending' && finesList.length === 0) {
      return <span>Caricamento...</span>
    }
    if (isError && finesList.length === 0) {
      return <span>Errore: {error?.message}</span>
    }
    if (status === 'success' && finesList.length === 0) {
      return <span>Nessuna multa trovata!</span>
    }
  }

  const renderTable = () => {
    if (finesList.length === 0) return

    return (
      <PlayerHistoryTable
        finesList={finesList}
        pendingFineId={pendingFineId}
        onConvertToPaidFine={convertToPaidFine}
        onDeleteFine={deleteFine}
      />
    )
  }

  return (
    <Collapse in={props.openHistory} timeout='auto' unmountOnExit>
      <div className='player-history'>
        <h6 className='text-sm font-bold'>Cronologia</h6>
        {renderFeedback()}
        {renderTable()}
      </div>
    </Collapse>
  )
}

export default PlayerHistoryRow