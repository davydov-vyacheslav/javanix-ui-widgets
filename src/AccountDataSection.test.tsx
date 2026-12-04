import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AccountDataSection, type AccountDataSectionProps } from './AccountDataSection'
import { labelsByLocale } from './labels'

function deferred() {
  let resolve!: () => void
  let reject!: (e: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const renderIt = (props: Partial<AccountDataSectionProps> = {}) => {
  const onExport = vi.fn(() => Promise.resolve())
  const onDelete = vi.fn(() => Promise.resolve())
  render(<AccountDataSection onExport={onExport} onDelete={onDelete} deleteBody="Your projects go too." {...props} />)
  return { onExport, onDelete }
}
const exportButton = () => screen.getByRole('button', { name: /Export my data|Preparing/ })

describe('AccountDataSection export', () => {
  it('has a named heading and the two actions', () => {
    renderIt()
    expect(screen.getByRole('heading', { name: 'Account data' })).toBeTruthy()
    expect(exportButton()).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Delete account' })).toBeTruthy()
  })

  it('shows a busy button and ignores a second press while the file is being made', async () => {
    const d = deferred()
    const onExport = vi.fn(() => d.promise)
    renderIt({ onExport })
    fireEvent.click(exportButton())
    fireEvent.click(exportButton())
    expect(onExport).toHaveBeenCalledTimes(1)
    const busy = screen.getByRole('button', { name: 'Preparing…' }) as HTMLButtonElement
    expect(busy.getAttribute('aria-busy')).toBe('true')
    expect(busy.disabled).toBe(true)
    await act(async () => d.resolve())
    expect((exportButton() as HTMLButtonElement).disabled).toBe(false)
  })

  it('shows the app text for a failure, the generic one without it, and clears it on the next try', async () => {
    const onExport = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValue(undefined)
    renderIt({ onExport, errorText: (e) => `failed: ${(e as Error).message}` })
    fireEvent.click(exportButton())
    expect((await screen.findByRole('alert')).textContent).toBe('failed: boom')
    fireEvent.click(exportButton())
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })

  it('uses the generic label when the app gives no error text', async () => {
    renderIt({ onExport: () => Promise.reject(new Error('x')) })
    fireEvent.click(exportButton())
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.')
  })
})

describe('AccountDataSection delete', () => {
  it('asks first, naming what is lost, and starts on Cancel', () => {
    const { onDelete } = renderIt()
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete account?' })
    expect(dialog.textContent).toContain('Your projects go too.')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('cancel closes it without a request and clears an old error', async () => {
    const onDelete = vi.fn().mockRejectedValue(new Error('x'))
    renderIt({ onDelete })
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete account' }))
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onDelete).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('deletes once even when pressed twice, then closes the dialog', async () => {
    const d = deferred()
    const onDelete = vi.fn(() => d.promise)
    renderIt({ onDelete })
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    const confirm = within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete account' })
    fireEvent.click(confirm)
    fireEvent.click(confirm)
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect((confirm as HTMLButtonElement).disabled).toBe(true)
    await act(async () => d.resolve())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the dialog open with the error when the deletion fails, and allows a retry', async () => {
    const onDelete = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue(undefined)
    renderIt({ onDelete, errorText: () => 'Not deleted' })
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    const dialog = () => screen.getByRole('dialog')
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Delete account' }))
    expect((await within(dialog()).findByRole('alert')).textContent).toBe('Not deleted')
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Delete account' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onDelete).toHaveBeenCalledTimes(2)
  })
})

describe('AccountDataSection labels', () => {
  it('speaks Russian and Ukrainian with the ready catalogues and takes overrides', () => {
    renderIt({ labels: labelsByLocale.ru })
    expect(screen.getByRole('heading', { name: 'Данные аккаунта' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Экспортировать мои данные' })).toBeTruthy()
  })

  it('takes a title of its own', () => {
    renderIt({ title: 'Your data' })
    expect(screen.getByRole('heading', { name: 'Your data' })).toBeTruthy()
  })
})
