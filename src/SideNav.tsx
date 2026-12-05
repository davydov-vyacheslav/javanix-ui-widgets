import { useId, useState, type MouseEvent, type ReactNode } from 'react'
import { cx } from './cx'
import { ChevronIcon } from './icons'
import { resolveLabels, type Labels } from './labels'

/** A navigation entry. With `children` it is a collapsible group (a header only); otherwise a link (`href`) or a button. */
export interface NavItem {
  id: string
  label: string
  href?: string
  /**
   * Optional glyph (your own inline SVG or component; the package bundles no icon set). Decorative: hidden from
   * assistive technology, the accessible name is always the label. It is the entry's face in the collapsed rail;
   * without it the rail shows a badge with the first letter of the label.
   */
  icon?: ReactNode
  /**
   * Optional status mark. A positive number is a count pill at the end of the row (`99+` above 99); `true` is a plain
   * dot (a group that has something inside; its sections carry the counts). `0`, `false` and `undefined` show nothing.
   * The rail shows a dot for any mark. Decorative: put the meaning in `label` or `badgeLabel`.
   */
  badge?: number | boolean
  /** Spoken text of the mark, appended to the accessible name (e.g. "3 expired"); without it the mark is silent. */
  badgeLabel?: string
  children?: readonly NavItem[]
}

export interface SideNavProps {
  items: readonly NavItem[]
  /** Id of the current leaf; it gets `aria-current="page"` and its groups open. */
  activeId?: string
  /** Called for a leaf activation; call `event.preventDefault()` on a link to route inside the app instead of navigating. */
  onNavigate?: (item: NavItem, event: MouseEvent<HTMLElement>) => void
  /** Groups that start open (the groups containing the active item are always opened). */
  defaultExpandedIds?: readonly string[]
  labels?: Partial<Labels>
  className?: string
}

/** Ids of the groups that contain the leaf `targetId`, or null when it is not in the tree. */
export function ancestorsOf(items: readonly NavItem[], targetId: string, trail: string[] = []): string[] | null {
  for (const item of items) {
    if (item.children?.length) {
      const found = ancestorsOf(item.children, targetId, [...trail, item.id])
      if (found) return found
    } else if (item.id === targetId) {
      return trail
    }
  }
  return null
}

/** Whether an item carries a visible mark. */
export const hasBadge = (item: NavItem) => (typeof item.badge === 'number' ? item.badge > 0 : item.badge === true)

/** The row's mark: a count pill or a dot, plus the spoken text; renders nothing without a mark. */
function Badge({ item }: { item: NavItem }) {
  if (!hasBadge(item)) return null
  const n = item.badge
  return (
    <>
      <span className={typeof n === 'number' ? 'pw-nav-badge' : 'pw-nav-dot'} aria-hidden="true">
        {typeof n === 'number' ? (n > 99 ? '99+' : n) : null}
      </span>
      {item.badgeLabel && (
        <>
          {' '}
          <span className="pw-visually-hidden">{item.badgeLabel}</span>
        </>
      )}
    </>
  )
}

interface LevelProps {
  items: readonly NavItem[]
  activeId?: string
  baseId: string
  isOpen: (id: string) => boolean
  toggle: (id: string) => void
  onNavigate?: SideNavProps['onNavigate']
  nested?: boolean
}

const domId = (baseId: string, id: string) => `${baseId}-${id.replace(/[^A-Za-z0-9_-]/g, '_')}`

function NavLevel({ items, activeId, baseId, isOpen, toggle, onNavigate, nested }: LevelProps) {
  return (
    <ul className={cx('pw-nav-list', nested && 'pw-nav-sub')}>
      {items.map((item) => {
        if (item.children?.length) {
          const open = isOpen(item.id)
          const panelId = domId(baseId, item.id)
          return (
            <li key={item.id}>
              <button
                type="button"
                className="pw-nav-item pw-nav-group"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                {item.icon && (
                  <span className="pw-nav-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="pw-nav-label">{item.label}</span>
                <Badge item={item} />
                <span className="pw-chevron" data-open={open}>
                  <ChevronIcon />
                </span>
              </button>
              <div id={panelId} hidden={!open}>
                <NavLevel
                  items={item.children}
                  activeId={activeId}
                  baseId={baseId}
                  isOpen={isOpen}
                  toggle={toggle}
                  onNavigate={onNavigate}
                  nested
                />
              </div>
            </li>
          )
        }
        const current = item.id === activeId ? 'page' : undefined
        const content = (
          <>
            {item.icon && (
              <span className="pw-nav-icon" aria-hidden="true">
                {item.icon}
              </span>
            )}
            <span className="pw-nav-label">{item.label}</span>
            <Badge item={item} />
          </>
        )
        return (
          <li key={item.id}>
            {item.href ? (
              <a
                className="pw-nav-item"
                href={item.href}
                aria-current={current}
                onClick={(event) => onNavigate?.(item, event)}
              >
                {content}
              </a>
            ) : (
              <button
                type="button"
                className="pw-nav-item"
                aria-current={current}
                onClick={(event) => onNavigate?.(item, event)}
              >
                {content}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** The left navigation tree: leaves, collapsible groups, one current item. */
export function SideNav({ items, activeId, onNavigate, defaultExpandedIds = [], labels, className }: SideNavProps) {
  const l = resolveLabels(labels)
  const baseId = useId()
  // The user's open/close choices; they reset when the active item changes so that the active item is never hidden.
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(new Map())
  const [seenActiveId, setSeenActiveId] = useState(activeId)
  if (seenActiveId !== activeId) {
    setSeenActiveId(activeId)
    setToggled(new Map())
  }
  const startOpen = new Set([...defaultExpandedIds, ...(activeId ? (ancestorsOf(items, activeId) ?? []) : [])])
  const isOpen = (id: string) => toggled.get(id) ?? startOpen.has(id)
  const toggle = (id: string) => setToggled((prev) => new Map(prev).set(id, !isOpen(id)))

  return (
    <nav aria-label={l.navigation} className={cx('pw', 'pw-nav', className)}>
      <NavLevel
        items={items}
        activeId={activeId}
        baseId={baseId}
        isOpen={isOpen}
        toggle={toggle}
        onNavigate={onNavigate}
      />
    </nav>
  )
}
