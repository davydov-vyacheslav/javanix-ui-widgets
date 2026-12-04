import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog'

const renderIt = (props: Partial<ConfirmDialogProps> = {}) => {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      title="Delete?"
      body="This cannot be undone."
      confirmLabel="Delete"
      cancelLabel="Cancel"
      busy={false}
      error={null}
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />,
  )
  return { onConfirm, onCancel }
}

describe('ConfirmDialog', () => {
  it('shows the question and starts on Cancel', () => {
    renderIt()
    expect(screen.getByRole('dialog', { name: 'Delete?' })).toBeTruthy()
    expect(screen.getByText('This cannot be undone.')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))
  })

  it('confirms and cancels through the buttons and cancels on Escape', () => {
    const { onConfirm, onCancel } = renderIt()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('disables the confirm button while busy and announces an error', () => {
    renderIt({ busy: true, error: 'Network down' })
    expect((screen.getByRole('button', { name: 'Delete' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByRole('alert').textContent).toBe('Network down')
  })
})
