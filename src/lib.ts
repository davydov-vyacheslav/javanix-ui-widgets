// Build entry of the library: pulls the stylesheet into the bundle (Vite emits it as dist/styles.css) and re-exports the API.
// index.ts stays free of the CSS import so that the emitted index.d.ts has no side-effect import consumers cannot resolve.
import './styles.css'

export * from './index'
