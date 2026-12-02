import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/styles.css' // what a consuming app does with '@scope/widgets/styles.css'
import './gallery.css'
import { Gallery } from './Gallery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
)
