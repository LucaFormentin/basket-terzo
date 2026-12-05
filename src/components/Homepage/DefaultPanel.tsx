'use client'

import { useUserCtx } from '@/app/context/UserContext'
import {
  AdminPanelSettingsRounded,
  PersonRounded,
} from '@mui/icons-material'
import { Button } from '@mui/material'
import Link from 'next/link'
import * as motion from 'framer-motion/client'
import toast from 'react-hot-toast'

type Props = {
  onAdminClick: () => void
  reduceMotion?: boolean
}

const DefaultPanel = (props: Props) => {
  const { setRole } = useUserCtx()
  const reduceMotion = props.reduceMotion ?? false

  const panelMotion = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.3 },
      }

  return (
    <motion.div className='panel-container' {...panelMotion}>
      <span>Accedi come:</span>
      <Button
        endIcon={<AdminPanelSettingsRounded />}
        className='bg-blue-800 p-4 rounded-3xl w-3/4 text-white'
        onClick={props.onAdminClick}
      >
        <span className='capitalize text-base font-normal'>Admin</span>
      </Button>
      <Button
        component={Link}
        href='/lista-multe'
        endIcon={<PersonRounded />}
        className='bg-blue-800 p-4 rounded-3xl w-3/4 text-white'
        onClick={() => {
          setRole('GUEST')
          toast.success('Loggato come Ospite!')
        }}
      >
        <span className='capitalize text-base font-normal'>Ospite</span>
      </Button>
    </motion.div>
  )
}

export default DefaultPanel