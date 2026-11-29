'use client'

import { usePlayerCtx } from '@/app/context/PlayerContext'
import { api } from '@/lib/api-client'
import { type FirebaseFine } from '@/types/fine'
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
import { type ChangeEvent, useState } from 'react'
import toast from 'react-hot-toast'
import './dialog.css'

const AddFineDialog = () => {
  const { updatePlayerStatus } = usePlayerCtx()
  const queryClient = useQueryClient()
  const router = useRouter()
  const params = useSearchParams()
  const [radioGroupValue, setRadioGroupValue] = useState<string | null>(null)
  const { data, status } = useQuery<{ finesList: FirebaseFine[] }>({
    queryKey: ['fines'],
    queryFn: () => api.get('/fines/get-all'),
  })
  const finesList = data?.finesList ?? []

  const closeDialog = () => router.back()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    setRadioGroupValue((e.target as HTMLInputElement).value)

  const selectFine = async () => {
    const firebaseKey = params.get('firebaseKey')

    if (!firebaseKey || !radioGroupValue) return

    try {
      await api.get(`/players/${firebaseKey}/add-fine`, {
        params: { fineId: radioGroupValue },
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['playerInfo', firebaseKey] }),
        queryClient.invalidateQueries({ queryKey: ['finesList', firebaseKey] }),
        queryClient.invalidateQueries({ queryKey: ['playersInfo'] }),
      ])
      updatePlayerStatus(firebaseKey, false)
      closeDialog()
    } catch {
      toast.error('Errore durante l’assegnazione della multa')
    }
  }

  return (
    <Dialog open onClose={closeDialog}>
      <div className='container'>
        <DialogTitle component={'div'} className='flex items-center'>
          <h6 className='text-xl'>Aggiungi multa</h6>
          <IconButton
            aria-label='close'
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
            {status === 'pending' && finesList.length === 0 && (
              <span>Caricamento...</span>
            )}
            {finesList.map((fine) => (
              <FormControlLabel
                key={fine.fineId}
                value={fine.fineId}
                label={fine.name}
                control={<Radio />}
              />
            ))}
          </RadioGroup>
        </DialogContent>
        <DialogActions id='actions'>
          <Button onClick={closeDialog}>Annulla</Button>
          <Button
            id='select-fine-btn'
            onClick={selectFine}
            disabled={!radioGroupValue}
          >
            Seleziona
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  )
}

export default AddFineDialog
