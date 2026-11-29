import { describe, expect, it } from 'vitest'
import { uniquePlayerKey } from './list-key'

describe('uniquePlayerKey', () => {
  it('keeps players that share an _id distinct', () => {
    const sharedId = 'el6tl1wtji1xytno'
    const keys = [
      uniquePlayerKey({ key: '-O7hPds-l5MJJH__3w_A', _id: sharedId }, 0),
      uniquePlayerKey({ key: '-O7hPds-l8MJJH__3w_Y', _id: sharedId }, 1),
      uniquePlayerKey({ key: '-O7hPds-l8MXJH__3w_A', _id: sharedId }, 2),
    ]

    expect(new Set(keys).size).toBe(keys.length)
  })

  it('does not reuse a shared _id when the firebase key is missing', () => {
    const sharedId = 'el6tl1wtji1xytno'
    const first = uniquePlayerKey({ key: null, _id: sharedId }, 0)
    const second = uniquePlayerKey({ key: null, _id: sharedId }, 1)

    expect(first).not.toBe(second)
    expect(first).not.toBe(sharedId)
  })
})
