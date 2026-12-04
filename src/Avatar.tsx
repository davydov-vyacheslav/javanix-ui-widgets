import { useState } from 'react'
import { cx } from './cx'

export interface AvatarProps {
  name: string
  /** The picture; the initials show when there is none or it fails to load. */
  url?: string | null
  /** How many initials the letter tile shows: one (the first letter) or two (first and second word). */
  letters?: 1 | 2
  /** Diameter in px. */
  size?: number
  className?: string
}

/** The initials of a name, upper case; `?` for an empty one. */
export function initials(name: string, letters: 1 | 2 = 1): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = Array.from(words[0] ?? '?')
  if (letters === 1) return (first[0] ?? '?').toUpperCase()
  const second = Array.from(words[1] ?? '')
  return (words.length > 1 ? (first[0] ?? '') + (second[0] ?? '') : first.slice(0, 2).join('')).toUpperCase()
}

/** The user's picture; a letter tile when there is none or it fails to load (no blank circle). */
export function Avatar({ name, url, letters = 1, size, className }: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const style = size ? { width: size, height: size } : undefined
  if (url && failedUrl !== url) {
    return (
      <img
        className={cx('pw-avatar', className)}
        style={style}
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(url)}
      />
    )
  }
  return (
    <span
      className={cx('pw-avatar pw-avatar--letter', className)}
      style={style ? { ...style, fontSize: Math.round((size ?? 32) * 0.4) } : undefined}
      aria-hidden="true"
      data-testid="avatar-initials"
    >
      {initials(name, letters)}
    </span>
  )
}
