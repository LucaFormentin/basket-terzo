import { api } from '@/lib/api-client'
import {
  parsePlayerBaseInfoFromForm,
  validatePlayerNumberField,
} from '@/lib/players/parse-player-base-info-form'
import { type FirebasePlayer, PlayerBaseInfoSchema } from '@/types/player'
import { DeleteRounded, EditRounded } from '@mui/icons-material'
import { Collapse, IconButton } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  player: FirebasePlayer
  onChanged: () => void
}

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <span className='mt-0.5 block text-xs text-red-400' role='alert'>
      {message}
    </span>
  ) : null

const PlayerListItem = ({ player, onChanged }: Props) => {
  const [isEditing, setIsEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const hasFines = player.finesList.length > 0

  const form = useForm({
    defaultValues: {
      firstName: player.firstName,
      lastName: player.lastName,
      number: player.number as number | '',
    },
    onSubmit: async (formData) => {
      if (!player.key) return

      const parsedData = parsePlayerBaseInfoFromForm(formData.value)

      if (!parsedData.success) return

      try {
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

  const toggleEditing = () => {
    setConfirmDelete(false)
    if (!isEditing) form.reset()
    setIsEditing((open) => !open)
  }

  const toggleDelete = () => {
    setIsEditing(false)
    setConfirmDelete((open) => !open)
  }

  return (
    <div>
      <div className='player-info-row player-manage-row'>
        <div className='player-number'>
          <img src='/assets/jersey-circle.png' alt='' />
          <span>{player.number}</span>
        </div>
        <div className='player-name'>
          <span>{player.lastName}</span>
          <span>{player.firstName}</span>
        </div>
        <IconButton
          size='small'
          aria-label={`Modifica ${player.firstName} ${player.lastName}`}
          aria-expanded={isEditing}
          className={isEditing ? 'bg-blue-800' : undefined}
          onClick={toggleEditing}
        >
          <EditRounded />
        </IconButton>
        <IconButton
          size='small'
          color='error'
          aria-label={`Elimina ${player.firstName} ${player.lastName}`}
          aria-expanded={confirmDelete}
          className={confirmDelete ? 'bg-red-900' : undefined}
          onClick={toggleDelete}
        >
          <DeleteRounded />
        </IconButton>
      </div>
      <Collapse in={isEditing} timeout='auto' unmountOnExit>
        <form
          className='player-editor mt-1'
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <div className='flex items-center gap-2'>
            <form.Field
              name='number'
              validators={{
                onChange: ({ value }) => validatePlayerNumberField(value),
                onSubmit: ({ value }) => validatePlayerNumberField(value),
              }}
              children={(field) => (
                <div className='min-w-0 flex-1'>
                  <input
                    className='number-field'
                    inputMode='numeric'
                    placeholder='N°'
                    aria-label='Numero di maglia'
                    aria-invalid={field.state.meta.errors.length > 0}
                    name={field.name}
                    value={field.state.value === '' ? '' : field.state.value}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, '')
                      field.handleChange(digits === '' ? '' : Number.parseInt(digits, 10))
                    }}
                    onBlur={field.handleBlur}
                  />
                  <FieldError message={field.state.meta.errors[0]} />
                </div>
              )}
            />
            <form.Field
              name='lastName'
              validators={{
                onChange: ({ value }) => {
                  const parsed = PlayerBaseInfoSchema.shape.lastName.safeParse(value)
                  return parsed.success ? undefined : parsed.error.issues[0]?.message
                },
                onSubmit: ({ value }) => {
                  const parsed = PlayerBaseInfoSchema.shape.lastName.safeParse(value)
                  return parsed.success ? undefined : parsed.error.issues[0]?.message
                },
              }}
              children={(field) => (
                <div className='min-w-0 flex-1'>
                  <input
                    type='text'
                    placeholder='Cognome'
                    aria-label='Cognome'
                    aria-invalid={field.state.meta.errors.length > 0}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                  />
                  <FieldError message={field.state.meta.errors[0]} />
                </div>
              )}
            />
          </div>
          <form.Field
            name='firstName'
            validators={{
              onChange: ({ value }) => {
                const parsed = PlayerBaseInfoSchema.shape.firstName.safeParse(value)
                return parsed.success ? undefined : parsed.error.issues[0]?.message
              },
              onSubmit: ({ value }) => {
                const parsed = PlayerBaseInfoSchema.shape.firstName.safeParse(value)
                return parsed.success ? undefined : parsed.error.issues[0]?.message
              },
            }}
            children={(field) => (
              <div>
                <input
                  type='text'
                  placeholder='Nome'
                  aria-label='Nome'
                  aria-invalid={field.state.meta.errors.length > 0}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                />
                <FieldError message={field.state.meta.errors[0]} />
              </div>
            )}
          />
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <div className='editor-actions'>
                <button type='button' className='editor-btn' onClick={() => setIsEditing(false)}>
                  Annulla
                </button>
                <button type='submit' className='editor-btn editor-btn-primary' disabled={!canSubmit}>
                  {isSubmitting ? '...' : 'Salva'}
                </button>
              </div>
            )}
          />
        </form>
      </Collapse>
      <Collapse in={confirmDelete} timeout='auto' unmountOnExit>
        <div className='player-editor mt-1'>
          <p className='text-sm'>
            {`Eliminare ${player.firstName} ${player.lastName}?${
              hasFines ? ' Verranno eliminate anche le sue multe.' : ''
            }`}
          </p>
          <div className='editor-actions'>
            <button type='button' className='editor-btn' onClick={() => setConfirmDelete(false)}>
              Annulla
            </button>
            <button type='button' className='editor-btn editor-btn-danger' onClick={() => void deletePlayer()}>
              Elimina
            </button>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

export default PlayerListItem