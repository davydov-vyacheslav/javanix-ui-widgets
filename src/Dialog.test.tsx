import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from './Dialog'
import { inertOutside } from './inertOutside'

function Opener({ onClose = () => {} }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <main data-testid="page">
        <button onClick={() => setOpen(true)}>open</button>
      </main>
      {open && (
        <Dialog
          title="Rename"
          onClose={() => {
            onClose()
            setOpen(false)
          }}
        >
          <input aria-label="name" />
          <button>save</button>
        </Dialog>
      )}
    </>
  )
}

describe('Dialog', () => {
  it('is a labelled modal dialog rendered into body with the title as its name', () => {
    render(
      <Dialog title="Rename" onClose={() => {}}>
        <input aria-label="name" />
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Rename' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.closest('body')).toBe(document.body)
    expect(document.body.contains(dialog)).toBe(true)
  })

  it('moves focus to the first field and makes the page behind inert', () => {
    render(<Opener />)
    fireEvent.click(screen.getByText('open'))
    expect(document.activeElement).toBe(screen.getByLabelText('name'))
    expect(screen.getByTestId('page').parentElement?.hasAttribute('inert')).toBe(true)
  })

  it('keeps focus on a child that took it (autoFocus)', () => {
    render(
      <Dialog title="Sure?" onClose={() => {}}>
        <input aria-label="name" />
        <button autoFocus>cancel</button>
      </Dialog>,
    )
    expect(document.activeElement).toBe(screen.getByText('cancel'))
  })

  it('closes on Escape without letting it reach a handler above, and returns focus to the opener', () => {
    const outer = vi.fn()
    const onClose = vi.fn()
    render(
      <div onKeyDown={outer}>
        <Opener onClose={onClose} />
      </div>,
    )
    const opener = screen.getByText('open')
    opener.focus()
    fireEvent.click(opener)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(outer).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
    expect(document.querySelector('[inert]')).toBeNull()
  })

  it('ignores other keys', () => {
    const onClose = vi.fn()
    render(
      <Dialog title="t" onClose={onClose}>
        <button>x</button>
      </Dialog>,
    )
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Enter' })
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('inertOutside', () => {
  it('is reference counted: an element stays inert until every modal that covered it is released', () => {
    const page = document.createElement('div')
    const a = document.createElement('div')
    const b = document.createElement('div')
    document.body.append(page, a, b)
    const releaseA = inertOutside(a)
    const releaseB = inertOutside(b)
    expect(page.hasAttribute('inert')).toBe(true)
    releaseA()
    expect(page.hasAttribute('inert')).toBe(true)
    releaseB()
    expect(page.hasAttribute('inert')).toBe(false)
    ;[page, a, b].forEach((el) => el.remove())
  })

  it('never touches something somebody else made inert, nor a live status region', () => {
    const foreign = document.createElement('div')
    foreign.setAttribute('inert', '')
    const status = document.createElement('div')
    status.setAttribute('role', 'status')
    const overlay = document.createElement('div')
    document.body.append(foreign, status, overlay)
    const release = inertOutside(overlay)
    expect(status.hasAttribute('inert')).toBe(false)
    release()
    expect(foreign.hasAttribute('inert')).toBe(true)
    ;[foreign, status, overlay].forEach((el) => el.remove())
  })
})
