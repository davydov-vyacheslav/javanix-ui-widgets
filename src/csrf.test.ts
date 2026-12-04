import { describe, expect, it, vi } from 'vitest'
import { CSRF_HEADER, createCsrfMiddleware, readCookie } from './csrf'

const post = () => new Request('http://app.test/api', { method: 'POST' })

describe('readCookie', () => {
  it('finds a cookie among others and decodes it', () => {
    expect(readCookie('XSRF-TOKEN', 'a=1; XSRF-TOKEN=ab%2Fcd; b=2')).toBe('ab/cd')
    expect(readCookie('XSRF-TOKEN', 'a=1')).toBeUndefined()
  })

  it('keeps an equals sign inside the value', () => {
    expect(readCookie('t', 't=a=b==')).toBe('a=b==')
  })

  it('does not match a cookie whose name only ends the same way', () => {
    expect(readCookie('TOKEN', 'XSRF-TOKEN=1')).toBeUndefined()
  })
})

describe('createCsrfMiddleware', () => {
  it('adds the header to every unsafe method', () => {
    const m = createCsrfMiddleware({ csrfToken: () => 'tok' })
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      const request = new Request('http://app.test/api', { method })
      expect(m.onRequest({ request })).toBe(request)
      expect(request.headers.get(CSRF_HEADER)).toBe('tok')
    }
  })

  it('leaves the safe methods alone', () => {
    const m = createCsrfMiddleware({ csrfToken: () => 'tok' })
    for (const method of ['GET', 'HEAD', 'OPTIONS']) {
      const request = new Request('http://app.test/api', { method })
      expect(m.onRequest({ request })).toBeUndefined()
      expect(request.headers.has(CSRF_HEADER)).toBe(false)
    }
  })

  it('sends no header when there is no token', () => {
    const request = post()
    createCsrfMiddleware({ csrfToken: () => undefined }).onRequest({ request })
    expect(request.headers.has(CSRF_HEADER)).toBe(false)
  })

  it('reads the XSRF-TOKEN cookie by default', () => {
    document.cookie = 'XSRF-TOKEN=from-cookie'
    const request = post()
    createCsrfMiddleware().onRequest({ request })
    expect(request.headers.get(CSRF_HEADER)).toBe('from-cookie')
    document.cookie = 'XSRF-TOKEN=; max-age=0'
  })

  it('reports a 401 and only a 401, and never replaces the response', () => {
    const onUnauthorized = vi.fn()
    const m = createCsrfMiddleware({ onUnauthorized })
    expect(m.onResponse({ response: new Response(null, { status: 200 }) })).toBeUndefined()
    expect(m.onResponse({ response: new Response(null, { status: 403 }) })).toBeUndefined()
    expect(onUnauthorized).not.toHaveBeenCalled()
    expect(m.onResponse({ response: new Response(null, { status: 401 }) })).toBeUndefined()
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('has the shape openapi-fetch accepts without importing it', () => {
    const m = createCsrfMiddleware()
    expect(typeof m.onRequest).toBe('function')
    expect(typeof m.onResponse).toBe('function')
  })
})
