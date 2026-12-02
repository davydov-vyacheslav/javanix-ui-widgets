/** Makes `(min-width: ...)` queries report `wide` for the rest of the test (the setup stub is narrow). */
export function setWide(wide: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: wide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}
