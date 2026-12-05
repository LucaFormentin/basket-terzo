import { api } from '@/lib/api-client'
import { FineBaseSchema } from '@/types/fine'
import { AddRounded } from '@mui/icons-material'
import { Collapse } from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  onFineCreated: () => void
}

const AddNewFine = (props: Props) => {
  const [isFormOpen, setIsFormOpen] = useState(false)

  const form = useForm({
    defaultValues: {
      name: '',
      amount: '',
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

        await api.post('/fines/create', parsedData.data)

        toast.success('Multa creata!')
        setIsFormOpen(false)
        form.reset()
        props.onFineCreated()
      } catch {
        toast.error('Errore nella creazione della multa')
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
          <AddRounded />
        </span>
        <span className='player-name'>
          <span>Nuova multa</span>
          <span>Nome e importo in euro</span>
        </span>
      </button>
      <Collapse in={isFormOpen} timeout='auto' unmountOnExit>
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

export default AddNewFine