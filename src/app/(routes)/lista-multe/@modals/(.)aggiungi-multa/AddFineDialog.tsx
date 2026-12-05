'use client'

import { api } from '@/lib/api-client'
import {
  formatPenitenceDisplay,
  resolveFineAmount,
} from '@/lib/fines/amount'
import { toPlayerInfoList } from '@/lib/players/to-player-info'
import { type FirebaseFine } from '@/types/fine'
import { type FirebasePlayer, type PlayerInfo } from '@/types/player'
import { CloseRounded } from '@mui/icons-material'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
} from '@mui/material'
import { useRouter, useSearchParams } from 'next/navigation'
import { type ChangeEvent, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import './dialog.css'

const fetchPlayersInfo = async (): Promise<PlayerInfo[]> => {
  const response = await api.get<{ data: FirebasePlayer[] }>('/players/get-all')
  return toPlayerInfoList(response.data ?? [])
}

const AddFineDialog = () => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const params = useSearchParams()
  const firebaseKey = params.get('firebaseKey')
  const [radioGroupValue, setRadioGroupValue] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  const {
    data: finesData,
    isPending: isFinesPending,
    isError: isFinesError,
  } = useQuery<{ finesList: FirebaseFine[] }>({
    queryKey: ['fines'],
    queryFn: () => api.get('/fines/get-all'),
  })
  const finesList = finesData?.finesList ?? []

  const { data: playersInfo, isPending: isPlayersPending } = useQuery({
    queryKey: ['playersInfo'],
    queryFn: fetchPlayersInfo,
    enabled: !!firebaseKey,
  })

  const player =
    firebaseKey && playersInfo
      ? playersInfo.find((p) => p.firebaseKey === firebaseKey)
      : undefined

  const playerHeading = (() => {
    if (!firebaseKey) return 'Giocatore non specificato.'
    if (isPlayersPending && !playersInfo) return null
    if (!player) return 'Giocatore non trovato.'
    return `Multa per ${player.firstName} ${player.lastName}`
  })()

  const closeDialog = () => router.back()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    setRadioGroupValue((e.target as HTMLInputElement).value)

  const selectFine = async () => {
    if (!firebaseKey || !radioGroupValue || submitLockRef.current) return

    submitLockRef.current = true
    setIsSubmitting(true)

    try {
      await api.get(`/players/${firebaseKey}/add-fine`, {
        params: { fineId: radioGroupValue },
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['finesList', firebaseKey] }),
        queryClient.invalidateQueries({ queryKey: ['playersInfo'] }),
      ])
      toast.success('Multa assegnata')
      closeDialog()
    } catch {
      toast.error('Errore durante l’assegnazione della multa')
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  const selectDisabled =
    !radioGroupValue ||
    isSubmitting ||
    isFinesPending ||
    finesList.length === 0 ||
    isFinesError

  return (
    <Dialog
      open
      onClose={closeDialog}
      fullWidth
      maxWidth={false}
      slotProps={{
        paper: { className: 'add-fine-dialog-paper' },
      }}
    >
      <div className='container'>
        <DialogTitle component={'div'} className='flex items-center'>
          <div>
            <h6 className='text-xl'>Aggiungi multa</h6>
            {playerHeading != null && (
              <p className='text-sm font-normal mt-1'>{playerHeading}</p>
            )}
          </div>
          <IconButton
            aria-label='Chiudi'
            onClick={closeDialog}
            className='ml-auto'
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <RadioGroup
            name='fines'
            value={radioGroupValue}
            onChange={handleChange}
          >
            {isFinesPending && finesList.length === 0 && (
              <span>Caricamento...</span>
            )}
            {isFinesError && finesList.length === 0 && (
              <span>Errore nel caricamento delle multe. Riprova più tardi.</span>
            )}
            {!isFinesPending && !isFinesError && finesList.length === 0 && (
              <span>Nessuna multa disponibile nel catalogo.</span>
            )}
            {finesList.map((fine) => {
              const amount = resolveFineAmount(fine)
              return (
                <FormControlLabel
                  key={fine.fineId}
                  value={fine.fineId}
                  label={`${fine.name} — ${formatPenitenceDisplay(amount)}`}
                  control={<Radio />}
                />
              )
            })}
          </RadioGroup>
        </DialogContent>
        <DialogActions id='actions'>
          <Button onClick={closeDialog}>Annulla</Button>
          <Button
            id='select-fine-btn'
            onClick={selectFine}
            disabled={selectDisabled}
            aria-busy={isSubmitting}
          >
            Seleziona
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  )
}

export default AddFineDialog