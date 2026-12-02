import { describe, expect, it } from 'vitest'
import { defaultLabels, labelsByLocale, resolveLabels } from './labels'

describe('labels', () => {
  it('fills the keys a caller leaves out with English', () => {
    expect(resolveLabels({ signOut: 'Logout' })).toEqual({ ...defaultLabels, signOut: 'Logout' })
    expect(resolveLabels()).toEqual(defaultLabels)
  })

  it('ships the same keys, all filled, for every locale', () => {
    const keys = Object.keys(defaultLabels).sort()
    for (const labels of Object.values(labelsByLocale)) {
      expect(Object.keys(labels).sort()).toEqual(keys)
      for (const value of Object.values(labels)) expect(value.trim()).not.toBe('')
    }
  })
})
