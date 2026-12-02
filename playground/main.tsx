import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/styles.css' // what a consuming app does with '@scope/widgets/styles.css'
import './gallery.css'
import { Gallery } from './Gallery'
import { ShellDemo } from './ShellDemo'
import { applyTheme, isLocale, isTheme } from './demoData'

// `?frame=wide|narrow` is the page the gallery embeds in an iframe (theme and locale come from the query).
const params = new URLSearchParams(window.location.search)
const isFrame = params.has('frame')
const theme = params.get('theme')
const locale = params.get('locale')

function Frame() {
  useEffect(() => applyTheme(isTheme(theme) ? theme : 'auto'), [])
  return <ShellDemo locale={isLocale(locale) ? locale : 'en'} />
}

createRoot(document.getElementById('root')!).render(<StrictMode>{isFrame ? <Frame /> : <Gallery />}</StrictMode>)
