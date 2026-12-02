import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AppEntry } from './apps'
import { AppSwitcher } from './AppSwitcher'

const URL = 'https://auth.example.com/apps.json'
const CACHE_KEY = 'widgets:apps:v1'
const doc = {
  version: 1,
  apps: [
    { id: 'rwx', name: 'RWX', url: 'https://rwx.example.com/' },
    { id: 'skill', name: 'Skill Tree', url: 'https://skill.example.com/' },
  ],
}
const respond = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }) as Response)
const fail = () =>
  vi.fn(async () => {
    throw new TypeError('offline')
  })
const fallback: AppEntry[] = [{ id: 'fb', name: 'Fallback App', url: 'https://fb.example.com/' }]
const open = () => fireEvent.click(screen.getByRole('button', { name: 'Apps' }))

afterEach(() => vi.restoreAllMocks())

describe('AppSwitcher fetch', () => {
  it('lists the apps from apps.json (public request: no credentials)', async () => {
    const fetchImpl = respond(doc)
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} />)
    open()
    expect(await screen.findByRole('link', { name: 'RWX' })).toHaveProperty('href', 'https://rwx.example.com/')
    expect(screen.getByRole('link', { name: 'Skill Tree' })).toBeTruthy()
    expect(fetchImpl).toHaveBeenCalledWith(
      URL,
      expect.objectContaining({ credentials: 'omit', headers: { Accept: 'application/json' } }),
    )
  })

  it('writes the good response to the cache', async () => {
    render(<AppSwitcher url={URL} fetchImpl={respond(doc)} />)
    await waitFor(() => expect(localStorage.getItem(CACHE_KEY)).not.toBeNull())
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as { apps: AppEntry[] }
    expect(cached.apps.map((a) => a.id)).toEqual(['rwx', 'skill'])
  })

  it('falls back to the static list when the fetch fails and nothing is cached', async () => {
    const fetchImpl = fail()
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} fallback={fallback} />)
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled())
    open()
    expect(screen.getByRole('link', { name: 'Fallback App' })).toBeTruthy()
  })

  it('shows the empty message when there is nothing to show at all', async () => {
    const fetchImpl = fail()
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} />)
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled())
    open()
    expect(screen.getByText('No apps available')).toBeTruthy()
  })

  it('ignores a non-2xx response and an invalid document', async () => {
    const bad = respond({ unexpected: true })
    const { unmount } = render(<AppSwitcher url={URL} fetchImpl={bad} fallback={fallback} />)
    await waitFor(() => expect(bad).toHaveBeenCalled())
    open()
    expect(screen.getByRole('link', { name: 'Fallback App' })).toBeTruthy()
    expect(localStorage.getItem(CACHE_KEY)).toBeNull()
    unmount()

    const notOk = respond(doc, false)
    render(<AppSwitcher url={URL} fetchImpl={notOk} fallback={fallback} />)
    await waitFor(() => expect(notOk).toHaveBeenCalled())
    open()
    expect(screen.getByRole('link', { name: 'Fallback App' })).toBeTruthy()
    expect(localStorage.getItem(CACHE_KEY)).toBeNull()
  })
})

describe('AppSwitcher cache (stale-while-revalidate)', () => {
  const seed = () =>
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ version: 1, apps: [{ id: 'old', name: 'Cached App', url: 'https://old.example.com/' }] }),
    )

  it('prefers the cached list to the fallback when the fetch fails', async () => {
    seed()
    const fetchImpl = fail()
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} fallback={fallback} />)
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled())
    open()
    expect(screen.getByRole('link', { name: 'Cached App' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Fallback App' })).toBeNull()
  })

  it('shows the cached list at once and replaces it when the fresh one arrives', async () => {
    seed()
    let resolve: (value: Response) => void = () => {}
    const fetchImpl = vi.fn(() => new Promise<Response>((r) => (resolve = r)))
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} />)
    open()
    expect(screen.getByRole('link', { name: 'Cached App' })).toBeTruthy() // stale, before any response
    resolve({ ok: true, json: async () => doc } as Response)
    expect(await screen.findByRole('link', { name: 'RWX' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Cached App' })).toBeNull()
  })

  it('works when localStorage throws on every access', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<AppSwitcher url={URL} fetchImpl={respond(doc)} fallback={fallback} />)
    open()
    expect(await screen.findByRole('link', { name: 'RWX' })).toBeTruthy()
  })

  it('ignores a corrupt cache entry', async () => {
    localStorage.setItem(CACHE_KEY, '{not json')
    const fetchImpl = fail()
    render(<AppSwitcher url={URL} fetchImpl={fetchImpl} fallback={fallback} />)
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled())
    open()
    expect(screen.getByRole('link', { name: 'Fallback App' })).toBeTruthy()
  })
})

describe('AppSwitcher current app and keyboard', () => {
  it('marks the current app by id', async () => {
    render(<AppSwitcher url={URL} fetchImpl={respond(doc)} currentId="skill" />)
    open()
    const skill = await screen.findByRole('link', { name: 'Skill Tree' })
    expect(skill.getAttribute('aria-current')).toBe('true')
    expect(screen.getByRole('link', { name: 'RWX' }).getAttribute('aria-current')).toBeNull()
  })

  it('marks the current app by origin when no id is given', async () => {
    const here = { version: 1, apps: [{ id: 'here', name: 'Here', url: `${window.location.origin}/` }, doc.apps[0]] }
    render(<AppSwitcher url={URL} fetchImpl={respond(here)} />)
    open()
    expect((await screen.findByRole('link', { name: 'Here' })).getAttribute('aria-current')).toBe('true')
    expect(screen.getByRole('link', { name: 'RWX' }).getAttribute('aria-current')).toBeNull()
  })

  it('exposes the disclosure state on the button', () => {
    render(<AppSwitcher url={URL} fetchImpl={fail()} fallback={fallback} />)
    const button = screen.getByRole('button', { name: 'Apps' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById(button.getAttribute('aria-controls') ?? '')).toBeTruthy()
  })

  it('moves focus into the panel, walks it with the arrow keys and wraps', () => {
    const two = [...fallback, { id: 'b', name: 'Second', url: 'https://b.example.com/' }]
    render(<AppSwitcher url={URL} fetchImpl={fail()} fallback={two} />)
    open()
    const first = screen.getByRole('link', { name: 'Fallback App' })
    const second = screen.getByRole('link', { name: 'Second' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(second)
    fireEvent.keyDown(second, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(second)
    fireEvent.keyDown(second, { key: 'Home' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'End' })
    expect(document.activeElement).toBe(second)
  })

  it('closes on Escape and returns focus to the button', () => {
    render(<AppSwitcher url={URL} fetchImpl={fail()} fallback={fallback} />)
    open()
    fireEvent.keyDown(screen.getByRole('link', { name: 'Fallback App' }), { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Apps' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Apps' }))
  })

  it('closes on a press outside', () => {
    render(<AppSwitcher url={URL} fetchImpl={fail()} fallback={fallback} />)
    open()
    expect(screen.getByRole('navigation', { name: 'Apps' })).toBeTruthy()
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('navigation', { name: 'Apps' })).toBeNull()
  })

  it('takes its labels from the labels prop', () => {
    render(<AppSwitcher url={URL} fetchImpl={fail()} labels={{ apps: 'Приложения' }} />)
    expect(screen.getByRole('button', { name: 'Приложения' })).toBeTruthy()
  })
})
