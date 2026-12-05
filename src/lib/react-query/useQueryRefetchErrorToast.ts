'use client'

import { useEffect } from 'react'
import toast from 'react-hot-toast'

export function useQueryRefetchErrorToast(
  isError: boolean,
  error: Error | null,
  hasCachedData: boolean
) {
  useEffect(() => {
    if (!isError || !hasCachedData || !error) return
    toast.error('Impossibile aggiornare i dati. Riprova più tardi.')
  }, [isError, error, hasCachedData])
}