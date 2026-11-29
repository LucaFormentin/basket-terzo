import { api } from '@/lib/api-client'
import { type FirebasePlayer, PlayerBaseInfoSchema } from '@/types/player'
import { Collapse } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  player: FirebasePlayer
  onChanged: () => void
}

const PlayerListItem = ({ player, onChanged }: Props) => {
  const [isEditing, setIsEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const hasFines = player.finesList.length > 0

  const form = useForm({
    defaultValues: {
      firstName: player.firstName,
      lastName: player.lastName,
      number: player.number,
    },
    onSubmit: async (formData) => {
      if (!player.key) return

      try {
        const parsedData = PlayerBaseInfoSchema.safeParse({
          ...formData.value,
          firstName: formData.value.firstName.trim(),
          lastName: formData.value.lastName.trim(),
        })

        if (!parsedData.success || !parsedData.data.firstName || !parsedData.data.lastName) {
          throw new Error('Invalid form data')
        }

        await api.post(`/players/${player.key}/update`, parsedData.data)
        toast.success('Giocatore aggiornato')
        setIsEditing(false)
        onChanged()
      } catch {
        toast.error('Errore nella modifica del giocatore')
      }
    },
  })

  const deletePlayer = async () => {
    if (!player.key) return

    try {
      await api.get(`/players/${player.key}/delete`)
      toast.success('Giocatore eliminato')
      onChanged()
    } catch {
      toast.error('Errore nell’eliminazione del giocatore')
    }
  }

  return (
    <div className='rounded-3xl border-2 border-blue-800 p-3'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
        <div className='flex min-w-0 flex-1 items-center gap-3'>
          <span className='w-8 text-center text-lg font-semibold'>{player.number}</span>
          <span className='min-w-0'>
            <span className='block truncate font-semibold'>{player.lastName}</span>
            <span className='block truncate text-sm'>{player.firstName}</span>
          </span>
        </div>
        <div className='flex gap-2'>
          <button
            type='button'
            className='flex-1 rounded-3xl bg-blue-800 px-4 py-2 sm:flex-none'
            onClick={() => {
              setConfirmDelete(false)
              setIsEditing((open) => !open)
            }}
          >
            Modifica
          </button>
          <button
            type='button'
            className='flex-1 rounded-3xl bg-red-800 px-4 py-2 sm:flex-none'
            onClick={() => {
              setIsEditing(false)
              setConfirmDelete((open) => !open)
            }}
          >
            Elimina
          </button>
        </div>
      </div>
      <Collapse in={isEditing} timeout='auto' unmountOnExit>
        <form
          className='mt-3 flex flex-col gap-2'
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <form.Field
            name='firstName'
            children={(field) => (
              <input
                type='text'
                placeholder='Nome'
                aria-label='Nome'
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            )}
          />
          <form.Field
            name='lastName'
            children={(field) => (
              <input
                type='text'
                placeholder='Cognome'
                aria-label='Cognome'
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            )}
          />
          <form.Field
            name='number'
            children={(field) => (
              <input
                type='number'
                placeholder='Numero'
                aria-label='Numero'
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(parseInt(event.target.value, 10))}
                required
              />
            )}
          />
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <button type='submit' className='bg-blue-800 rounded-3xl p-2' disabled={!canSubmit}>
                {isSubmitting ? '...' : 'Salva'}
              </button>
            )}
          />
        </form>
      </Collapse>
      <Collapse in={confirmDelete} timeout='auto' unmountOnExit>
        <div className='mt-3 flex flex-col gap-2'>
          <p className='text-sm'>
            {`Eliminare ${player.firstName} ${player.lastName}?${
              hasFines ? ' Verranno eliminate anche le sue multe.' : ''
            }`}
          </p>
          <div className='flex gap-2'>
            <button type='button' className='rounded-3xl bg-red-700 px-4 py-2' onClick={() => void deletePlayer()}>
              Elimina
            </button>
            <button type='button' className='rounded-3xl bg-blue-800 px-4 py-2' onClick={() => setConfirmDelete(false)}>
              Annulla
            </button>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

export default PlayerListItem
