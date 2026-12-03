import { api } from '@/lib/api-client'
import { PlayerBaseInfoSchema } from '@/types/player'
import { PersonAddAlt1Rounded } from '@mui/icons-material'
import { Collapse } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  onPlayerCreated: () => void
}

const AddNewPlayer = (props: Props) => {
  const [isFormOpen, setIsFormOpen] = useState(false)

  const playerCreactionForm = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      number: 0,
    },
    onSubmit: async (formData) => {
      try {
        const parsedData = PlayerBaseInfoSchema.safeParse(formData.value)

        if (!parsedData.success || parsedData.data.number <= 0) throw new Error('Invalid form data')

        await api.post('/players/create-new', parsedData.data)

        toast.success('Giocatore creato!')
        setIsFormOpen(false)
        playerCreactionForm.reset()
        props.onPlayerCreated()
      } catch {
        toast.error('Errore nella creazione del giocatore')
      }
    },
  })

  return (
    <div>
      <button
        type='button'
        className='player-info-row player-manage-row w-full bg-transparent text-left'
        aria-expanded={isFormOpen}
        onClick={() => setIsFormOpen((open) => !open)}
      >
        <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-blue-800 bg-blue-950'>
          <PersonAddAlt1Rounded />
        </span>
        <span className='player-name'>
          <span>Nuovo giocatore</span>
          <span>Nome, cognome e numero</span>
        </span>
      </button>
      <Collapse in={isFormOpen} timeout='auto' unmountOnExit>
        <form
          className='player-editor mt-1'
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void playerCreactionForm.handleSubmit()
          }}
        >
          <div className='flex items-center gap-2'>
            <playerCreactionForm.Field
              name='number'
              children={(field) => (
                <input
                  className='number-field'
                  inputMode='numeric'
                  placeholder='N°'
                  aria-label='Numero'
                  name={field.name}
                  value={field.state.value === 0 ? '' : field.state.value}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, '')
                    field.handleChange(digits === '' ? 0 : Number.parseInt(digits, 10))
                  }}
                  required
                />
              )}
            />
            <playerCreactionForm.Field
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
          </div>
          <playerCreactionForm.Field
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
          <playerCreactionForm.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <div className='editor-actions'>
                <button type='button' className='editor-btn' onClick={() => setIsFormOpen(false)}>
                  Annulla
                </button>
                <button type='submit' className='editor-btn editor-btn-primary' disabled={!canSubmit}>
                  {isSubmitting ? '...' : 'Crea'}
                </button>
              </div>
            )}
          />
        </form>
      </Collapse>
    </div>
  )
}

export default AddNewPlayer
