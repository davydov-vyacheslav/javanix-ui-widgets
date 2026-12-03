import type { ReactNode } from 'react'

/** Simple inline SVG icons for the gallery only; the package bundles no icon set. */
function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (
  <Svg>
    <path d="M4 11l8-7 8 7M6 10v10h12V10" />
  </Svg>
)
export const MediaIcon = (
  <Svg>
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <path d="M10 9l5 3-5 3z" />
  </Svg>
)
export const SettingsIcon = (
  <Svg>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Svg>
)
