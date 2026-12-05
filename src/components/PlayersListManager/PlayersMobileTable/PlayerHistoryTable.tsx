import { useUserCtx } from '@/app/context/UserContext'
import {
  formatPenitenceDisplay,
  resolveFineAmount,
} from '@/lib/fines/amount'
import { formatFineDateDisplay } from '@/lib/fines/format-fine-date'
import { type PlayerFine } from '@/types/fine'
import { DeleteRounded, DoneRounded } from '@mui/icons-material'
import { Chip, IconButton } from '@mui/material'
import { useState } from 'react'
import { sortFinesUnpaidFirst } from './sortFinesUnpaidFirst'

type ConfirmAction = { fineId: string; type: 'pay' | 'delete' }

type Props = {
  finesList: PlayerFine[]
  pendingFineId: string | null
  onConvertToPaidFine: (fineObjId: string) => void
  onDeleteFine: (fineObjId: string) => void
}

const PlayerHistoryTable = (props: Props) => {
  const { role } = useUserCtx()
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)

  const finesList = sortFinesUnpaidFirst(props.finesList)

  const clearConfirm = () => setConfirmAction(null)

  const renderList = () => {
    return finesList.map((fine) => {
      const isPending = props.pendingFineId === fine._id
      const isConfirming =
        confirmAction?.fineId === fine._id && confirmAction != null

      let paidStatusChip = fine.paid ? (
        <Chip label='Pagata' color='success' size='small' />
      ) : role === 'ADMIN' ? (
        isConfirming ? (
          <div className='flex w-full flex-col gap-1'>
            <p className='text-xs'>
              {confirmAction.type === 'pay'
                ? 'Segnare questa multa come pagata?'
                : 'Eliminare questa multa? Verrà rimossa dallo storico.'}
            </p>
            <div className='editor-actions'>
              <button
                type='button'
                className='editor-btn'
                disabled={isPending}
                onClick={clearConfirm}
              >
                Annulla
              </button>
              <button
                type='button'
                className={
                  confirmAction.type === 'pay'
                    ? 'editor-btn editor-btn-primary'
                    : 'editor-btn editor-btn-danger'
                }
                disabled={isPending}
                onClick={() => {
                  const action = confirmAction
                  clearConfirm()
                  if (action.type === 'pay') {
                    props.onConvertToPaidFine(fine._id)
                  } else {
                    props.onDeleteFine(fine._id)
                  }
                }}
              >
                {confirmAction.type === 'pay' ? 'Segna pagata' : 'Elimina'}
              </button>
            </div>
          </div>
        ) : (
          <div className='flex w-full'>
            <Chip label='Da pagare' color='error' size='small' />
            <IconButton
              size='small'
              className='flex ml-auto'
              aria-label='Segna come pagata'
              disabled={isPending}
              onClick={() => setConfirmAction({ fineId: fine._id, type: 'pay' })}
            >
              <DoneRounded />
            </IconButton>
            <IconButton
              size='small'
              className='flex ml-auto'
              aria-label='Elimina multa'
              disabled={isPending}
              onClick={() =>
                setConfirmAction({ fineId: fine._id, type: 'delete' })
              }
            >
              <DeleteRounded />
            </IconButton>
          </div>
        )
      ) : (
        <Chip label='Da pagare' color='error' size='small' />
      )

      const amountLabel = formatPenitenceDisplay(resolveFineAmount(fine))

      return (
        <div key={fine._id} className='player-history-table-row'>
          <div className='tr-info w-2/3'>
            <span>{formatFineDateDisplay(fine.date)}</span>
            <span>
              {fine.name}{' '}
              <span className='font-semibold text-white'>{amountLabel}</span>
            </span>
          </div>
          <div className='paid-status-chip w-1/3'>{paidStatusChip}</div>
        </div>
      )
    })
  }

  return <>{renderList()}</>
}

export default PlayerHistoryTable