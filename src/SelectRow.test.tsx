import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SelectRow } from './SelectRow'

const row = (props: Partial<Parameters<typeof SelectRow>[0]> = {}) => (
  <SelectRow label="Timezone" value="a" onChange={() => {}} {...props}>
    <option value="a">Alpha</option>
    <option value="b">Beta</option>
  </SelectRow>
)

describe('SelectRow', () => {
  it('names the select by the row label and shows the value', () => {
    render(row())
    const select = screen.getByRole('combobox', { name: 'Timezone' }) as HTMLSelectElement
    expect(select.value).toBe('a')
  })

  it('reports the new value', () => {
    const onChange = vi.fn()
    render(row({ onChange }))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'b' } })
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('drops focus after a mouse pick but keeps it for the keyboard', () => {
    render(row())
    const select = screen.getByRole('combobox')
    select.focus()
    fireEvent.change(select, { target: { value: 'b' } })
    expect(document.activeElement).toBe(select)
    fireEvent.pointerDown(select)
    fireEvent.change(select, { target: { value: 'a' } })
    expect(document.activeElement).not.toBe(select)
  })

  it('marks the select after a mouse press until a key is pressed or it blurs (no ring for the pointer)', () => {
    render(row())
    const select = screen.getByRole('combobox')
    fireEvent.pointerDown(select)
    expect(select.hasAttribute('data-pointer')).toBe(true)
    fireEvent.keyDown(select, { key: 'ArrowDown' })
    expect(select.hasAttribute('data-pointer')).toBe(false)
    fireEvent.pointerDown(select)
    fireEvent.blur(select)
    expect(select.hasAttribute('data-pointer')).toBe(false)
  })

  it('can be disabled', () => {
    render(row({ disabled: true }))
    expect((screen.getByRole('combobox') as HTMLSelectElement).disabled).toBe(true)
  })
})
