'use client'

import {
  GavelRounded,
  GroupRounded,
  KeyboardArrowRightRounded,
  PaidRounded,
} from '@mui/icons-material'
import React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils/helpers'
import { useUserCtx } from '@/app/context/UserContext'

type MenuItemProps = {
  href: string
  label: string
  icon: React.ElementType
  color?: string
  disabled?: boolean
}

const MenuItem = (props: MenuItemProps) => {
  return (
    <div className={cn(props.disabled && 'pointer-events-none opacity-50')}>
      <Link
        className='border-2 border-blue-800 rounded-2xl p-4 flex items-center'
        href={props.href}
      >
        <div className={cn('rounded-2xl p-4', props.color ?? 'bg-blue-800')}>
          <props.icon />
        </div>
        <span className='ml-4 font-semibold text-lg'>{props.label}</span>
        <div className='ml-auto rounded-2xl bg-blue-500 p-4'>
          <KeyboardArrowRightRounded />
        </div>
      </Link>
    </div>
  )
}

const Settings = () => {
  const { role } = useUserCtx()

  return (
    <section className='w-full h-full flex flex-col gap-4'>
      {role === 'ADMIN' && (
        <>
          <MenuItem
            href='/impostazioni/modifica-multe'
            label='Gestisci Multe'
            icon={GavelRounded}
            color='bg-yellow-600'
          />
          <MenuItem
            href='/impostazioni/modifica-giocatori'
            label='Gestisci Giocatori'
            icon={GroupRounded}
          />
        </>
      )}
      <MenuItem
        href='/impostazioni/controlla-cassa'
        label='Controlla Cassa'
        icon={PaidRounded}
        color='bg-green-600'
      />
    </section>
  )
}

export default Settings