/** The cookie the server sets and the header it expects back on every state-changing request (Spring Security defaults). */
export const CSRF_COOKIE = 'XSRF-TOKEN'
export const CSRF_HEADER = 'X-XSRF-TOKEN'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'TRACE'])

/** The value of a cookie, or undefined. */
export function readCookie(name: string, cookie: string = document.cookie): string | undefined {
  for (const part of cookie.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

export interface CsrfMiddlewareOptions {
  /** Reads the token; defaults to the `XSRF-TOKEN` cookie. */
  csrfToken?: () => string | undefined
  /** Called on every 401 answer: the app turns it into its signed-out state. */
  onUnauthorized?: () => void
}

/**
 * A middleware for `openapi-fetch` (`client.use(createCsrfMiddleware(...))`; it is a plain object of the shape that
 * library expects, so this package does not depend on it or on any generated API types). It adds the CSRF header to
 * every request that is not safe and reports a 401 answer. It returns nothing, so the request and the response pass
 * through unchanged.
 */
export function createCsrfMiddleware(options: CsrfMiddlewareOptions = {}) {
  const token = options.csrfToken ?? (() => readCookie(CSRF_COOKIE))
  return {
    onRequest({ request }: { request: Request }): Request | undefined {
      if (SAFE_METHODS.has(request.method.toUpperCase())) return undefined
      const value = token()
      if (value) request.headers.set(CSRF_HEADER, value)
      return request
    },
    onResponse({ response }: { response: Response }): undefined {
      if (response.status === 401) options.onUnauthorized?.()
      return undefined
    },
  }
}
