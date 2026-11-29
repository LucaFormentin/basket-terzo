import { type DefaultOptions } from '@tanstack/react-query'

// read docs to set up queries
export const queryConfig = {
  queries: {
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  },
} satisfies DefaultOptions
