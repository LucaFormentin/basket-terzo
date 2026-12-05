import { api } from '@/lib/api-client'
import { resolveFineAmount } from '@/lib/fines/amount'
import { FineBaseSchema, type FirebaseFine } from '@/types/fine'
import { DeleteRounded, EditRounded, GavelRounded } from '@mui/icons-material'
import { Collapse, IconButton } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  fine: FirebaseFine
  onChanged: () => void
}

const initialAmount = (fine: FirebaseFine) => String(resolveFineAmount(fine))

const FineListItem = ({ fine, onChanged }: Props) => {
  const [isEditing, setIsEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const form = useForm({
    defaultValues: {
      name: fine.name,
      amount: initialAmount(fine),
    },
    onSubmit: async (formData) => {
      try {
        const amount = Number.parseInt(formData.value.amount, 10)
        const parsedData = FineBaseSchema.safeParse({
          name: formData.value.name.trim(),
          amount,
        })

        if (!parsedData.success || !parsedData.data.name) {
          throw new Error('Invalid form data')
        }

        await api.post(`/fines/${fine.fineId}/update`, parsedData.data)
        toast.success('Multa aggiornata')
        setIsEditing(false)
        onChanged()
      } catch {
        toast.error('Errore nella modifica della multa')
      }
    },
  })

  const deleteFine = async () => {
    try {
      await api.get(`/fines/${fine.fineId}/delete`)
      toast.success('Multa eliminata')
      onChanged()
    } catch {
      toast.error('Errore nell’eliminazione della multa')
    }
  }

  const toggleEditing = () => {
    setConfirmDelete(false)
    if (!isEditing) {
      form.setFieldValue('name', fine.name)
      form.setFieldValue('amount', initialAmount(fine))
    }
    setIsEditing((open) => !open)
  }

  const toggleDelete = () => {
    setIsEditing(false)
    setConfirmDelete((open) => !open)
  }

  return (
    <div>
      <div className='player-info-row player-manage-row'>
        <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-blue-800 bg-blue-950'>
          <GavelRounded />
        </span>
        <div className='player-name'>
          <span>{fine.name}</span>
          <span>{fine.penitence}</span>
        </div>
        <IconButton
          size='small'
          aria-label={`Modifica ${fine.name}`}
          aria-expanded={isEditing}
          className={isEditing ? 'bg-blue-800' : undefined}
          onClick={toggleEditing}
        >
          <EditRounded />
        </IconButton>
        <IconButton
          size='small'
          color='error'
          aria-label={`Elimina ${fine.name}`}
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
          <form.Field
            name='name'
            children={(field) => (
              <input
                type='text'
                placeholder='Nome multa'
                aria-label='Nome multa'
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            )}
          />
          <form.Field
            name='amount'
            children={(field) => (
              <input
                type='number'
                min={0}
                step={1}
                inputMode='numeric'
                placeholder='Importo (€)'
                aria-label='Importo in euro'
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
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
            {`Eliminare ${fine.name}? Le multe non pagate già assegnate ai giocatori verranno rimosse; quelle già pagate restano nello storico.`}
          </p>
          <div className='editor-actions'>
            <button type='button' className='editor-btn' onClick={() => setConfirmDelete(false)}>
              Annulla
            </button>
            <button type='button' className='editor-btn editor-btn-danger' onClick={() => void deleteFine()}>
              Elimina
            </button>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

export default FineListItem