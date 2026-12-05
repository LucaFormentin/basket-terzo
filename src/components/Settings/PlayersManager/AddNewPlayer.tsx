import { api } from '@/lib/api-client'
import {
  parsePlayerBaseInfoFromForm,
  validatePlayerNumberField,
} from '@/lib/players/parse-player-base-info-form'
import { PlayerBaseInfoSchema } from '@/types/player'
import { PersonAddAlt1Rounded } from '@mui/icons-material'
import { Collapse } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  onPlayerCreated: () => void
}

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <span className='mt-0.5 block text-xs text-red-400' role='alert'>
      {message}
    </span>
  ) : null

const AddNewPlayer = (props: Props) => {
  const [isFormOpen, setIsFormOpen] = useState(false)

  const playerCreactionForm = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      number: '' as '' | number,
    },
    onSubmit: async (formData) => {
      const parsedData = parsePlayerBaseInfoFromForm(formData.value)

      if (!parsedData.success) return

      try {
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
            <playerCreactionForm.Field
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
          <playerCreactionForm.Field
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