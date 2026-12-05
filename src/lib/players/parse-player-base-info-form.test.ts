import { describe, expect, it } from 'vitest'
import {
  parsePlayerBaseInfoFromForm,
  validatePlayerNumberField,
} from './parse-player-base-info-form'

describe('parsePlayerBaseInfoFromForm', () => {
  it('trims names and accepts valid data', () => {
    const parsed = parsePlayerBaseInfoFromForm({
      firstName: '  Marco  ',
      lastName: 'Rossi',
      number: 7,
    })

    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data).toEqual({
        firstName: 'Marco',
        lastName: 'Rossi',
        number: 7,
      })
    }
  })

  it('rejects blank names and invalid jersey numbers', () => {
    expect(
      parsePlayerBaseInfoFromForm({ firstName: '   ', lastName: 'Rossi', number: 10 }).success
    ).toBe(false)
    expect(
      parsePlayerBaseInfoFromForm({ firstName: 'Marco', lastName: '', number: 10 }).success
    ).toBe(false)
    expect(
      parsePlayerBaseInfoFromForm({ firstName: 'Marco', lastName: 'Rossi', number: 0 }).success
    ).toBe(false)
    expect(
      parsePlayerBaseInfoFromForm({ firstName: 'Marco', lastName: 'Rossi', number: '' }).success
    ).toBe(false)
  })
})

describe('validatePlayerNumberField', () => {
  it('requires a jersey number and rejects zero', () => {
    expect(validatePlayerNumberField('')).toBe('Inserisci il numero di maglia')
    expect(validatePlayerNumberField(0)).toMatch(/numero di maglia/)
  })
})