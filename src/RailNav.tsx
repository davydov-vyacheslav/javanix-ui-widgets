import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { cx } from './cx'
import { resolveLabels, type Labels } from './labels'
import { ancestorsOf, hasBadge, type NavItem } from './SideNav'
import { usePopover } from './usePopover'

interface RailNavProps {
  items: readonly NavItem[]
  activeId?: string
  onNavigate?: (item: NavItem, event: MouseEvent<HTMLElement>) => void
  labels?: Partial<Labels>
}

interface Tip {
  label: string
  top: number
  left: number
}

/** Hover and keyboard-focus handlers that drive the single rail tooltip (never on touch, never for a mouse click). */
interface TipHandlers {
  show: (element: HTMLElement, label: string, viaFocus?: boolean) => void
  hide: () => void
}

function tipProps(tip: TipHandlers, label: string) {
  return {
    onPointerEnter: (event: { pointerType?: string; currentTarget: HTMLElement }) => {
      if (event.pointerType !== 'touch') tip.show(event.currentTarget, label)
    },
    onPointerLeave: tip.hide,
    onFocus: (event: { currentTarget: HTMLElement }) => tip.show(event.currentTarget, label, true),
    onBlur: tip.hide,
    onClick: tip.hide,
  }
}

/** Decorative face of a rail entry: the item's icon, or a rounded badge with the first letter of the label. */
function Face({ item }: { item: NavItem }) {
  const face = item.icon ? (
    <span className="pw-rail-icon" aria-hidden="true">
      {item.icon}
    </span>
  ) : (
    <span className="pw-rail-badge" aria-hidden="true">
      {(Array.from(item.label.trim())[0] ?? '?').toUpperCase()}
    </span>
  )
  if (!hasBadge(item)) return face
  return (
    <span className="pw-rail-marked">
      {face}
      <span className="pw-nav-dot pw-rail-dot" aria-hidden="true" />
    </span>
  )
}

/** The leaves below a group, in order (nested groups are flattened into the flyout). */
function leavesOf(items: readonly NavItem[]): NavItem[] {
  return items.flatMap((item) => (item.children?.length ? leavesOf(item.children) : [item]))
}

function RailLeaf({
  item,
  current,
  onNavigate,
  tip,
}: {
  item: NavItem
  current: boolean
  onNavigate: RailNavProps['onNavigate']
  tip: TipHandlers
}) {
  const { onClick: hideTip, ...hover } = tipProps(tip, item.label)
  const common = {
    className: 'pw-rail-item',
    'aria-label': item.label,
    'aria-current': current ? ('page' as const) : undefined,
    ...hover,
  }
  const click = (event: MouseEvent<HTMLElement>) => {
    hideTip()
    onNavigate?.(item, event)
  }
  return item.href ? (
    <a {...common} href={item.href} onClick={click}>
      <Face item={item} />
    </a>
  ) : (
    <button {...common} type="button" onClick={click}>
      <Face item={item} />
    </button>
  )
}

/** A group in the rail: an icon button that opens a flyout menu with the group's leaves (menu button pattern). */
function RailGroup({
  item,
  activeId,
  containsActive,
  onNavigate,
  tip,
}: {
  item: NavItem
  activeId?: string
  containsActive: boolean
  onNavigate: RailNavProps['onNavigate']
  tip: TipHandlers
}) {
  const { open, setOpen, close, rootRef, triggerRef, id, onBlur } = usePopover()
  const menuRef = useRef<HTMLDivElement>(null)
  const openAt = useRef<'first' | 'last'>('first')
  const leaves = leavesOf(item.children ?? [])
  const [pos, setPos] = useState<{ top: number; left: number }>()
  const flyoutRef = useRef<HTMLDivElement>(null)
  const { onClick: hideTip, ...hover } = tipProps(tip, item.label)

  // position: fixed, from the trigger's rect: beside the rail, top aligned, moved up when it would run past the bottom
  useLayoutEffect(() => {
    if (!open) return
    const trigger = triggerRef.current?.getBoundingClientRect()
    if (!trigger) return
    const flyout = flyoutRef.current
    const height = flyout?.offsetHeight ?? 0
    // where the flyout's left/top 0 lands is the origin of its containing block (the viewport, or an ancestor with
    // `contain: layout` / `transform`): measured as the box minus the inline offset it currently has (it may still hold
    // the position of the previous opening), so the coordinates are made relative to that origin
    const box = flyout?.getBoundingClientRect()
    const originLeft = box ? box.left - (parseFloat(flyout?.style.left ?? '') || 0) : 0
    const originTop = box ? box.top - (parseFloat(flyout?.style.top ?? '') || 0) : 0
    setPos({
      left: trigger.right + 4 - originLeft,
      top: Math.max(8, Math.min(trigger.top, window.innerHeight - height - 8)) - originTop,
    })
  }, [open, triggerRef])

  // a fixed flyout would drift away from its trigger: close it when the page or the rail scrolls or the window resizes
  useEffect(() => {
    if (!open) return
    const onMove = (event: Event) => {
      if (!(event.target instanceof Node && flyoutRef.current?.contains(event.target))) setOpen(false)
    }
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => {
      window.removeEventListener('resize', onMove)
      window.removeEventListener('scroll', onMove, true)
    }
  }, [open, setOpen])

  const entries = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]

  // focus moves into the menu once it is placed: while it is still hidden at 0,0 the browser refuses the focus
  const placed = pos !== undefined
  useEffect(() => {
    if (!open || !placed) return
    const all = entries()
    all[openAt.current === 'last' ? all.length - 1 : 0]?.focus()
  }, [open, placed])

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight'
    if (!forward && event.key !== 'ArrowUp') return
    event.preventDefault()
    openAt.current = event.key === 'ArrowUp' ? 'last' : 'first'
    if (open) {
      const all = entries()
      all[openAt.current === 'last' ? all.length - 1 : 0]?.focus()
    } else {
      setOpen(true)
    }
  }

  const onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close(true)
      return
    }
    if (event.key === 'Tab') {
      // focus goes back to the group icon first so Tab continues from there, then the flyout closes
      triggerRef.current?.focus()
      setOpen(false)
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      close(true)
      return
    }
    const all = entries()
    if (all.length === 0) return
    const at = all.indexOf(document.activeElement as HTMLElement)
    let next: number | undefined
    if (event.key === 'ArrowDown') next = at < 0 ? 0 : (at + 1) % all.length
    else if (event.key === 'ArrowUp') next = at <= 0 ? all.length - 1 : at - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = all.length - 1
    if (next !== undefined) {
      event.preventDefault()
      all[next]?.focus()
    }
  }

  return (
    <div ref={rootRef} className="pw-rail-group" onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="pw-rail-item"
        aria-label={item.label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-current={containsActive ? 'true' : undefined}
        data-current={containsActive ? 'true' : undefined}
        {...hover}
        onClick={() => {
          hideTip()
          openAt.current = 'first'
          setOpen(!open)
        }}
        onKeyDown={onTriggerKeyDown}
      >
        <Face item={item} />
      </button>
      {open && (
        <div
          ref={flyoutRef}
          className="pw-panel pw-rail-flyout"
          style={pos ?? { top: 0, left: 0, visibility: 'hidden' }}
        >
          <div ref={menuRef} id={id} role="menu" aria-label={item.label} className="pw-menu" onKeyDown={onMenuKeyDown}>
            {leaves.map((leaf) => {
              const current = leaf.id === activeId ? ('page' as const) : undefined
              const common = {
                role: 'menuitem',
                tabIndex: -1,
                className: 'pw-menuitem',
                'aria-current': current,
              }
              const click = (event: MouseEvent<HTMLElement>) => {
                onNavigate?.(leaf, event)
                close(true)
              }
              return leaf.href ? (
                <a key={leaf.id} {...common} href={leaf.href} onClick={click}>
                  {leaf.label}
                </a>
              ) : (
                <button key={leaf.id} {...common} type="button" onClick={click}>
                  {leaf.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/** The collapsed sidebar: every top-level entry as an icon (or letter badge); groups open a flyout. */
export function RailNav({ items, activeId, onNavigate, labels }: RailNavProps) {
  const l = resolveLabels(labels)
  const trail = activeId ? (ancestorsOf(items, activeId) ?? []) : []
  const [tip, setTip] = useState<Tip>()
  const hide = useCallback(() => setTip(undefined), [])
  const show = useCallback((element: HTMLElement, label: string, viaFocus = false) => {
    if (viaFocus) {
      // a mouse click focuses the button too; only keyboard focus shows the bubble
      try {
        if (!element.matches(':focus-visible')) return
      } catch {
        // no :focus-visible support: show it
      }
    }
    const rect = element.getBoundingClientRect()
    setTip({ label, top: rect.top + rect.height / 2, left: rect.right + 8 })
  }, [])
  useEffect(() => {
    if (!tip) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setTip(undefined)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [tip])
  const handlers: TipHandlers = { show, hide }
  return (
    <nav aria-label={l.navigation} className={cx('pw', 'pw-nav', 'pw-rail-nav')}>
      <ul className="pw-nav-list">
        {items.map((item) => (
          <li key={item.id} className="pw-rail-li">
            {item.children?.length ? (
              <RailGroup
                item={item}
                activeId={activeId}
                containsActive={trail.includes(item.id)}
                onNavigate={onNavigate}
                tip={handlers}
              />
            ) : (
              <RailLeaf item={item} current={item.id === activeId} onNavigate={onNavigate} tip={handlers} />
            )}
          </li>
        ))}
      </ul>
      {tip && (
        <div className="pw-rail-tip" aria-hidden="true" style={{ top: tip.top, left: tip.left }}>
          {tip.label}
        </div>
      )}
    </nav>
  )
}
