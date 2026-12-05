import { describe, expect, it } from 'vitest'
import {
  hasCachedQueryData,
  isPlayerHistoryQueryEnabled,
  shouldShowFullQueryError,
} from './query-ui'

describe('shouldShowFullQueryError', () => {
  it('shows full error only when there is no cached data', () => {
    expect(shouldShowFullQueryError(true, undefined)).toBe(true)
    expect(shouldShowFullQueryError(true, null)).toBe(true)
    expect(shouldShowFullQueryError(true, [])).toBe(false)
    expect(shouldShowFullQueryError(true, { data: [] })).toBe(false)
    expect(shouldShowFullQueryError(false, undefined)).toBe(false)
  })
})

describe('hasCachedQueryData', () => {
  it('treats empty collections as cached data', () => {
    expect(hasCachedQueryData([])).toBe(true)
    expect(hasCachedQueryData({ finesList: [] })).toBe(true)
    expect(hasCachedQueryData(undefined)).toBe(false)
    expect(hasCachedQueryData(null)).toBe(false)
  })
})

describe('isPlayerHistoryQueryEnabled', () => {
  it('runs only for an open history section with a key', () => {
    expect(isPlayerHistoryQueryEnabled('player-1', true)).toBe(true)
    expect(isPlayerHistoryQueryEnabled('player-1', false)).toBe(false)
    expect(isPlayerHistoryQueryEnabled('', true)).toBe(false)
  })
})