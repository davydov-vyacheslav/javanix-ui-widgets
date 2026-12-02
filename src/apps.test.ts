import { describe, expect, it } from 'vitest'
import example from '../docs/apps.example.json?raw'
import { parseApps } from './apps'

describe('parseApps', () => {
  it('reads the documented example without dropping anything', () => {
    const apps = parseApps(JSON.parse(example))
    expect(apps?.map((a) => a.id)).toEqual(['rwx', 'skill'])
    expect(apps?.[0]).toEqual({
      id: 'rwx',
      name: 'RWX',
      url: 'https://rwx.example.com/',
      icon: 'https://rwx.example.com/icon-192.png',
      description: 'Books, films, reminders',
    })
    expect(apps?.[1]?.icon).toBeUndefined()
  })

  it('returns null for something that is not a version 1 document', () => {
    expect(parseApps(null)).toBeNull()
    expect(parseApps('apps')).toBeNull()
    expect(parseApps({ version: 1 })).toBeNull()
    expect(parseApps({ version: 2, apps: [] })).toBeNull()
    expect(parseApps({ apps: 'x' })).toBeNull()
  })

  it('accepts a missing version and an empty list', () => {
    expect(parseApps({ apps: [] })).toEqual([])
  })

  it('drops bad entries one by one and keeps the rest', () => {
    const apps = parseApps({
      version: 1,
      apps: [
        { id: 'ok', name: 'Ok', url: 'https://ok.example.com/' },
        { id: 'js', name: 'Js', url: 'javascript:alert(1)' },
        { id: 'data', name: 'Data', url: 'data:text/html,hi' },
        { id: '', name: 'No id', url: 'https://x.example.com/' },
        { id: 'noname', name: '  ', url: 'https://x.example.com/' },
        { id: 'ok', name: 'Repeated id', url: 'https://other.example.com/' },
        'garbage',
        null,
      ],
    })
    expect(apps).toEqual([{ id: 'ok', name: 'Ok', url: 'https://ok.example.com/' }])
  })

  it('drops a bad icon but keeps the entry', () => {
    const apps = parseApps({
      version: 1,
      apps: [{ id: 'a', name: 'A', url: 'https://a.example.com/', icon: 'javascript:alert(1)' }],
    })
    expect(apps).toEqual([{ id: 'a', name: 'A', url: 'https://a.example.com/' }])
  })

  it('resolves relative urls against the document url', () => {
    const apps = parseApps(
      { version: 1, apps: [{ id: 'a', name: 'A', url: '/app/', icon: 'icons/a.png' }] },
      'https://auth.example.com/static/apps.json',
    )
    expect(apps).toEqual([
      { id: 'a', name: 'A', url: 'https://auth.example.com/app/', icon: 'https://auth.example.com/static/icons/a.png' },
    ])
  })
})
