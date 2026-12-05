import { ROUTES } from '@/lib/routes'
import { cn } from '@/lib/utils/helpers'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

const Footer = () => {
  const pathname = usePathname()

  const routesNavActions = ROUTES.map((route) => {
    /**
     * Checks if the current pathname matches the given route's href
     * or if the route's href is not the root ('/') and the pathname starts with the route's href.
     */
    let isCurrentRoute =
      pathname === route.href ||
      (route.href !== '/' && pathname.startsWith(route.href))

    return (
      <BottomNavigationAction
        key={route.href}
        LinkComponent={Link}
        href={route.href}
        label={route.label}
        icon={<route.icon />}
        aria-current={isCurrentRoute ? 'page' : undefined}
        showLabel
        className={cn(
          'max-w-none flex-1 shrink whitespace-nowrap rounded-3xl px-1 transition-colors hover:bg-blue-800/40',
          '[&_.MuiBottomNavigationAction-label]:text-[0.7rem] [&_.MuiBottomNavigationAction-label]:leading-tight',
          isCurrentRoute && 'bg-blue-800 text-white'
        )}
      />
    )
  })

  return (
    <BottomNavigation
      component={'footer'}
      className={cn(
        'app-footer fixed left-3 right-3 z-50 mx-auto min-h-16 max-w-md',
        'gap-0.5 rounded-2xl border border-blue-800/60 bg-blue-950/90 px-1.5 py-2',
        'shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md'
      )}
    >
      {routesNavActions}
    </BottomNavigation>
  )
}

export default Footer
